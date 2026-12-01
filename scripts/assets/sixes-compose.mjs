// «Совпадение» (SiXeS, Hobby World): our own diagrams in the colours of the Russian book (sky blue, white clouds, the
// navy of its headings; the pink and violet «Совы», the green and blue «Жаворонки», the orange and red «Блиц») and the
// cover — the whole 3D box of Hobby World on white (sources/dl-sixes/web/orig-00.jpg, the box of 2026; the 2020 box
// has the same front). The categories on the pictured cards are our own examples, not cards of the game.
// Run: node scripts/assets/sixes-compose.mjs [name…]
import fs from "node:fs";
import path from "node:path";
import { root, src, createCanvas, loadImage, UI, UIB, DISP, roundRect } from "./compose-kit.mjs";

const OUT = path.join(root, "app", "games", "sixes-art");
fs.mkdirSync(OUT, { recursive: true });
const W = 768, H = 512;
const C = {
  sky: "#CFE9FA", sky2: "#A9D8F5", cloud: "#FFFFFF", navy: "#1E2F8F", ink: "#22305E", muted: "#5F6B88", line: "#B9C6DA",
  owl: "#E8507A", owl2: "#6B5FC7", lark: "#4DB86A", lark2: "#2FA3E0", blitz: "#F59A2A", blitz2: "#EE5A2C",
  paper: "#FFFFFF", paperEdge: "#C9D3E3", ok: "#2E9E4F", bad: "#D8343A", gold: "#F2B630", pen: "#2C3E8C", ring: "#1E2F8F",
};
const KIND = {
  owls: { name: "СОВЫ", a: C.owl, b: C.owl2 },
  larks: { name: "ЖАВОРОНКИ", a: C.lark, b: C.lark2 },
  blitz: { name: "БЛИЦ", a: C.blitz, b: C.blitz2 },
};

