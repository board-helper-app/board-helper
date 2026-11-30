// «Корова 006» (6 nimmt! / Take 5): our own diagrams in the colours of the Russian book of «Стиль Жизни» (sky blue, white
// cards, the penalty heads) and the cover — the box of the 2025 edition on white (sources/dl-korova/web/00.jpg).
// Run: node scripts/assets/korova-compose.mjs [name…]
import fs from "node:fs";
import path from "node:path";
import { root, src, createCanvas, loadImage, UI, UIB, DISP, roundRect } from "./compose-kit.mjs";

const OUT = path.join(root, "app", "games", "korova-art");
fs.mkdirSync(OUT, { recursive: true });
const W = 768, H = 512;
const C = {
  bg: "#E4F5FC", band: "#3DB6E8", ink: "#1F2A33", muted: "#5B6B78", red: "#E0362C", white: "#FFFFFF", edge: "#2A2F35",
  head: "#7A3E9D", head2: "#4E8FD8", head3: "#E8A33A", head5: "#E0362C", head7: "#2A2F35", back: "#3DB6E8", backDark: "#1E86B8",
  good: "#2E9E5B", gold: "#F2C230",
};
// the penalty points of a card (p. 1, «Вопросы и ответы»): 55 — 7; doubles — 5; multiples of 10 — 3; of 5 — 2; others — 1
export const heads = n => (n === 55 ? 7 : n % 11 === 0 ? 5 : n % 10 === 0 ? 3 : n % 5 === 0 ? 2 : 1);
const headColor = k => ({ 1: C.head, 2: C.head2, 3: C.head3, 5: C.head5, 7: C.head7 }[k]);

