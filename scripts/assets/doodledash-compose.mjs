// «Скоростные каракули» (Doodle Dash): our own diagrams in the colours of the Russian book of Звезда (orange, yellow,
// white boards, dark word bars) and the cover — the whole 3D box on white (sources/dl-doodledash/web/00-full.webp).
// Run: node scripts/assets/doodledash-compose.mjs [name…]
import fs from "node:fs";
import path from "node:path";
import { root, src, createCanvas, loadImage, UI, UIB, DISP, roundRect } from "./compose-kit.mjs";

const OUT = path.join(root, "app", "games", "doodledash-art");
fs.mkdirSync(OUT, { recursive: true });
const W = 768, H = 512;
const C = {
  bg: "#FFC23A", bg2: "#F7A62B", ink: "#2A2A2E", muted: "#6B5640", orange: "#F08A1F", deep: "#E0651A", white: "#FFFFFF",
  bar: "#3A3B42", red: "#D9342B", green: "#3E8E4E", grey: "#C9C2B6", token: "#F4C542", token3: "#E0651A",
};
const PEOPLE = ["#5B8FD6", "#E0607E", "#4E9A68", "#9B6AD0", "#E8A33A", "#3FB4B4", "#8A6B4A"];

function sheet(draw) {
  const c = createCanvas(W, H), x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, C.bg); g.addColorStop(1, C.bg2);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.textBaseline = "alphabetic"; x.lineJoin = "round"; x.lineCap = "round";
  draw(x);
  return c;
}
function title(x, s, X = 28, Y = 50) {
  x.font = DISP(24); const w = x.measureText(s).width;
  rrect(x, X - 14, Y - 32, w + 28, 44, 22, C.white); x.fillStyle = C.ink; x.textAlign = "left"; x.fillText(s, X, Y);
}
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
function arrow(x, x1, y1, x2, y2, color = C.ink, lw = 4) {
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
function check(x, X, Y, r, color = C.green, lw = 7) {
  x.strokeStyle = color; x.lineWidth = lw; x.beginPath(); x.moveTo(X - r, Y); x.lineTo(X - r * 0.3, Y + r * 0.7); x.lineTo(X + r, Y - r * 0.7); x.stroke();
}
// a word card: orange, seven numbered dark bars; star — the word marked «*»; hi — the chosen number
function card(x, X, Y, w, words, o = {}) {
  const h = w * 1.4; rrect(x, X, Y, w, h, 10, C.orange, C.deep, 3);
  const bh = (h - 24) / 7;
  words.forEach((wd, i) => {
    const by = Y + 12 + i * bh, hi = o.hi === i + 1;
    rrect(x, X + 26, by + 3, w - 36, bh - 6, 4, hi ? C.white : C.bar, hi ? C.ink : null, 2);
    circle(x, X + 18, by + bh / 2, bh * 0.36, C.white, C.ink, 1.5);
    say(x, String(i + 1), X + 18, by + bh / 2 + bh * 0.16, { size: Math.round(bh * 0.42), bold: true });
    say(x, wd, X + 26 + (w - 36) / 2, by + bh / 2 + bh * 0.15, { size: Math.round(bh * 0.36), bold: true, color: hi ? C.ink : C.white });
  });
  return h;
}
// a card face down
function back(x, X, Y, w) { const h = w * 1.4; rrect(x, X, Y, w, h, 10, C.orange, C.deep, 3); say(x, "каракули", X + w / 2, Y + h / 2 + 6, { size: Math.round(w * 0.16), bold: true, color: C.white }); }
// a drawing board: white, orange frame; face — a doodle drawer function; down — the grey back
function board(x, X, Y, w, o = {}) {
  const h = w * 0.72;
  if (o.down) { rrect(x, X, Y, w, h, 12, "#9C8E7A", "#6E6252", 3); return h; }
  rrect(x, X, Y, w, h, 12, C.orange, null); rrect(x, X + 8, Y + 8, w - 16, h - 16, 8, C.white);
  if (o.draw) { x.save(); x.strokeStyle = C.ink; x.lineWidth = 3; o.draw(X + w / 2, Y + h / 2, Math.min(w, h) * 0.3); x.restore(); }
  return h;
}
function marker(x, X, Y, len, ang = 0) {
  x.save(); x.translate(X, Y); x.rotate(ang);
  rrect(x, -len / 2, -7, len * 0.78, 14, 6, "#B8B2A6", "#5A554C", 2); rrect(x, len * 0.28, -8, len * 0.22, 16, 4, "#1E1E1E");
  x.fillStyle = "#1E1E1E"; x.beginPath(); x.moveTo(-len / 2, -4); x.lineTo(-len / 2 - 12, 0); x.lineTo(-len / 2, 4); x.fill(); x.restore();
}
// the pawn (фишка): an orange cylinder
function pawn(x, X, Y, s) {
  rrect(x, X - s * 0.32, Y - s * 0.6, s * 0.64, s * 1.2, s * 0.1, C.orange, C.deep, 2);
  x.fillStyle = "#FFB55A"; x.beginPath(); x.ellipse(X, Y - s * 0.6, s * 0.32, s * 0.1, 0, 0, Math.PI * 2); x.fill();
}
// the special die: white, the red «stop» face on top
function die(x, X, Y, s, stop = true) {
  rrect(x, X - s / 2, Y - s / 2, s, s, s * 0.2, C.white, "#9A9A9A", 2);
  if (stop) { const r = s * 0.24; x.fillStyle = C.red; x.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; x.lineTo(X + r * Math.cos(a), Y + r * Math.sin(a)); } x.closePath(); x.fill();
    // a white open hand, as on the die of the box
    x.fillStyle = C.white; const u = r * 0.16;
    rrect(x, X - u * 2.2, Y - u * 0.6, u * 4.2, u * 3.4, u * 0.9, C.white);
    for (let k = 0; k < 4; k++) rrect(x, X - u * 2.1 + k * u * 1.05, Y - u * (k === 0 || k === 3 ? 2.6 : 3.2), u * 0.9, u * 3.2, u * 0.45, C.white);
    x.save(); x.translate(X + u * 2.0, Y + u * 0.6); x.rotate(-0.7); rrect(x, -u * 0.45, -u * 2.2, u * 0.9, u * 2.4, u * 0.45, C.white); x.restore(); }
}
// a point token: a star in a circle, 1 (yellow) or 3 (orange)
function token(x, X, Y, r, n) {
  circle(x, X, Y, r, n === 3 ? C.token3 : C.token, C.white, 3);
  x.fillStyle = C.white; x.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.38 : r * 0.78, a = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(X + rr * Math.cos(a), Y + rr * Math.sin(a)); } x.closePath(); x.fill();
  say(x, String(n), X, Y + r * 0.28, { size: Math.round(r * 0.8), bold: true, color: n === 3 ? C.token3 : C.deep });
}
// a person: a head and shoulders in their colour
function person(x, X, Y, s, color, o = {}) {
  circle(x, X, Y - s * 0.45, s * 0.28, color, C.ink, 2);
  x.fillStyle = color; x.strokeStyle = C.ink; x.lineWidth = 2; x.beginPath(); x.ellipse(X, Y + s * 0.15, s * 0.45, s * 0.32, 0, Math.PI, 0); x.closePath(); x.fill(); x.stroke();
  if (o.eyes === "closed") { x.strokeStyle = C.ink; x.lineWidth = 2; for (const d of [-0.1, 0.1]) { x.beginPath(); x.arc(X + d * s, Y - s * 0.47, s * 0.05, 0, Math.PI); x.stroke(); } }
  else { circle(x, X - s * 0.1, Y - s * 0.48, s * 0.035, C.ink); circle(x, X + s * 0.1, Y - s * 0.48, s * 0.035, C.ink); }
}
const WORDS = ["пасхальное яйцо", "американские горки", "книжный червь", "бык", "оазис", "*амазонка", "лиса"];
const bull = x => (X, Y, r) => { x.beginPath(); x.ellipse(X, Y + r * 0.1, r * 0.8, r * 0.45, 0, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.arc(X + r * 0.9, Y - r * 0.3, r * 0.3, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.moveTo(X + r * 0.75, Y - r * 0.55); x.lineTo(X + r * 0.6, Y - r * 0.85); x.moveTo(X + r * 1.05, Y - r * 0.55); x.lineTo(X + r * 1.2, Y - r * 0.85); x.stroke();
  for (const d of [-0.5, -0.2, 0.2, 0.5]) { x.beginPath(); x.moveTo(X + d * r, Y + r * 0.5); x.lineTo(X + d * r, Y + r * 0.95); x.stroke(); } };
const helmet = x => (X, Y, r) => { x.beginPath(); x.arc(X, Y + r * 0.3, r * 0.8, Math.PI, 0); x.stroke();
  x.beginPath(); x.moveTo(X - r * 0.6, Y - r * 0.2); x.lineTo(X - r, Y - r * 0.8); x.moveTo(X + r * 0.6, Y - r * 0.2); x.lineTo(X + r, Y - r * 0.8); x.stroke(); };

const plates = {
  stack: () => sheet(x => {
    title(x, "СТОПКА КАРТОЧЕК");
    for (let i = 0; i < 6; i++) back(x, 60 + i * 4, 120 - i * 4, 130);
    say(x, "лицом вниз", 125, 340, { size: 18, bold: true });
    const rows = [["3 игрока", "12"], ["4 игрока", "12"], ["5 игроков", "10"], ["6 игроков", "12"], ["7 игроков", "14"]];
    rrect(x, 300, 96, 420, 250, 16, C.white);
    say(x, "по 2 карточки на игрока,\nвтроём и вчетвером — 12", 510, 132, { size: 20, bold: true });
    rows.forEach(([a, b], i) => { say(x, a, 420, 210 + i * 27, { size: 19, align: "left" }); say(x, b, 640, 210 + i * 27, { size: 19, bold: true, align: "right" }); });
    say(x, "Одна карточка — один раунд. Остальные — в коробку.", W / 2, 420, { size: 20 });
    say(x, "Игра кончается после раунда с последней карточкой.", W / 2, 460, { size: 18, color: C.muted });
  }),

  card: () => sheet(x => {
    title(x, "КАРТОЧКА СО СЛОВАМИ");
    card(x, 60, 80, 250, WORDS, { hi: 4 });
    arrow(x, 330, 240, 390, 240, C.ink, 4);
    say(x, "Отгадывающий называет\nцифру от 1 до 7 —\nрисуют слово\nрядом с этой цифрой", 560, 130, { size: 21 });
    say(x, "«4» — рисуют «бык»", 560, 290, { size: 22, bold: true, color: C.deep });
    say(x, "Слово со «*» с детьми\nпропускают и называют\nдругую цифру", 560, 350, { size: 19 });
    say(x, "«Слово» может быть из нескольких слов", 560, 460, { size: 17, color: C.muted });
  }),

  boards: () => sheet(x => {
    title(x, "ПЛАНШЕТ И МАРКЕР");
    board(x, 50, 110, 260, { draw: bull(x) }); marker(x, 230, 330, 160, -0.5);
    say(x, "у каждого планшет\nи маркер", 180, 420, { size: 20, bold: true });
    board(x, 440, 150, 240, { down: true }); marker(x, 560, 280, 150, 0);
    say(x, "Переворачивая планшет,\nподложите маркер между\nпланшетом и столом —\nиначе рисунок сотрётся", 560, 360, { size: 18 });
  }),

  tokens: () => sheet(x => {
    title(x, "ЖЕТОНЫ ОЧКОВ");
    for (let i = 0; i < 5; i++) token(x, 90 + i * 70, 170, 32, 1);
    for (let i = 0; i < 3; i++) token(x, 125 + i * 70, 250, 32, 3);
    say(x, "24 жетона: «1» и «3»", 230, 330, { size: 20, bold: true });
    say(x, "За верную догадку берут\nжетон «1» и кладут\nв стопку очков перед собой.", 560, 150, { size: 19 });
    say(x, "«1» кончились — разменяйте\nсвои жетоны на «3».", 560, 290, { size: 19 });
    say(x, "Приложение тоже ведёт счёт", W / 2, 450, { size: 19, color: C.muted });
  }),

  center: () => sheet(x => {
    title(x, "ФИШКА И КУБИК");
    rrect(x, 230, 120, 300, 230, 120, "#FFE7A8");
    pawn(x, 330, 240, 90); die(x, 440, 250, 70);
    say(x, "в центре стола — чтобы все дотянулись", W / 2, 400, { size: 20, bold: true });
    say(x, "Втроём фишку убирают в коробку: играет только кубик", W / 2, 450, { size: 18, color: C.muted });
  }),

  choose: () => sheet(x => {
    title(x, "ВЫБОР СЛОВА");
    person(x, 120, 230, 120, PEOPLE[0], { eyes: "closed" });
    say(x, "отгадывающий\nзакрывает глаза", 120, 330, { size: 18 });
    say(x, "«Четыре!»", 120, 120, { size: 24, bold: true, color: C.deep });
    person(x, 330, 230, 100, PEOPLE[1]);
    say(x, "сосед слева\nоткрывает карточку", 330, 330, { size: 18 });
    card(x, 470, 80, 170, WORDS, { hi: 4 });
    say(x, "Все, кроме отгадывающего, видят слово — потом карточку переворачивают", W / 2, 460, { size: 17 });
  }),

  draw: () => sheet(x => {
    title(x, "РИСОВАНИЕ");
    const col = (X, n, pic, l) => { say(x, n, X, 110, { size: 22, bold: true, color: C.deep }); pic(); say(x, l, X, 360, { size: 18 }); };
    col(130, "Первый готов", () => { board(x, 60, 150, 140, { down: true }); pawn(x, 130, 290, 54); }, "хватает фишку,\nпланшет — вниз");
    col(380, "Второй готов", () => { board(x, 310, 150, 140, { down: true }); die(x, 380, 296, 62); }, "хватает кубик\nи бросает,\nпока не «Стоп»");
    col(630, "«Стоп!»", () => { board(x, 560, 150, 140, { down: true }); arrow(x, 630, 120, 630, 146, C.red, 4); }, "все сразу\nпереворачивают\nпланшеты");
    say(x, "Втроём фишки нет: первый, кто закончит, хватает кубик", W / 2, 478, { size: 17, color: C.muted });
  }),

  stop: () => sheet(x => {
    title(x, "КУБИК: «СТОП»");
    die(x, 200, 230, 130, true);
    say(x, "Бросайте кубик снова\nи снова, пока не выпадет\nгрань с символом", 530, 190, { size: 19 });
    say(x, "Выпала грань с символом —\nкричите «Стоп!»", 200, 360, { size: 20, bold: true, color: C.red });
    say(x, "Бросайте так быстро, как можете. Кубик остаётся у бросавшего до конца раунда.", W / 2, 460, { size: 17, color: C.muted });
  }),

  guess: () => sheet(x => {
    title(x, "УГАДЫВАНИЕ");
    const step = (Y, n, who, pic, l, ok) => {
      circle(x, 50, Y, 20, C.white, C.ink, 2); say(x, String(n), 50, Y + 7, { size: 20, bold: true });
      pic(); say(x, who, 180, Y + 8, { size: 18, align: "left" });
      say(x, l, 610, Y + 8, { size: 20, bold: true, color: ok ? C.green : C.red }); ok ? check(x, 700, Y - 2, 14) : cross(x, 700, Y, 12, C.red, 5);
    };
    step(120, 1, "владелец фишки", () => { pawn(x, 115, 120, 50); board(x, 410, 88, 100, { draw: helmet(x) }); }, "«Шлем!»", false);
    step(230, 2, "владелец кубика", () => { die(x, 115, 230, 54); board(x, 410, 198, 100, { draw: bull(x) }); }, "«Призрак!»", false);
    step(340, 3, "остальные разом", () => { person(x, 100, 350, 40, PEOPLE[2]); person(x, 135, 350, 40, PEOPLE[3]); board(x, 380, 308, 84, { draw: bull(x) }); board(x, 472, 308, 84, { draw: bull(x) }); }, "«Бык!»", true);
    say(x, "Одна догадка на показ. Угадали — художник и отгадывающий получают по очку.", W / 2, 452, { size: 17 });
    say(x, "Втроём первым показывает владелец кубика", W / 2, 484, { size: 16, color: C.muted });
  }),

  forbidden: () => sheet(x => {
    title(x, "ЧТО НЕЛЬЗЯ РИСОВАТЬ");
    const cell = (X, s, l, pic) => { board(x, X - 80, 110, 160); if (s) say(x, s, X, 200, { size: 44, bold: true }); if (pic) pic(X, 168); cross(x, X, 168, 52, C.red, 8); say(x, l, X, 300, { size: 19, bold: true }); };
    cell(130, "БЫК", "буквы"); cell(384, "4 7", "цифры");
    cell(638, "", "символы", (X, Y) => { arrow(x, X - 56, Y, X - 16, Y, C.ink, 4); say(x, "+", X + 10, Y + 14, { size: 40, bold: true }); say(x, "=", X + 44, Y + 12, { size: 40, bold: true }); });
    say(x, "Буква или цифра на рисунке — раунд заново с новой карточкой из коробки.", W / 2, 400, { size: 18 });
    say(x, "Символы — это стрелки, валюты, ноты, математические знаки.", W / 2, 440, { size: 18 });
    say(x, "Подсказывать тоже нельзя!", W / 2, 482, { size: 18, bold: true, color: C.red });
  }),

  score: () => sheet(x => {
    title(x, "ПОДСЧЁТ ОЧКОВ");
    person(x, 140, 200, 110, PEOPLE[0]); token(x, 140, 320, 30, 1); say(x, "отгадывающий", 140, 380, { size: 18, bold: true });
    say(x, "+", 270, 230, { size: 50, bold: true });
    person(x, 400, 200, 110, PEOPLE[2]); token(x, 400, 320, 30, 1); say(x, "угаданный художник", 400, 380, { size: 18, bold: true });
    say(x, "Последний показ угадан —\nочко каждому из этих\nхудожников и отгадывающему.", 620, 180, { size: 18 });
    say(x, "Не угадан —\nв раунде очков нет.", 620, 320, { size: 18 });
    say(x, "Победа — у кого больше всех очков; поровну — победу делят", W / 2, 470, { size: 18, color: C.muted });
  }),

  next: () => sheet(x => {
    title(x, "КОНЕЦ РАУНДА");
    const cx = 260, cy = 270, R = 140;
    PEOPLE.slice(0, 5).forEach((c, i) => { const a = Math.PI / 2 + i * 2 * Math.PI / 5; person(x, cx + R * Math.cos(a), cy + R * Math.sin(a) * 0.8, 60, c, { eyes: i === 0 ? "closed" : "open" }); });
    pawn(x, cx - 22, cy, 44); die(x, cx + 28, cy + 4, 48);
    const at = i => { const a = Math.PI / 2 + i * 2 * Math.PI / 5; return [cx + R * Math.cos(a), cy + R * Math.sin(a) * 0.8]; };
    const [ax, ay] = at(0), [bx, by] = at(1);
    arrow(x, ax - 40, ay - 10, bx + 30, by + 10, C.deep, 5);
    say(x, "сейчас", ax, ay + 64, { size: 16 }); say(x, "следующий", bx - 20, by + 64, { size: 16, bold: true, color: C.deep });
    say(x, "Фишку и кубик —\nв центр стола", 600, 150, { size: 19 });
    say(x, "Рисунки стереть,\nкарточку отложить", 600, 250, { size: 19 });
    say(x, "Отгадывает сосед\nслева, по часовой\nстрелке", 600, 350, { size: 19, bold: true, color: C.deep });
  }),
};

// the square cover: the whole 3D box of the Russian edition on white
async function cover() {
  const img = await loadImage(fs.readFileSync(src("dl-doodledash/web/00-full.webp")));
  const c = createCanvas(512, 512), x = c.getContext("2d");
  x.fillStyle = "#FFFFFF"; x.fillRect(0, 0, 512, 512);
  x.imageSmoothingQuality = "high";
  x.drawImage(img, 0, 0, img.width, img.height, 10, 10, 492, 492);
  return c;
}

const only = process.argv.slice(2);
for (const [k, f] of Object.entries(plates)) {
  if (only.length && !only.includes(k)) continue;
  fs.writeFileSync(path.join(OUT, k + ".webp"), f().toBuffer("image/webp", 86));
  console.log(k);
}
if (!only.length || only.includes("cover")) fs.writeFileSync(path.join(root, "app", "games", "covers", "doodledash.webp"), (await cover()).toBuffer("image/webp", 82));
console.log("done");