function sheet(draw) {
  const c = createCanvas(W, H), x = c.getContext("2d");
  const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, C.sky2); gr.addColorStop(1, C.sky);
  x.fillStyle = gr; x.fillRect(0, 0, W, H);
  // soft clouds along the bottom, as on the pages of the book
  x.fillStyle = "rgba(255,255,255,0.75)";
  for (const [cx, cy, r] of [[60, 520, 90], [190, 540, 110], [360, 530, 95], [520, 545, 120], [690, 525, 100]]) { x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); }
  x.textBaseline = "alphabetic"; x.lineJoin = "round"; x.lineCap = "round";
  draw(x);
  return c;
}
function title(x, s, X = 28, Y = 48) { x.font = DISP(24); x.fillStyle = C.navy; x.textAlign = "left"; x.fillText(s, X, Y); }
function say(x, s, X, Y, o = {}) {
  x.font = o.bold ? UIB(o.size || 20) : UI(o.size || 20); x.fillStyle = o.color || C.ink; x.textAlign = o.align || "center";
  const lh = (o.size || 20) * 1.25;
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
function arrow(x, x1, y1, x2, y2, color = C.navy, lw = 5) {
  x.strokeStyle = color; x.fillStyle = color; x.lineWidth = lw;
  x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
  const a = Math.atan2(y2 - y1, x2 - x1), s = lw * 3.2;
  x.beginPath(); x.moveTo(x2 + Math.cos(a) * s * 0.4, y2 + Math.sin(a) * s * 0.4);
  x.lineTo(x2 - Math.cos(a - 0.5) * s, y2 - Math.sin(a - 0.5) * s); x.lineTo(x2 - Math.cos(a + 0.5) * s, y2 - Math.sin(a + 0.5) * s); x.closePath(); x.fill();
}
function tick(x, X, Y, s = 12, color = C.ok) { x.strokeStyle = color; x.lineWidth = 5; x.beginPath(); x.moveTo(X - s, Y); x.lineTo(X - s * 0.3, Y + s * 0.7); x.lineTo(X + s, Y - s * 0.8); x.stroke(); }
function cross(x, X, Y, s = 11, color = C.bad) { x.strokeStyle = color; x.lineWidth = 5; x.beginPath(); x.moveTo(X - s, Y - s); x.lineTo(X + s, Y + s); x.moveTo(X + s, Y - s); x.lineTo(X - s, Y + s); x.stroke(); }
// a little round owl, the mascot of the book
function owl(x, X, Y, r, body = "#F4F1FA", eye = "#3C6FD8") {
  circle(x, X - r * 0.95, Y - r * 0.1, r * 0.35, body); circle(x, X + r * 0.95, Y - r * 0.1, r * 0.35, body);   // wings
  circle(x, X, Y, r, body, "#C7BEDD", 2);
  circle(x, X - r * 0.36, Y - r * 0.18, r * 0.3, "#fff", "#C7BEDD", 1.5); circle(x, X + r * 0.36, Y - r * 0.18, r * 0.3, "#fff", "#C7BEDD", 1.5);
  circle(x, X - r * 0.33, Y - r * 0.16, r * 0.17, eye); circle(x, X + r * 0.33, Y - r * 0.16, r * 0.17, eye);
  circle(x, X - r * 0.29, Y - r * 0.22, r * 0.06, "#fff"); circle(x, X + r * 0.37, Y - r * 0.22, r * 0.06, "#fff");
  x.fillStyle = "#F08A3C"; x.beginPath(); x.moveTo(X - r * 0.1, Y + r * 0.08); x.lineTo(X + r * 0.1, Y + r * 0.08); x.lineTo(X, Y + r * 0.28); x.closePath(); x.fill();
}
// a card of a category: the kind on top, the category (or six) in the middle
function card(x, X, Y, w, h, kind, text, o = {}) {
  const k = KIND[kind];
  x.save(); if (o.rot) { x.translate(X + w / 2, Y + h / 2); x.rotate(o.rot); x.translate(-X - w / 2, -Y - h / 2); }
  x.shadowColor = "rgba(20,40,90,0.25)"; x.shadowBlur = 10; x.shadowOffsetY = 4;
  const gr = x.createLinearGradient(X, Y, X, Y + h); gr.addColorStop(0, o.back ? k.b : k.a); gr.addColorStop(1, o.back ? k.a : k.b);
  rrect(x, X, Y, w, h, 14, gr); x.shadowColor = "transparent";
  x.font = UIB(Math.max(12, w * 0.1)); x.fillStyle = "#fff"; x.textAlign = "center"; x.fillText(k.name, X + w / 2, Y + w * 0.16);
  if (text) {
    const lines = String(text).split("\n"), size = o.size || (lines.length > 2 ? Math.max(12, w * 0.085) : w * 0.12), lh = size * 1.3;
    x.font = UIB(size); x.fillStyle = "#fff";
    const top = Y + h * (lines.length > 2 ? 0.27 : 0.45) - (lines.length > 2 ? 0 : (lines.length - 1) * lh / 2);
    lines.forEach((l, i) => x.fillText(l, X + w / 2, top + i * lh));
  }
  // a cloud at the bottom
  x.fillStyle = "rgba(255,255,255,0.85)";
  for (const [dx, r] of [[0.25, 0.16], [0.5, 0.2], [0.75, 0.15]]) { x.beginPath(); x.arc(X + w * dx, Y + h - w * 0.06, w * r, Math.PI, 0); x.fill(); }
  x.restore();
}
// a stack of cards
function stack(x, X, Y, w, h, kind, label) {
  for (let i = 4; i >= 1; i--) card(x, X + i * 3, Y - i * 3, w, h, kind, "", { back: true });
  card(x, X, Y, w, h, kind, label || "");
}
// a sheet of the notepad: a frame with six numbered lines; marks: "o" circled, "x" crossed out, "" plain
function frame(x, X, Y, w, head, kindLabel, answers, marks = [], o = {}) {
  const lh = o.lh || 34, h = 54 + 6 * lh + 8;
  rrect(x, X, Y, w, h, 10, C.paper, C.paperEdge, 2);
  x.font = UIB(18); x.fillStyle = C.ink; x.textAlign = "left"; x.fillText(head, X + 14, Y + 30);
  if (kindLabel) { x.font = UIB(13); x.textAlign = "right"; x.fillStyle = o.kindColor || C.muted; x.fillText(kindLabel, X + w - 12, Y + 28); }
  for (let i = 0; i < 6; i++) {
    const ly = Y + 54 + i * lh + lh * 0.7;
    x.font = UIB(15); x.fillStyle = C.muted; x.textAlign = "left"; x.fillText(i + 1 + ".", X + 12, ly);
    x.strokeStyle = C.line; x.lineWidth = 1.5; x.setLineDash([2, 4]); x.beginPath(); x.moveTo(X + 34, ly + 4); x.lineTo(X + w - 12, ly + 4); x.stroke(); x.setLineDash([]);
    const a = answers[i] || "";
    if (a) {
      x.font = UI(o.size || 18); x.fillStyle = C.pen; x.textAlign = "left"; x.fillText(a, X + 40, ly);
      const tw = x.measureText(a).width;
      if (marks[i] === "o") { x.strokeStyle = C.ok; x.lineWidth = 3; x.beginPath(); x.ellipse(X + 40 + tw / 2, ly - 6, tw / 2 + 10, lh * 0.42, 0, 0, Math.PI * 2); x.stroke(); }
      if (marks[i] === "x") { x.strokeStyle = C.bad; x.lineWidth = 3.5; x.beginPath(); x.moveTo(X + 36, ly - 6); x.lineTo(X + 44 + tw, ly - 6); x.stroke(); }
    }
  }
  return h;
}
function pts(x, X, Y, n, color = C.navy, extra = "") {
  rrect(x, X - 52, Y - 26, 104, 40, 20, color);
  x.font = UIB(20); x.fillStyle = "#fff"; x.textAlign = "center"; x.fillText(n + extra, X, Y + 1);
}
function timer(x, X, Y, r) {
  circle(x, X, Y, r, "#fff", C.navy, 5);
  rrect(x, X - r * 0.18, Y - r * 1.32, r * 0.36, r * 0.24, 4, C.navy);
  x.fillStyle = "rgba(30,47,143,0.18)"; x.beginPath(); x.moveTo(X, Y); x.arc(X, Y, r * 0.86, -Math.PI / 2, Math.PI * 1.1); x.closePath(); x.fill();
  x.strokeStyle = C.navy; x.lineWidth = 5; x.beginPath(); x.moveTo(X, Y); x.lineTo(X, Y - r * 0.72); x.stroke();
  x.font = UIB(r * 0.42); x.fillStyle = C.navy; x.textAlign = "center"; x.fillText("1:00", X, Y + r * 0.55);
}
function pencil(x, X, Y, len, ang) {
  x.save(); x.translate(X, Y); x.rotate(ang);
  rrect(x, 0, -9, len, 18, 4, C.gold, "#B8871C", 2);
  x.fillStyle = "#F3D9A8"; x.beginPath(); x.moveTo(len, -9); x.lineTo(len + 26, 0); x.lineTo(len, 9); x.closePath(); x.fill();
  x.fillStyle = C.ink; x.beginPath(); x.moveTo(len + 18, -3); x.lineTo(len + 26, 0); x.lineTo(len + 18, 3); x.closePath(); x.fill();
  rrect(x, -14, -9, 16, 18, 3, "#E58AA5");
  x.restore();
}
function hand(x, X, Y, s = 1) {
  x.save(); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "#F6C9A4"; x.strokeStyle = "#C98E66"; x.lineWidth = 2;
  rrect(x, -18, 0, 36, 44, 10, "#F6C9A4", "#C98E66");
  for (const [dx, h] of [[-15, 34], [-5, 42], [5, 40], [15, 32]]) rrect(x, dx - 4.5, -h + 6, 9, h, 4.5, "#F6C9A4", "#C98E66");
  x.restore();
}

const plates = {
  // setup: a sheet for everyone, pens, a timer
  sheet(x) {
    title(x, "Лист из блокнота, ручка и таймер");
    const X = 60, Y = 70, w = 400, h = 400;
    rrect(x, X, Y, w, h, 12, C.paper, C.paperEdge, 2);
    x.font = DISP(17); x.fillStyle = C.ink; x.textAlign = "left"; x.fillText("СОВПАДЕНИЕ", X + 16, Y + 34);
    x.font = UIB(14); x.fillStyle = C.muted; x.fillText("ИГРОК", X + 198, Y + 34);
    x.font = UI(18); x.fillStyle = C.pen; x.fillText("Аня", X + 258, Y + 33);
    x.strokeStyle = C.line; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X + 252, Y + 38); x.lineTo(X + w - 16, Y + 38); x.stroke();
    const kinds = [["owls", "Совы"], ["larks", "Жаворонки"], ["blitz", "Блиц"]];
    for (let col = 0; col < 2; col++) for (let row = 0; row < 3; row++) {
      const fx = X + 12 + col * 190, fy = Y + 52 + row * 114, n = row + 1 + col * 3, k = KIND[kinds[row][0]];
      rrect(x, fx, fy, 186, 108, 6, null, C.ink, 1.5);
      x.font = UIB(14); x.fillStyle = C.ink; x.textAlign = "left"; x.fillText("РАУНД " + n, fx + 8, fy + 20);
      x.font = UIB(12); x.fillStyle = k.b; x.textAlign = "right"; x.fillText(kinds[row][1], fx + 178, fy + 20);
      for (let i = 0; i < 6; i++) { const ly = fy + 34 + i * 12; x.font = UI(9); x.fillStyle = C.muted; x.textAlign = "left"; x.fillText(i + 1 + ".", fx + 8, ly + 3); x.strokeStyle = C.line; x.lineWidth = 1; x.beginPath(); x.moveTo(fx + 20, ly + 4); x.lineTo(fx + 176, ly + 4); x.stroke(); }
    }
    pencil(x, 500, 470, 150, -0.3);
    timer(x, 610, 210, 82);
    say(x, "Таймер на 1 минуту:\nчасы или телефон", 610, 340, { bold: true, size: 19, color: C.navy });
  },
  // setup: three stacks by kind
  decks(x) {
    title(x, "Три стопки карт категорий");
    const kinds = ["owls", "larks", "blitz"], names = ["«Совы»", "«Жаворонки»", "«Блиц»"], cnt = "36 карт";
    kinds.forEach((k, i) => {
      const X = 70 + i * 230, Y = 120;
      stack(x, X, Y, 170, 240, k, "");
      owl(x, X + 85, Y + 150, 34);
      say(x, names[i], X + 85, Y + 300, { bold: true, size: 22, color: C.navy });
      say(x, cnt + ", перемешать", X + 85, Y + 328, { size: 18, color: C.ink });
    });
    say(x, "Каждую стопку перемешивают отдельно и кладут в центр стола", W / 2, 494, { size: 18, color: C.navy, bold: true });
  },
  // the criteria of a match (p. 5)
  levels(x) {
    title(x, "Критерий совпадения: выберите до игры");
    const rows = [
      ["Высокий", "одинаковые, в любой форме", "сова", "совы"],
      ["Средний", "ещё и синонимы", "томат", "помидор"],
      ["Низкий", "ещё и близкие однокоренные", "полёт", "лететь"],
    ];
    rows.forEach(([n, d, a, b], i) => {
      const Y = 76 + i * 112;
      rrect(x, 28, Y, 712, 96, 16, "rgba(255,255,255,0.92)", C.paperEdge, 2);
      rrect(x, 44, Y + 18, 150, 60, 30, [C.navy, C.lark2, C.lark][i]);
      say(x, n, 119, Y + 56, { bold: true, size: 22, color: "#fff" });
      say(x, d, 210, Y + 56, { size: 17, align: "left" });
      // the example pair: a match at this level
      rrect(x, 490, Y + 22, 100, 52, 10, "#EEF4FF", C.line, 1.5); rrect(x, 622, Y + 22, 100, 52, 10, "#EEF4FF", C.line, 1.5);
      say(x, a, 540, Y + 56, { size: 19, color: C.pen }); say(x, b, 672, Y + 56, { size: 19, color: C.pen });
      say(x, "=", 606, Y + 57, { bold: true, size: 26, color: C.ok });
    });
    say(x, "Каждый уровень засчитывает всё, что выше, и добавляет своё", W / 2, 432, { size: 18, color: C.navy, bold: true });
  },
  // a round's kinds: 1 and 4, 2 and 5, 3 and 6; the leader passes to the left
  rounds(x) {
    title(x, "Шесть раундов трёх типов");
    const kinds = ["owls", "larks", "blitz", "owls", "larks", "blitz"], short = { owls: "Совы", larks: "Жаворонки", blitz: "Блиц" };
    kinds.forEach((k, i) => {
      const X = 30 + i * 122, Y = 90;
      card(x, X, Y, 100, 140, k, "");
      x.font = DISP(36); x.fillStyle = "#fff"; x.textAlign = "center"; x.fillText(String(i + 1), X + 50, Y + 92);
      say(x, short[k], X + 50, Y + 168, { bold: true, size: 17, color: C.navy });
      if (i < 5) arrow(x, X + 104, Y + 70, X + 118, Y + 70, C.navy, 3);
    });
    // the leader passes to the left
    const cx = 384, cy = 390, r = 62;
    circle(x, cx, cy, r, "rgba(255,255,255,0.8)", C.paperEdge, 2);
    const seats = 5;
    for (let i = 0; i < seats; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / seats; circle(x, cx + Math.cos(a) * (r + 22), cy + Math.sin(a) * (r + 22), 15, i === 0 ? C.gold : "#fff", C.navy, 2); }
    x.font = UIB(13); x.fillStyle = C.navy; x.textAlign = "center"; x.fillText("ведущий", cx + 62, cy - r - 22);
    x.strokeStyle = C.navy; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, r - 18, -Math.PI / 2 + 0.25, -Math.PI / 2 + 1.05); x.stroke();
    const a2 = -Math.PI / 2 + 1.05; arrow(x, cx + Math.cos(a2 - 0.08) * (r - 18), cy + Math.sin(a2 - 0.08) * (r - 18), cx + Math.cos(a2 + 0.02) * (r - 18), cy + Math.sin(a2 + 0.02) * (r - 18), C.navy, 4);
    say(x, "Дальше —\nсосед слева", cx, cy + 4, { bold: true, size: 15, color: C.navy });
    say(x, "Победит тот, кто\nнаберёт больше всех\nочков за 6 раундов", 640, 360, { size: 18, color: C.ink, bold: true });
    say(x, "Ведущий раунда\nоткрывает карту\nи первым читает\nсвои ответы", 128, 340, { size: 18, color: C.ink, bold: true });
  },
  // 1. the leader opens a card and chooses a side
  card(x) {
    title(x, "Ведущий выбирает сторону карты");
    stack(x, 50, 140, 150, 210, "larks", "");
    arrow(x, 214, 240, 280, 240, C.navy, 5);
    card(x, 300, 120, 170, 240, "larks", "ПТИЦЫ", { rot: -0.08 });
    card(x, 500, 120, 170, 240, "larks", "ЦВЕТЫ", { rot: 0.08, back: true });
    say(x, "одна сторона", 385, 400, { bold: true, size: 18, color: C.navy });
    say(x, "или другая", 585, 400, { bold: true, size: 18, color: C.navy });
    say(x, "Ведущий читает категорию вслух и кладёт карту в центр стола", W / 2, 470, { size: 19, color: C.ink, bold: true });
  },
  // 2. a minute to write six answers
  write(x) {
    title(x, "Минута на 6 ответов");
    card(x, 40, 90, 150, 210, "owls", "ФРУКТЫ");
    timer(x, 115, 390, 62);
    frame(x, 250, 70, 300, "Раунд 1", "СОВЫ", ["яблоко", "банан", "груша", "апельсин", "слива", ""]);

    say(x, "В «Совах»\nпишут самые\nпопулярные\nответы", 660, 120, { size: 18, bold: true, color: C.owl });
    say(x, "В «Жаворонках» —\nтакие, каких\nне придумают\nдругие", 660, 270, { size: 18, bold: true, color: C.lark });
    say(x, "Не успели —\nстрока пустая", 660, 420, { size: 17, color: C.ink });
  },
  // scoring of «Совы»: circle the answers someone else has
  owls(x) {
    title(x, "«Совы»: обведите совпавшие ответы");
    const A = ["яблоко", "банан", "груша", "апельсин", "слива", "персик"], B = ["яблоко", "банан", "киви", "манго", "груша", "лимон"], V = ["банан", "яблоко", "ананас", "груша", "персик", ""];
    const mk = (L, O1, O2) => L.map(a => (a && (O1.includes(a) || O2.includes(a)) ? "o" : ""));
    const lists = [["Аня", A, mk(A, B, V)], ["Боря", B, mk(B, A, V)], ["Вика", V, mk(V, A, B)]];
    lists.forEach(([n, L, M], i) => {
      const X = 22 + i * 248, p = M.filter(v => v === "o").length;
      frame(x, X, 66, 228, n, "", L, M, { lh: 30, size: 17 });
      pts(x, X + 114, 352, p, C.owl, p === 1 ? " очко" : p < 5 ? " очка" : " очков");
    });
    say(x, "Обведённый ответ — 1 очко. Он совпал хотя бы с одним чужим", W / 2, 420, { size: 18, bold: true, color: C.navy });
    say(x, "У Ани «апельсин» и «слива» не совпали ни с кем", W / 2, 452, { size: 17, color: C.ink });
  },
  // scoring of «Жаворонки»: cross out the answers someone else has
  larks(x) {
    title(x, "«Жаворонки»: зачёркните совпавшие ответы");
    const A = ["сова", "пингвин", "колибри", "страус", "фламинго", "тукан"], B = ["сова", "воробей", "пингвин", "ворона", "кукушка", "павлин"], V = ["аист", "сова", "цапля", "филин", "грач", "тукан"];
    const mk = (L, O1, O2) => L.map(a => (a && (O1.includes(a) || O2.includes(a)) ? "x" : ""));
    const lists = [["Аня", A, mk(A, B, V)], ["Боря", B, mk(B, A, V)], ["Вика", V, mk(V, A, B)]];
    lists.forEach(([n, L, M], i) => {
      const X = 22 + i * 248, p = L.filter((a, j) => a && M[j] !== "x").length;
      frame(x, X, 66, 228, n, "", L, M, { lh: 30, size: 17 });
      pts(x, X + 114, 352, p, C.lark, p === 1 ? " очко" : p < 5 ? " очка" : " очков");
    });
    say(x, "Незачёркнутый ответ — 1 очко: его не написал никто другой", W / 2, 420, { size: 18, bold: true, color: C.navy });
    say(x, "Засчитывают только ответы из категории: здесь — птицы", W / 2, 452, { size: 17, color: C.ink });
  },
  // «Блиц»: six categories, one answer each
  blitz(x) {
    title(x, "«Блиц»: по ответу на каждую категорию");
    card(x, 36, 76, 220, 320, "blitz", "Овощ\nРека\nСказочный герой\nВид спорта\nЦвет радуги\nМузыкальный\nинструмент", { size: 17 });
    frame(x, 300, 70, 300, "Раунд 3", "БЛИЦ", ["морковь", "Волга", "Колобок", "футбол", "красный", "гитара"], ["o", "o", "", "o", "o", "o"], { lh: 34 });
    say(x, "1-й ответ —\nна 1-ю\nкатегорию,\n2-й —\nна 2-ю…", 680, 110, { size: 17, bold: true, color: C.navy });
    pts(x, 680, 330, 5, C.blitz, " очков");
    say(x, "Очки — как в «Совах»: за каждый совпавший ответ", W / 2, 470, { size: 18, bold: true, color: C.navy });
  },
  // a suitable answer (p. 4)
  answers(x) {
    title(x, "Подходящий ответ");
    card(x, 36, 80, 150, 210, "larks", "ПТИЦЫ");
    const rows = [["сова", true, ""], ["жаворонок", true, ""], ["крылья", false, "не птица: в «Жаворонках» — нет"], ["счастье", false, "далёкая ассоциация — тоже нет"], ["птичка", false, "однокоренное слову с карты"], ["", false, "пустая строка очков не даёт"]];
    rows.forEach(([a, ok, why], i) => {
      const Y = 96 + i * 54;
      rrect(x, 216, Y - 30, 520, 44, 10, "rgba(255,255,255,0.92)", C.paperEdge, 1.5);
      say(x, a || "—", 236, Y, { size: 20, color: C.pen, align: "left" });
      ok ? tick(x, 400, Y - 7) : cross(x, 400, Y - 7);
      if (why) say(x, why, 426, Y - 1, { size: 15, color: C.ink, align: "left" });
    });
    say(x, "Спор решает\nбольшинство\nдругих игроков", 110, 330, { size: 16, color: C.navy, bold: true });
    say(x, "Ответ — любая ассоциация с категорией\nиз одного или нескольких слов", W / 2, 448, { size: 18, color: C.navy, bold: true });
  },
  // the extra point
  bonus(x) {
    title(x, "Дополнительное очко");
    frame(x, 40, 66, 300, "«Совы»", "", ["яблоко", "банан", "груша", "персик", "киви", "лимон"], ["o", "o", "o", "o", "o", "o"], { lh: 32 });
    say(x, "Совпали все 6:\n6 + 1 = 7", 190, 380, { bold: true, size: 22, color: C.owl });
    frame(x, 428, 66, 300, "«Жаворонки»", "", ["пингвин", "колибри", "тукан", "страус", "фламинго", "павлин"], [], { lh: 32 });
    say(x, "Не совпал ни один:\n6 + 1 = 7", 578, 380, { bold: true, size: 22, color: C.lark });
    say(x, "В «Блице» — как в «Совах». При равенстве очков в конце\nпобеждает тот, у кого таких очков больше", W / 2, 456, { size: 17, color: C.navy, bold: true });
  },
  // a dispute: the majority decides
  vote(x) {
    title(x, "Спор решает голосование");
    rrect(x, 250, 80, 268, 90, 16, "#fff", C.paperEdge, 2);
    say(x, "«кот» и «котик» —\nэто совпадение?", 384, 116, { bold: true, size: 19, color: C.navy });
    const ppl = [[150, true], [300, true], [468, true], [618, false]];
    for (const [X, up] of ppl) {
      circle(x, X, 360, 34, "#fff", C.navy, 2); owl(x, X, 360, 26);
      if (up) hand(x, X + 40, 276, 0.85);
    }
    say(x, "3 из 4 — «да»", 384, 212, { bold: true, size: 24, color: C.ok });
    say(x, "Совпадение обводят в «Совах» и «Блице», зачёркивают в «Жаворонках»", W / 2, 448, { size: 17, color: C.navy, bold: true });
  },
  // the end: the most points; a tie — the most extra points; still equal — all win
  end(x) {
    title(x, "Конец игры после 6 раундов");
    const rows = [["Аня", 27, 2, true], ["Боря", 27, 1, false], ["Вика", 22, 0, false]];
    rrect(x, 60, 76, 648, 52, 12, C.navy);
    say(x, "Игрок", 150, 110, { bold: true, size: 19, color: "#fff" }); say(x, "Очки за 6 раундов", 370, 110, { bold: true, size: 19, color: "#fff" }); say(x, "Доп. очки", 590, 110, { bold: true, size: 19, color: "#fff" });
    rows.forEach(([n, t, b, w], i) => {
      const Y = 140 + i * 66;
      rrect(x, 60, Y, 648, 56, 12, w ? "#FFF4D2" : "rgba(255,255,255,0.92)", w ? C.gold : C.paperEdge, w ? 3 : 1.5);
      owl(x, 96, Y + 28, 20);
      say(x, n, 150, Y + 36, { bold: true, size: 21 }); say(x, String(t), 370, Y + 37, { bold: true, size: 24, color: C.navy }); say(x, String(b), 590, Y + 37, { bold: true, size: 24, color: w ? C.ok : C.ink });
      if (w) say(x, "победа", 670, Y + 35, { bold: true, size: 15, color: "#B8871C" });
    });
    say(x, "Поровну очков — побеждает тот, у кого больше дополнительных очков.", W / 2, 400, { size: 17, color: C.navy, bold: true });
    say(x, "Снова поровну — побеждают все претенденты.", W / 2, 430, { size: 17, color: C.navy, bold: true });
  },
};

const want = process.argv.slice(2);
for (const [name, draw] of Object.entries(plates)) {
  if (want.length && !want.includes(name)) continue;
  const c = sheet(draw);
  fs.writeFileSync(path.join(OUT, name + ".webp"), c.toBuffer("image/webp", 86));
  console.log(name);
}

// the cover: the 3D box on white, square
if (!want.length || want.includes("cover")) {
  const img = await loadImage(fs.readFileSync(src("dl-sixes/web/orig-00.jpg")));
  const size = 512, c = createCanvas(size, size), x = c.getContext("2d");
  x.fillStyle = "#FFFFFF"; x.fillRect(0, 0, size, size);
  const k = Math.min(size * 0.96 / img.width, size * 0.96 / img.height), w = img.width * k, h = img.height * k;
  x.imageSmoothingQuality = "high"; x.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
  fs.writeFileSync(path.join(root, "app", "games", "covers", "sixes.webp"), c.toBuffer("image/webp", 84));
  console.log("cover", img.width + "x" + img.height);
}
