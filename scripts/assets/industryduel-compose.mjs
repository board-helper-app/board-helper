// Our own diagrams for «Индустрия: Дуэль» (Hobby World 2024) and the square cover.
// The cover is cut from the photo of the box lid on hobbygames.ru (sources/dl-industriyaduel/box-01.webp), without the
// shop's mark. Every rule drawn comes from the Russian rulebook (sources/industriyaduel-book.txt): the auction row of 6
// cards and the disc rules (p. 4), the results and the compensation (p. 5), the path and its strength, «здесь» (p. 4),
// effects and modernisation (pp. 2–3), the production (p. 6), the five boards' special rules (pp. 7–11).
// Run: node scripts/assets/industryduel-compose.mjs [name…]
import fs from "node:fs";
import path from "node:path";
import { root, src, createCanvas, loadImage, sheet, text, roundRect, arrow, saver, UI, UIB, DISP, INK, MUTED } from "./compose-kit.mjs";

const save = saver(path.join(root, "app", "games", "industryduel-art"));
const W = 720, BG = "#F4EEDF", MAP = "#E9DDB8", GOOD = "#2E9E5B", BAD = "#C8342C";
const P = { a: "#8A5CC8", b: "#E8822A" };          // the players' colours: purple and orange (p. 2)
const NEUTRAL = "#7A5A45";
const title = (x, s, y = 38) => text(x, s, W / 2, y, { font: DISP(21), color: INK });
const note = (x, s, X, Y, o = {}) => text(x, s, X, Y, Object.assign({ font: UI(o.size || 15), color: MUTED, maxW: o.maxW || 640, lh: (o.size || 15) * 1.3 }, o));