function sheet(draw) {
  const c = createCanvas(W, H), x = c.getContext("2d");
  x.fillStyle = C.bg; x.fillRect(0, 0, W, H);
  x.fillStyle = C.band; x.fillRect(0, 0, W, 10);
  x.textBaseline = "alphabetic"; x.lineJoin = "round"; x.lineCap = "round";
  draw(x);
  return c;
}
function title(x, s, X = 28, Y = 52) { x.font = DISP(25); x.fillStyle = C.ink; x.textAlign = "left"; x.fillText(s, X, Y); }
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
function arrow(x, x1, y1, x2, y2, color = C.ink, lw = 4) {
  x.strokeStyle = color; x.fillStyle = color; x.lineWidth = lw;
  x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
  const a = Math.atan2(y2 - y1, x2 - x1), s = lw * 3.2;
  x.beginPath(); x.moveTo(x2 + Math.cos(a) * s * 0.4, y2 + Math.sin(a) * s * 0.4);
  x.lineTo(x2 - Math.cos(a - 0.5) * s, y2 - Math.sin(a - 0.5) * s); x.lineTo(x2 - Math.cos(a + 0.5) * s, y2 - Math.sin(a + 0.5) * s); x.closePath(); x.fill();
}
function cross(x, X, Y, r, color = C.red, lw = 6) { x.strokeStyle = color; x.lineWidth = lw; x.beginPath(); x.moveTo(X - r, Y - r); x.lineTo(X + r, Y + r); x.moveTo(X + r, Y - r); x.lineTo(X - r, Y + r); x.stroke(); }
// a small cow head: a round face with two ears
function head(x, X, Y, r, color) {
  x.fillStyle = color;
  x.beginPath(); x.ellipse(X - r * 0.95, Y - r * 0.45, r * 0.45, r * 0.28, -0.4, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.ellipse(X + r * 0.95, Y - r * 0.45, r * 0.45, r * 0.28, 0.4, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.arc(X, Y, r * 0.8, 0, Math.PI * 2); x.fill();
  x.fillStyle = "rgba(255,255,255,.85)"; x.beginPath(); x.ellipse(X, Y + r * 0.32, r * 0.45, r * 0.28, 0, 0, Math.PI * 2); x.fill();
}
// a cow card: its number and its heads; mark — a red frame (just played); down — the back
function card(x, X, Y, w, n, o = {}) {
  const h = w * 1.35;
  if (o.down) { rrect(x, X, Y, w, h, w * 0.12, C.back, C.backDark, 3); head(x, X + w / 2, Y + h / 2, w * 0.2, C.white); return h; }
  rrect(x, X, Y, w, h, w * 0.12, C.white, o.mark ? C.red : C.edge, o.mark ? 4 : 3);
  x.font = UIB(Math.round(w * 0.42)); x.fillStyle = o.mark ? C.red : C.ink; x.textAlign = "center"; x.fillText(String(n), X + w / 2, Y + h * 0.46);
  // the heads in one row, or two rows when there are five or seven of them
  const k = heads(n), lines = k > 3 ? [Math.ceil(k / 2), Math.floor(k / 2)] : [k];
  const r = Math.min(w * 0.1, (w * 0.84) / (lines[0] * 2.3)), gap = r * 2.3;
  lines.forEach((m, j) => { const x0 = X + w / 2 - ((m - 1) * gap) / 2, y = Y + h * (lines.length > 1 ? 0.66 + j * 0.17 : 0.75);
    for (let i = 0; i < m; i++) head(x, x0 + i * gap, y, r, headColor(k)); });
  return h;
}
// a row: up to five card slots, the cards given from the left
function row(x, X, Y, w, cards, o = {}) {
  for (let i = 0; i < 5; i++) { const cx = X + i * (w + 8); if (cards[i] !== undefined) card(x, cx, Y, w, cards[i], { mark: (o.mark || []).includes(cards[i]) }); else rrect(x, cx, Y, w, w * 1.35, w * 0.12, null, "#B9C9D3", 2); }
}
function person(x, X, Y, s, color) {
  x.fillStyle = color; x.strokeStyle = C.ink; x.lineWidth = 2;
  x.beginPath(); x.arc(X, Y - s * 0.45, s * 0.28, 0, Math.PI * 2); x.fill(); x.stroke();
  x.beginPath(); x.ellipse(X, Y + s * 0.15, s * 0.45, s * 0.32, 0, Math.PI, 0); x.closePath(); x.fill(); x.stroke();
}
const PEOPLE = ["#5B8FD6", "#E0607E", "#4E9A68", "#9B6AD0"];

const plates = {
  deal: () => sheet(x => {
    title(x, "РАЗДАЧА");
    for (let i = 0; i < 10; i++) { x.save(); x.translate(150 + i * 16, 330); x.rotate((i - 4.5) * 0.07); card(x, -30, -110, 60, 0, { down: true }); x.restore(); }
    say(x, "по 10 карточек\nкаждому", 225, 400, { size: 20, bold: true });
    [7, 23, 48, 91].forEach((n, i) => card(x, 420, 80 + i * 92, 60, n));
    say(x, "4 карточки\nлицом вверх —\nначала 4 рядов", 600, 170, { size: 19 });
    for (let i = 0; i < 4; i++) card(x, 560 + i * 4, 300 - i * 4, 60, 0, { down: true });
    say(x, "остальные — в сторону\nдо следующего раунда", 600, 430, { size: 17, color: C.muted });
  }),

  reveal: () => sheet(x => {
    title(x, "ХОД: ВСЕ ОТКРЫВАЮТ РАЗОМ");
    const cards = [41, 17, 66, 29];
    cards.forEach((n, i) => { const X = 90 + i * 170; person(x, X + 30, 150, 60, PEOPLE[i]); card(x, X, 200, 64, n, { down: false }); });
    const order = [...cards].sort((a, b) => a - b);
    cards.forEach((n, i) => { const X = 90 + i * 170; const k = order.indexOf(n) + 1; x.fillStyle = C.red; x.beginPath(); x.arc(X + 64, 200, 16, 0, Math.PI * 2); x.fill(); say(x, String(k), X + 64, 207, { size: 18, bold: true, color: C.white }); });
    say(x, "Все выбирают карточку рубашкой вверх и открывают одновременно.", W / 2, 360, { size: 19 });
    say(x, "В ряды кладут по порядку: от самого маленького номера к большему.", W / 2, 400, { size: 18, color: C.muted });
  }),

  rows: () => sheet(x => {
    title(x, "ПРАВИЛА № 1 И № 2");
    const rows4 = [[12], [30], [33], [38]];
    rows4.forEach((r, i) => { say(x, `${i + 1}-й ряд`, 60, 112 + i * 92, { size: 16, color: C.band }); row(x, 100, 70 + i * 92, 54, i === 2 ? [33, 34] : r, { mark: [34] }); });
    card(x, 520, 150, 70, 34, { mark: true });
    arrow(x, 510, 240, 230, 260, C.red, 4);
    say(x, "№ 1 «По возрастанию»:\nтолько после карточки\nменьше вашей", 640, 330, { size: 17 });
    say(x, "№ 2 «Минимальная\nразница»: 34 − 33 = 1 —\nближе всего, ряд 3", 640, 420, { size: 17, bold: true });
  }),

  sixth: () => sheet(x => {
    title(x, "№ 3 «ШЕСТАЯ КОРОВА»");
    row(x, 40, 90, 62, [12, 14, 15, 21, 24]);
    card(x, 400, 90, 62, 25, { mark: true });
    say(x, "шестая!", 431, 210, { size: 18, bold: true, color: C.red });
    arrow(x, 200, 220, 200, 300, C.ink, 4);
    for (let i = 0; i < 5; i++) card(x, 150 + i * 4, 310 - i * 4, 62, 0, { down: true });
    say(x, "5 карточек ряда —\nна свою базу", 210, 440, { size: 18 });
    row(x, 470, 300, 46, [25]);
    say(x, "ваша карточка\nначинает ряд заново", 590, 440, { size: 18, bold: true });
  }),

  lowest: () => sheet(x => {
    title(x, "№ 4 «НАИМЕНЬШАЯ КАРТОЧКА»");
    [[25, 29], [30], [33, 34], [38, 40]].forEach((r, i) => row(x, 60, 76 + i * 92, 46, r));
    card(x, 420, 170, 70, 3, { mark: true });
    say(x, "3 меньше последних\nкарточек всех рядов", 600, 120, { size: 18 });
    say(x, "Заберите любой ряд\nна выбор на базу —\nваша карточка начнёт\nэтот ряд", 590, 320, { size: 18, bold: true });
  }),

  base: () => sheet(x => {
    title(x, "БАЗА АГЕНТОВ-НЕУДАЧНИКОВ");
    for (let i = 0; i < 6; i++) card(x, 120 + i * 4, 170 - i * 4, 90, 0, { down: true });
    person(x, 165, 420, 70, PEOPLE[0]);
    say(x, "Забранные карточки —\nрубашкой вверх в стопку\nперед собой", 520, 150, { size: 20 });
    say(x, "В руку их брать нельзя!", 520, 280, { size: 20, bold: true, color: C.red });
    say(x, "В конце раунда посчитайте\nна них штрафные очки", 520, 360, { size: 19, color: C.muted });
  }),

  heads: () => sheet(x => {
    title(x, "ШТРАФНЫЕ ОЧКИ");
    const ex = [[7, "остальные — 1"], [15, "кратные 5 — 2"], [20, "кратные 10 — 3"], [33, "одинаковые\nцифры — 5"], [55, "55 — 7"]];
    ex.forEach(([n, l], i) => { card(x, 40 + i * 146, 90, 96, n); say(x, l, 88 + i * 146, 270, { size: 17, bold: true }); });
    say(x, "Штрафные очки — это головы коров на карточке.", W / 2, 400, { size: 20 });
    say(x, "Чем выше ранг агента, тем больше голов.", W / 2, 440, { size: 18, color: C.muted });
  }),

  example: () => sheet(x => {
    title(x, "ПРИМЕР: ВТОРОЙ ХОД");
    say(x, "сыграли 21, 24, 25, 29", W / 2, 90, { size: 19, bold: true });
    const L = [[12, 14, 15], [30], [33, 34], [38, 40]], R = [[25, 29], [30], [33, 34], [38, 40]];
    L.forEach((r, i) => row(x, 30, 116 + i * 90, 46, i === 0 ? [12, 14, 15, 21, 24] : r, { mark: [21, 24] }));
    arrow(x, 330, 280, 410, 280, C.ink, 4);
    R.forEach((r, i) => row(x, 430, 116 + i * 90, 46, r, { mark: [25, 29] }));
    say(x, "25 — шестая: ряд уходит на базу, 25 начинает его заново, 29 ложится за ней", W / 2, 490, { size: 16, color: C.muted });
  }),

  end: () => sheet(x => {
    title(x, "КОНЕЦ ИГРЫ");
    const rows = [["Аня", 23], ["Боря", 41], ["Ева", 68], ["Гоша", 35]];
    rows.forEach(([n, v], i) => { const Y = 110 + i * 70; person(x, 90, Y + 30, 46, PEOPLE[i]); say(x, n, 140, Y + 32, { size: 21, bold: true, align: "left" });
      rrect(x, 280, Y + 8, 320 * Math.min(1, v / 70), 30, 8, v >= 66 ? C.red : i === 0 ? C.good : C.band);
      say(x, String(v), 620, Y + 32, { size: 22, bold: true, align: "left", color: v >= 66 ? C.red : C.ink }); });
    x.strokeStyle = C.red; x.lineWidth = 3; x.setLineDash([8, 6]); x.beginPath(); x.moveTo(280 + 320 * 66 / 70, 100); x.lineTo(280 + 320 * 66 / 70, 390); x.stroke(); x.setLineDash([]);
    say(x, "66", 280 + 320 * 66 / 70, 92, { size: 18, bold: true, color: C.red });
    say(x, "У кого-то 66 или больше — игра окончена. Победа — у кого меньше всех.", W / 2, 460, { size: 18 });
  }),

  tactic: () => sheet(x => {
    title(x, "ТАКТИЧЕСКИЙ ВАРИАНТ (2–4)");
    for (let i = 0; i < 12; i++) card(x, 40 + (i % 6) * 70, 80 + Math.floor(i / 6) * 90, 56, i + 1);
    say(x, "…34", 470, 170, { size: 24, bold: true, color: C.muted });
    say(x, "В игре карточки с 1 по 10 × игроков + 4:\nвтроём — 1–34, вчетвером — 1–44", W / 2, 300, { size: 19, bold: true });
    say(x, "Все лицом вверх; каждый по очереди берёт по одной,\nпока у всех не будет по 10. Оставшиеся 4 — начала рядов.", W / 2, 380, { size: 18 });
  }),
};

// the cover: the box of the 2025 edition on white, the whole photo with a margin
async function cover() {
  const img = await loadImage(fs.readFileSync(src("dl-korova/web/00.jpg")));
  const c = createCanvas(512, 512), x = c.getContext("2d");
  x.fillStyle = "#FFFFFF"; x.fillRect(0, 0, 512, 512); x.imageSmoothingQuality = "high";
  x.drawImage(img, 0, 0, img.width, img.height, 8, 8, 496, 496);
  return c;
}

const only = process.argv.slice(2);
for (const [k, f] of Object.entries(plates)) {
  if (only.length && !only.includes(k)) continue;
  fs.writeFileSync(path.join(OUT, k + ".webp"), f().toBuffer("image/webp", 86));
  console.log(k);
}
if (!only.length || only.includes("cover")) fs.writeFileSync(path.join(root, "app", "games", "covers", "korova.webp"), (await cover()).toBuffer("image/webp", 82));
console.log("done");