// resources (p. 2): coal — a grey cube, metal — a blue ingot, oil — a yellow barrel, technology — a gear, money — a coin
function coal(x, cx, cy, r) { x.fillStyle = "#5B5F66"; roundRect(x, cx - r, cy - r, 2 * r, 2 * r, r * .25); x.fill(); x.fillStyle = "#80858D"; x.beginPath(); x.moveTo(cx - r * .7, cy - r * .2); x.lineTo(cx - r * .1, cy - r * .7); x.lineTo(cx + r * .4, cy - r * .3); x.lineTo(cx - r * .2, cy + r * .2); x.closePath(); x.fill(); }
function metal(x, cx, cy, r) { x.fillStyle = "#4F86C6"; x.beginPath(); x.moveTo(cx - r * .55, cy - r * .8); x.lineTo(cx + r * .55, cy - r * .8); x.lineTo(cx + r, cy + r * .8); x.lineTo(cx - r, cy + r * .8); x.closePath(); x.fill(); x.fillStyle = "#8DB6E3"; x.fillRect(cx - r * .45, cy - r * .7, r * .9, r * .3); }
function oil(x, cx, cy, r) { x.fillStyle = "#E3B52C"; roundRect(x, cx - r * .75, cy - r, r * 1.5, r * 2, r * .25); x.fill(); x.strokeStyle = "#9A7410"; x.lineWidth = Math.max(2, r * .15); for (const k of [-.45, .45]) { x.beginPath(); x.moveTo(cx - r * .75, cy + k * r); x.lineTo(cx + r * .75, cy + k * r); x.stroke(); } }
function tech(x, cx, cy, r) {
  x.fillStyle = "#C4492E"; x.beginPath();
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr = i % 2 ? r * .78 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  x.closePath(); x.fill(); x.fillStyle = "#F7EBD3"; x.beginPath(); x.arc(cx, cy, r * .5, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#E3B52C"; x.beginPath(); x.arc(cx, cy - r * .08, r * .22, 0, Math.PI * 2); x.fill(); x.fillRect(cx - r * .1, cy + r * .1, r * .2, r * .18);
}
function money(x, cx, cy, r, v) {
  x.fillStyle = "#B5793F"; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#7E4E22"; x.lineWidth = Math.max(2, r * .12); x.beginPath(); x.arc(cx, cy, r * .78, 0, Math.PI * 2); x.stroke();
  if (v !== undefined) { x.fillStyle = "#fff"; x.font = UIB(Math.round(r * .95)); x.textAlign = "center"; x.fillText(String(v), cx, cy + r * .34); }
}
function modern(x, cx, cy, r, color = "#5E9B4A") {
  x.fillStyle = color; roundRect(x, cx - r * .75, cy - r, r * 1.5, r * 2, r * .2); x.fill();
  x.strokeStyle = "#fff"; x.lineWidth = Math.max(2, r * .16); x.beginPath(); x.arc(cx, cy, r * .42, -0.3, Math.PI * 1.55); x.stroke();
  x.fillStyle = "#fff"; x.beginPath(); x.moveTo(cx + r * .42, cy - r * .32); x.lineTo(cx + r * .62, cy + r * .02); x.lineTo(cx + r * .2, cy + r * .02); x.closePath(); x.fill();
}
function anchor(x, cx, cy, r) {
  x.strokeStyle = "#2C3E50"; x.lineWidth = Math.max(2, r * .16); x.lineCap = "round";
  x.beginPath(); x.arc(cx, cy - r * .72, r * .18, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.moveTo(cx, cy - r * .54); x.lineTo(cx, cy + r * .8); x.stroke();
  x.beginPath(); x.moveTo(cx - r * .4, cy - r * .25); x.lineTo(cx + r * .4, cy - r * .25); x.stroke();
  x.beginPath(); x.arc(cx, cy + r * .1, r * .7, Math.PI * .15, Math.PI * .85); x.stroke(); x.lineCap = "butt";
}
const RES = { coal, metal, oil, tech, money, modern, anchor };
function res(x, kind, cx, cy, r, v) { RES[kind](x, cx, cy, r, v); }
// an effect: [gets] or [pays] → [gets] with ×n above the arrow
function effect(x, X, Y, h, pay, get, n) {
  let cx = X + h / 2;
  for (const p of pay || []) { res(x, p[0], cx, Y, h * .38, p[1]); cx += h * .9; }
  if (pay && pay.length) {
    x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - h * .3, Y); x.lineTo(cx + h * .7, Y); x.stroke();
    x.fillStyle = INK; x.beginPath(); x.moveTo(cx + h * .8, Y); x.lineTo(cx + h * .55, Y - h * .14); x.lineTo(cx + h * .55, Y + h * .14); x.closePath(); x.fill();
    if (n) { x.font = UIB(Math.round(h * .32)); x.textAlign = "center"; x.fillText("×" + n, cx + h * .2, Y - h * .18); }
    cx += h * 1.3;
  }
  for (const g of get || []) { res(x, g[0], cx, Y, h * .38, g[1]); cx += h * .9; }
  return cx;
}
// a capital disc (p. 2) and the neutral disc printed on a port card
function disc(x, cx, cy, r, v, color) {
  x.fillStyle = "rgba(0,0,0,.18)"; x.beginPath(); x.ellipse(cx, cy + r * .2, r, r * .85, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = color; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "rgba(255,255,255,.7)"; x.lineWidth = 2; x.stroke();
  x.fillStyle = "#fff"; x.font = UIB(Math.round(r * 1.05)); x.textAlign = "center"; x.fillText(String(v), cx, cy + r * .37);
}
function train(x, cx, cy, s, color, ang = 0) {
  x.save(); x.translate(cx, cy); x.rotate(ang);
  x.fillStyle = "rgba(0,0,0,.18)"; roundRect(x, -s * .5 + 3, -s * .22 + 4, s, s * .44, s * .08); x.fill();
  x.fillStyle = color; roundRect(x, -s * .5, -s * .22, s, s * .44, s * .08); x.fill();
  x.fillStyle = "rgba(255,255,255,.35)"; x.fillRect(-s * .38, -s * .14, s * .22, s * .14); x.fillRect(-s * .08, -s * .14, s * .22, s * .14);
  x.restore();
}
// a city: a white plate with its effect
function city(x, cx, cy, w, h, draw) {
  x.fillStyle = "rgba(0,0,0,.12)"; roundRect(x, cx - w / 2 + 2, cy - h / 2 + 3, w, h, 10); x.fill();
  x.fillStyle = "#FFFDF6"; roundRect(x, cx - w / 2, cy - h / 2, w, h, 10); x.fill(); x.strokeStyle = "#B9A57A"; x.lineWidth = 2; x.stroke();
  if (draw) draw(cx - w / 2 + 8, cy);
}
function track(x, ax, ay, bx, by, o = {}) {
  x.strokeStyle = o.color || "#8D7A57"; x.lineWidth = o.w || 5; x.setLineDash(o.dash || []); x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); x.setLineDash([]);
  if (!o.dash) { const n = Math.floor(Math.hypot(bx - ax, by - ay) / 14), dx = (bx - ax) / n, dy = (by - ay) / n, l = Math.hypot(dx, dy), px = -dy / l * 7, py = dx / l * 7;
    x.lineWidth = 2; for (let i = 1; i < n; i++) { const cx = ax + dx * i, cy = ay + dy * i; x.beginPath(); x.moveTo(cx - px, cy - py); x.lineTo(cx + px, cy + py); x.stroke(); } }
}
// an enterprise card: a picture, then the effect rows
function card(x, X, Y, w, h, o = {}) {
  x.fillStyle = "rgba(0,0,0,.15)"; roundRect(x, X + 3, Y + 4, w, h, 10); x.fill();
  x.fillStyle = o.fill || "#FBF5E6"; roundRect(x, X, Y, w, h, 10); x.fill(); x.strokeStyle = o.stroke || "#B9A57A"; x.lineWidth = o.lw || 2; x.stroke();
  const g = x.createLinearGradient(0, Y, 0, Y + h * .45); g.addColorStop(0, o.sky || "#D8A15F"); g.addColorStop(1, o.ground || "#8E6E52");
  x.fillStyle = g; roundRect(x, X + 6, Y + 6, w - 12, h * .45, 7); x.fill();
  x.fillStyle = "rgba(60,40,30,.55)"; x.fillRect(X + w * .2, Y + h * .22, w * .14, h * .27); x.fillRect(X + w * .45, Y + h * .3, w * .3, h * .19); x.fillRect(X + w * .52, Y + h * .14, w * .06, h * .17);
  if (o.port) disc(x, X + w / 2, Y + h * .3, w * .22, o.port, NEUTRAL);
  if (o.used) { x.fillStyle = "rgba(255,255,255,.45)"; roundRect(x, X, Y, w, h, 10); x.fill(); }
}

const H = (key, h, draw) => () => save(key, sheet(W, h, BG, draw), 80);
const jobs = {
  async cover() {
    const img = await loadImage(fs.readFileSync(src("dl-industriyaduel/box-01.webp")));
    const c = createCanvas(512, 512);
    // the photo is 705 × 1000: the whole lid on the lid colour at the sides, the shop mark painted over
    const x = c.getContext("2d"), px = createCanvas(1, 1).getContext("2d"); px.drawImage(img, 20, 500, 1, 1, 0, 0, 1, 1);
    const [r, g, b] = px.getImageData(0, 0, 1, 1).data; x.fillStyle = `rgb(${r},${g},${b})`; x.fillRect(0, 0, 512, 512);
    const h = 512, w = Math.round(705 * h / 1000), k = h / 1000, X0 = (512 - w) / 2; x.drawImage(img, 0, 0, 705, 1000, X0, 0, w, h);
    x.fillRect(X0 + 475 * k, 900 * k, 235 * k, 100 * k);   // the shop mark (source x 480–690, y 910–980) under the lid colour
    fs.writeFileSync(path.join(root, "app", "games", "covers", "industryduel.webp"), c.toBuffer("image/webp", 82)); console.log("covers/industryduel 512x512");
  },
  setup: H("setup", 420, x => {
    title(x, "Три пары на выбор");
    for (let i = 0; i < 3; i++) {
      const X = 40 + i * 225, Y = 80;
      x.fillStyle = "#EFE3C6"; roundRect(x, X, Y, 90, 130, 10); x.fill(); x.strokeStyle = "#B9A57A"; x.lineWidth = 2; x.stroke();
      x.fillStyle = "#6B5845"; x.beginPath(); x.arc(X + 45, Y + 48, 22, 0, Math.PI * 2); x.fill(); x.fillRect(X + 22, Y + 72, 46, 40);
      note(x, "промышленник", X + 45, Y + 150, { size: 13, color: INK });
      card(x, X + 100, Y, 90, 130);
      effect(x, X + 104, Y + 100, 26, null, [["coal"], ["coal"], ["tech"]]);
      note(x, "стартовое", X + 145, Y + 150, { size: 13, color: INK });
    }
    note(x, "Второй игрок выбирает пару первым, потом первый игрок. Лишние карты в игре не участвуют.", W / 2, 300, { size: 15, color: INK, maxW: 600 });
    note(x, "Ресурсы сверху стартового предприятия — ваши стартовые ресурсы.", W / 2, 370);
  }),
  auction: H("auction", 420, x => {
    title(x, "Аукцион: 6 карт, ставки дисками капитала");
    const w = 98, h = 140, Y = 100;
    const bids = [[["a", 2], ["b", 4]], [["a", 1], ["b", 2]], [], [["b", 3]], [["a", 4]], [["a", 3], ["b", 1]]];
    for (let i = 0; i < 6; i++) {
      const X = 18 + i * (w + 18);
      card(x, X, Y, w, h, i === 1 ? { port: 4 } : {});
      bids[i].forEach(([p, v], k) => disc(x, X + 28 + k * 42, Y + h - 30, 18, v, P[p]));
    }
    x.fillStyle = INK; x.font = UIB(13);
    note(x, "портовое: нейтральная 4", 18 + w + 18 + w / 2, Y - 14, { size: 13, color: NEUTRAL });
    note(x, "Нельзя класть диск туда, где уже лежит ваш диск или диск того же значения, даже напечатанный. У каждого 5 ходов: 4 диска и жетон игрока.", W / 2, 312, { size: 15, color: INK, maxW: 620 });
    note(x, "Карты лежат под шестью городами нижнего края поля.", W / 2, 384);
  }),
  results: H("results", 420, x => {
    title(x, "Итоги: слева направо, сначала компенсация");
    const w = 110, h = 150, X = 60, Y = 190;
    city(x, X + w / 2, 120, 120, 44, (cx, cy) => effect(x, cx + 14, cy, 34, null, [["metal"]]));
    card(x, X, Y, w, h); disc(x, X + 30, Y + h - 30, 20, 2, P.a); disc(x, X + 80, Y + h - 30, 20, 4, P.b);
    city(x, 420, 200, 130, 44, (cx, cy) => effect(x, cx, cy, 34, [["coal"]], [["tech"]], 1));
    track(x, X + w / 2 + 60, 120, 355, 200); train(x, 255, 160, 52, P.a, Math.atan2(80, 180));
    note(x, "1. Фиолетовый — компенсация: путь здесь силой 2, от города этой карты", 600, 120, { size: 14, color: INK, maxW: 220 });
    note(x, "2. Оранжевый — старший диск — берёт карту", 600, 250, { size: 14, color: INK, maxW: 220 });
    note(x, "Портовое предприятие: выиграв, примените эффект и сбросьте.", W / 2, 396);
  }),
  path: H("path", 420, x => {
    title(x, "Путь силой 3: эффекты двух городов");
    city(x, 170, 150, 150, 50, (X, cy) => effect(x, X + 20, cy, 36, null, [["metal"], ["metal"]]));
    city(x, 550, 150, 170, 50, (X, cy) => effect(x, X + 10, cy, 36, [["coal"]], [["tech"]]));
    track(x, 245, 150, 465, 150); train(x, 355, 150, 70, P.a);
    for (const [i, s] of [["6 металла", "3 × левый город"], ["2 металла + 2 переработки", "1 + 2"], ["4 металла + 1 переработка", "2 + 1"], ["3 переработки", "3 × правый город"]].entries()) {
      note(x, s[0], 250, 240 + i * 30, { size: 15, color: INK, align: "left", maxW: 300 }); note(x, s[1], 560, 240 + i * 30, { size: 15, align: "left", maxW: 200 });
    }
    note(x, "Силу делят между городами как угодно. Другие города вашей дороги эффектов не дают.", W / 2, 392);
  }),
  here: H("here", 420, x => {
    title(x, "«Здесь» и «где угодно»");
    const C = [[110, 120], [300, 100], [500, 130], [630, 230], [420, 260], [200, 270], [110, 360], [330, 360]];
    const E = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [5, 6], [4, 7], [1, 4], [6, 7]];
    for (const [a, b] of E) track(x, ...C[a], ...C[b], { w: 4 });
    for (const [cx, cy] of C) city(x, cx, cy, 36, 30);
    train(x, (C[6][0] + C[7][0]) / 2, (C[6][1] + C[7][1]) / 2, 44, P.a);
    train(x, (C[7][0] + C[4][0]) / 2, (C[7][1] + C[4][1]) / 2, 44, P.a, Math.atan2(C[4][1] - C[7][1], C[4][0] - C[7][0]));
    x.strokeStyle = GOOD; x.lineWidth = 4; x.beginPath(); x.arc(...C[6], 26, 0, Math.PI * 2); x.stroke();
    for (const [a, b] of [[5, 6], [4, 5], [3, 4], [1, 4]]) { const mx = (C[a][0] + C[b][0]) / 2, my = (C[a][1] + C[b][1]) / 2; x.fillStyle = GOOD; x.beginPath(); x.arc(mx, my, 9, 0, Math.PI * 2); x.fill(); }
    note(x, "Карта лежала у обведённого города. Путь здесь — от него или от ваших путей, связанных с ним (зелёные точки).", 585, 300, { size: 14, color: INK, maxW: 250 });
    note(x, "Путь «где угодно» — на любом свободном перегоне.", W / 2, 404);
  }),
  effects: H("effects", 420, x => {
    title(x, "Добыча и переработка");
    text(x, "Добыча — обязательна", 190, 100, { font: UIB(17), color: INK });
    effect(x, 110, 150, 48, null, [["oil"], ["coal"], ["coal"]]);
    note(x, "получаете всё, что в строке", 190, 210, { size: 14 });
    text(x, "Переработка — по желанию", 530, 100, { font: UIB(17), color: INK });
    effect(x, 420, 150, 48, [["metal"]], [["tech"]], 1);
    effect(x, 400, 230, 48, [["coal"], ["metal"]], [["money", 4]], 2);
    note(x, "слева — что тратите, справа — что получаете; число над стрелкой — сколько раз за фазу", 530, 300, { size: 14, maxW: 300 });
    note(x, "Ресурсы для переработки должны быть у вас до её применения. Можно применить меньше раз или не применять.", W / 2, 384);
  }),
  modern: H("modern", 420, x => {
    title(x, "Модернизация: перевернуть карту");
    card(x, 90, 70, 150, 220); effect(x, 100, 225, 34, [["coal"]], [["metal"]], 2);
    x.globalAlpha = .35; effect(x, 130, 265, 34, null, [["tech"]]); x.globalAlpha = 1;
    note(x, "обычная сторона: продвинутый эффект бледный", 165, 320, { size: 14, color: INK, maxW: 200 });
    arrow(x, 270, 180, 330, 180, INK); res(x, "modern", 300, 140, 22);
    card(x, 360, 70, 150, 220, { sky: "#E1B06A" }); effect(x, 370, 225, 34, [["coal"]], [["metal"]], 2); effect(x, 400, 265, 34, null, [["tech"]]);
    note(x, "модернизированная: работают оба", 435, 320, { size: 14, color: INK, maxW: 200 });
    for (const [i, c] of ["#5E9B4A", "#3E7CC6", "#C8463A", "#E0B23A"].entries()) res(x, "modern", 590 + (i % 2) * 54, 120 + Math.floor(i / 2) * 70, 22, c), void c;
    note(x, "зелёная — любое предприятие; цветная — предприятие этого цвета", 617, 250, { size: 13, maxW: 170 });
    note(x, "Стартовые, портовые и уже модернизированные карты не переворачивают.", W / 2, 392);
  }),
  production: H("production", 420, x => {
    title(x, "Производство: карты по очереди");
    const xs = [70, 280, 490];
    card(x, xs[0], 60, 160, 210, { used: true }); effect(x, xs[0] + 10, 210, 36, [["coal"]], [["metal"]], 2);
    card(x, xs[1], 90, 160, 210); effect(x, xs[1] + 10, 240, 36, [["metal"]], [["money", 3]], 1); res(x, "modern", xs[1] + 80, 275, 16);
    card(x, xs[2], 90, 160, 210); effect(x, xs[2] + 10, 240, 36, [["metal"]], [["coal"], ["money", 2]], 1);
    arrow(x, xs[0] + 165, 190, xs[1] - 8, 190, INK); arrow(x, xs[1] + 165, 190, xs[2] - 8, 190, INK);
    note(x, "использована — выдвинута вверх", xs[0] + 80, 300, { size: 13, color: INK, maxW: 160 });
    note(x, "Эффекты карты — сверху вниз. К предыдущей карте не вернуться. Раз за фазу — модернизация по стартовому предприятию.", W / 2, 370, { size: 15, maxW: 640 });
  }),
  alps: H("alps", 420, x => {
    title(x, "Альпы: туннель стоит жетон технологии");
    city(x, 140, 200, 130, 50, (X, cy) => effect(x, X + 10, cy, 36, null, [["metal"], ["metal"]]));
    city(x, 580, 200, 130, 50, (X, cy) => effect(x, X + 10, cy, 36, [["coal"]], [["tech"]]));
    x.fillStyle = "#9AA6B2"; x.beginPath(); x.moveTo(260, 250); x.lineTo(360, 110); x.lineTo(460, 250); x.closePath(); x.fill();
    track(x, 205, 200, 515, 200);
    x.fillStyle = "#FFFDF6"; roundRect(x, 330, 180, 60, 40, 10); x.fill(); x.strokeStyle = "#B9A57A"; x.stroke(); money(x, 360, 200, 15, 5);
    note(x, "награда туннеля — сразу", 360, 92, { size: 14, color: INK });
    tech(x, 300, 300, 20); note(x, "−1 жетон технологии за путь", 330, 306, { size: 15, color: INK, align: "left", maxW: 300 });
    note(x, "Нет жетона технологии — через туннель путь не проложить.", W / 2, 392);
  }),
  baltic: H("baltic", 420, x => {
    title(x, "Балтика: переправа и паромы");
    x.fillStyle = "#BFD8E4"; roundRect(x, 220, 90, 280, 180, 30); x.fill();
    city(x, 140, 180, 120, 50, (X, cy) => effect(x, X + 10, cy, 36, [["tech"]], [["money", 4]], 1));
    city(x, 580, 180, 120, 50, (X, cy) => effect(x, X + 30, cy, 36, null, [["oil"]]));
    track(x, 200, 180, 520, 180, { dash: [12, 9], w: 5, color: "#2C3E50" });
    x.fillStyle = "#FFFDF6"; roundRect(x, 320, 150, 80, 60, 10); x.fill(); x.strokeStyle = "#7D8FA0"; x.lineWidth = 2; x.stroke();
    anchor(x, 360, 180, 22);
    note(x, "1 якорь: сила пути −1, паром ваш", 360, 240, { size: 14, color: INK });
    note(x, "Якоря, полученные при прокладке, сразу покупают 1 паром из резерва. В конце у кого больше якорей на паромах — 10 денег.", W / 2, 340, { size: 15, color: INK, maxW: 620 });
  }),
  transc: H("transc", 420, x => {
    title(x, "Магистраль: поезда идут навстречу");
    const n = 11, X0 = 60, step = 60, Y = 130;
    for (let i = 0; i < n; i++) { const X = X0 + i * step; x.fillStyle = i === 5 ? "#E3C46A" : "#C9A979"; x.fillRect(X - 18, Y - 30, 36, 60); }
    x.strokeStyle = "#6E7A86"; x.lineWidth = 6; for (const dy of [-18, 18]) { x.beginPath(); x.moveTo(X0 - 30, Y + dy); x.lineTo(X0 + (n - 1) * step + 30, Y + dy); x.stroke(); }
    train(x, X0 + 3 * step, Y, 48, P.b, Math.PI / 2); train(x, X0 + 8 * step, Y, 48, P.a, Math.PI / 2);
    arrow(x, X0 + 3 * step + 26, Y - 50, X0 + 4 * step, Y - 50, P.b); arrow(x, X0 + 8 * step - 26, Y - 50, X0 + 7 * step, Y - 50, P.a);
    money(x, X0 + 5 * step, Y + 62, 18, 13); note(x, "центр: 13 в конце", X0 + 5 * step, Y + 102, { size: 14, color: INK });
    note(x, "Рельсы двигают ваш поезд на столько же делений. Эффект деления — сразу, даже если прошли мимо. Поезда рядом — магистраль построена, дальше за рельс берут 2 денег.", W / 2, 320, { size: 15, color: INK, maxW: 640 });
  }),
  victoria: H("victoria", 420, x => {
    title(x, "Виктория: прииски в конце игры");
    const M = [360, 200], C = [[150, 110], [590, 110], [170, 330], [560, 320]];
    for (const c of C) track(x, ...M, ...c, { w: 4 });
    for (const c of C) city(x, c[0], c[1], 40, 32);
    x.fillStyle = "#E9C34B"; x.beginPath(); x.arc(...M, 36, 0, Math.PI * 2); x.fill(); money(x, M[0], M[1], 22, 10);
    const mid = c => [(M[0] + c[0]) / 2, (M[1] + c[1]) / 2], ang = c => Math.atan2(c[1] - M[1], c[0] - M[0]);
    let [mx, my] = mid(C[0]); train(x, mx - 10, my - 10, 40, P.a, ang(C[0])); train(x, mx + 10, my + 10, 40, P.a, ang(C[0]));
    [mx, my] = mid(C[3]); train(x, mx, my, 40, P.a, ang(C[3]));
    [mx, my] = mid(C[1]); train(x, mx, my, 40, P.b, ang(C[1]));
    [mx, my] = mid(C[2]); train(x, mx, my, 40, P.b, ang(C[2]));
    note(x, "фиолетовых 3 (двойной путь), оранжевых 2: прииск фиолетового", W / 2, 384, { size: 15, color: INK });
  }),
  newengland: H("newengland", 420, x => {
    title(x, "Новая Англия: университетские города");
    x.fillStyle = "#EFE6CF"; roundRect(x, 120, 70, 230, 90, 10); x.fill(); x.strokeStyle = "#B9A57A"; x.lineWidth = 2; x.stroke();
    effect(x, 130, 115, 40, [["coal"]], [["money", 2]], 3);
    note(x, "карта университета", 235, 182, { size: 14, color: INK });
    city(x, 235, 240, 120, 46, (X, cy) => { tech(x, X + 20, cy, 15); x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.moveTo(X + 42, cy); x.lineTo(X + 70, cy); x.stroke(); x.fillStyle = "#EFE6CF"; x.fillRect(X + 78, cy - 14, 22, 28); x.strokeStyle = "#B9A57A"; x.lineWidth = 2; x.strokeRect(X + 78, cy - 14, 22, 28); });
    track(x, 290, 240, 560, 300); train(x, 425, 270, 56, P.b, Math.atan2(60, 270));
    city(x, 590, 300, 110, 46, (X, cy) => effect(x, X + 10, cy, 32, [["coal"]], [["tech"]]));
    note(x, "Каждое применение эффекта университетского города — 1 жетон технологии и эффект карты над ним.", W / 2, 380, { size: 15, color: INK, maxW: 620 });
  }),
  // inline icons, 96 × 96 on transparent
  "ic-coal": () => { const c = createCanvas(96, 96); coal(c.getContext("2d"), 48, 48, 36); save("ic-coal", c, 90); },
  "ic-metal": () => { const c = createCanvas(96, 96); metal(c.getContext("2d"), 48, 50, 40); save("ic-metal", c, 90); },
  "ic-oil": () => { const c = createCanvas(96, 96); oil(c.getContext("2d"), 48, 48, 42); save("ic-oil", c, 90); },
  "ic-tech": () => { const c = createCanvas(96, 96); tech(c.getContext("2d"), 48, 48, 44); save("ic-tech", c, 90); },
  "ic-money": () => { const c = createCanvas(96, 96); money(c.getContext("2d"), 48, 48, 44); save("ic-money", c, 90); },
  "ic-modern": () => { const c = createCanvas(96, 96); modern(c.getContext("2d"), 48, 48, 44); save("ic-modern", c, 90); },
};
const only = process.argv.slice(2);
for (const [name, job] of Object.entries(jobs)) if (!only.length || only.includes(name)) await job();
