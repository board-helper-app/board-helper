// Our own diagrams for «Диксит» (Dixit, Jean-Louis Roubira, Libellud 2008; Russian edition Стиль Жизни 2021) and the
// square cover. The card faces drawn here are plain shapes of our own, not the game's illustrations. The cover is cut from
// the box photo on mosigra.ru (sources/dl-dixit/mg-Dixit.webp). Every rule drawn comes from the Russian rules of 2021
// (sources/dl-dixit/p21, 2 pages): the setup and the voting tokens (p. 1), the storyteller, the cards given, the numbered
// row, the vote, the points and the end of a turn (p. 1), the example of a turn and the game for three (p. 2).
// Run: node scripts/assets/dixit-compose.mjs [name…]
import fs from "node:fs";
import path from "node:path";
import { root, src, createCanvas, loadImage, sheet, text, roundRect, arrow, saver, UI, UIB, DISP, INK, MUTED } from "./compose-kit.mjs";

const save = saver(path.join(root, "app", "games", "dixit-art"));
const W = 720, BG = "#FBF3E6", GOOD = "#2E9E5B", BAD = "#C8342C", GOLD = "#D9A93A";
// the players' colours: rabbits and voting tokens
const P = { red: "#E5484D", white: "#F4F1EA", blue: "#3E63DD", pink: "#E54FA0", green: "#30A46C", yellow: "#F5C518" };
const title = (x, s, y = 38) => text(x, s, W / 2, y, { font: DISP(21), color: INK });
const note = (x, s, X, Y, o = {}) => text(x, s, X, Y, Object.assign({ font: UI(o.size || 15), color: MUTED, maxW: o.maxW || 640, lh: (o.size || 15) * 1.3 }, o));

// a picture card: a soft background and one plain shape of our own (moon, house, balloon, tree, key, boat, star)
const SCENES = [
  ["#2E3A6B", "#F4E3A1", "moon"], ["#9CC9E8", "#E5484D", "balloon"], ["#F2C28B", "#7A4E2D", "house"],
  ["#B9D9A5", "#3D7A3A", "tree"], ["#E8B7C8", "#8A3B5C", "key"], ["#A9C7D9", "#5B4636", "boat"], ["#3B2F5C", "#F5C518", "star"],
];
function scene(x, X, Y, w, h, k) {
  const [bg, fg, kind] = SCENES[k % SCENES.length], cx = X + w / 2, cy = Y + h * .45, r = w * .24;
  x.fillStyle = bg; roundRect(x, X + 5, Y + 5, w - 10, h - 10, 5); x.fill();
  x.fillStyle = fg; x.strokeStyle = fg; x.lineWidth = Math.max(2, w * .04);
  x.beginPath();
  if (kind === "moon") { x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); x.fillStyle = bg; x.beginPath(); x.arc(cx + r * .45, cy - r * .2, r * .85, 0, Math.PI * 2); x.fill(); }
  else if (kind === "balloon") { x.ellipse(cx, cy - r * .2, r * .8, r, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = "#7A4E2D"; x.fillRect(cx - r * .25, cy + r * 1.05, r * .5, r * .35); }
  else if (kind === "house") { x.fillRect(cx - r, cy - r * .1, r * 2, r * 1.2); x.beginPath(); x.moveTo(cx - r * 1.2, cy - r * .1); x.lineTo(cx, cy - r * 1.1); x.lineTo(cx + r * 1.2, cy - r * .1); x.fill(); x.fillStyle = "#F4E3A1"; x.fillRect(cx - r * .3, cy + r * .4, r * .6, r * .7); }
  else if (kind === "tree") { x.arc(cx, cy - r * .3, r, 0, Math.PI * 2); x.fill(); x.fillStyle = "#7A4E2D"; x.fillRect(cx - r * .18, cy + r * .5, r * .36, r * .9); }
  else if (kind === "key") { x.arc(cx - r * .6, cy, r * .45, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.moveTo(cx - r * .15, cy); x.lineTo(cx + r * 1.1, cy); x.moveTo(cx + r * .8, cy); x.lineTo(cx + r * .8, cy + r * .4); x.moveTo(cx + r * 1.05, cy); x.lineTo(cx + r * 1.05, cy + r * .3); x.stroke(); }
  else if (kind === "boat") { x.moveTo(cx - r * 1.2, cy + r * .4); x.lineTo(cx + r * 1.2, cy + r * .4); x.lineTo(cx + r * .8, cy + r); x.lineTo(cx - r * .8, cy + r); x.fill(); x.fillStyle = "#F4F1EA"; x.beginPath(); x.moveTo(cx, cy - r * 1.1); x.lineTo(cx + r * .9, cy + r * .3); x.lineTo(cx, cy + r * .3); x.fill(); }
  else { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); }
}
// a card: face up with a scene, or face down (the back); n — the number under it in the row
function card(x, X, Y, w, h, o = {}) {
  x.save(); if (o.rot) { x.translate(X + w / 2, Y + h / 2); x.rotate(o.rot); X = -w / 2; Y = -h / 2; }
  x.fillStyle = "rgba(0,0,0,.15)"; roundRect(x, X + 3, Y + 4, w, h, 8); x.fill();
  x.fillStyle = "#FFFDF8"; roundRect(x, X, Y, w, h, 8); x.fill(); x.strokeStyle = o.stroke || "#8C7656"; x.lineWidth = o.lw || 2; x.stroke();
  if (o.back) { x.fillStyle = "#E8A33D"; roundRect(x, X + 5, Y + 5, w - 10, h - 10, 5); x.fill();
    x.strokeStyle = "#FFF3D6"; x.lineWidth = 2; x.beginPath(); x.arc(X + w / 2, Y + h / 2, w * .22, 0, Math.PI * 2); x.stroke();
    x.beginPath(); x.arc(X + w / 2, Y + h / 2, w * .1, 0, Math.PI * 2); x.stroke(); }
  else scene(x, X, Y, w, h, o.k || 0);
  x.restore();
}
// a voting token: a square in a player's colour with a number, or its back
function vtoken(x, cx, cy, s, color, n, o = {}) {
  x.fillStyle = "rgba(0,0,0,.15)"; roundRect(x, cx - s / 2 + 2, cy - s / 2 + 3, s, s, 6); x.fill();
  x.fillStyle = o.back ? "#8C7656" : color; roundRect(x, cx - s / 2, cy - s / 2, s, s, 6); x.fill();
  x.strokeStyle = o.back ? "#5B4636" : "rgba(0,0,0,.35)"; x.lineWidth = 2; x.stroke();
  if (!o.back && n) { x.fillStyle = color === P.white || color === P.yellow ? INK : "#fff"; x.font = UIB(Math.round(s * .55)); x.textAlign = "center"; x.fillText(String(n), cx, cy + s * .2); }
}
// a wooden rabbit seen from the side
function rabbit(x, cx, cy, s, color) {
  x.fillStyle = color; x.strokeStyle = "rgba(0,0,0,.45)"; x.lineWidth = 1.5;
  x.beginPath(); x.ellipse(cx, cy, s * .5, s * .36, 0, 0, Math.PI * 2); x.fill(); x.stroke();
  x.beginPath(); x.arc(cx + s * .4, cy - s * .32, s * .24, 0, Math.PI * 2); x.fill(); x.stroke();
  x.beginPath(); x.ellipse(cx + s * .32, cy - s * .78, s * .08, s * .26, -.2, 0, Math.PI * 2); x.fill(); x.stroke();
  x.beginPath(); x.ellipse(cx + s * .5, cy - s * .76, s * .08, s * .26, .2, 0, Math.PI * 2); x.fill(); x.stroke();
}
const bubble = (x, s, cx, cy, color = INK) => { x.font = UIB(17); const w = x.measureText(s).width + 26; x.fillStyle = "#fff"; roundRect(x, cx - w / 2, cy - 17, w, 34, 17); x.fill(); x.strokeStyle = color; x.lineWidth = 2; x.stroke(); x.fillStyle = color; x.textAlign = "center"; x.fillText(s, cx, cy + 6); };
const label = (x, s, cx, cy, color = INK, size = 15) => text(x, s, cx, cy, { font: UIB(size), color });
// a row of cards numbered from the left
function row(x, n, Y, w, h, keys, o = {}) {
  const gap = 14, X0 = (W - (n * w + (n - 1) * gap)) / 2;
  for (let i = 0; i < n; i++) { const X = X0 + i * (w + gap); card(x, X, Y, w, h, { k: keys[i], stroke: o.mark === i ? GOLD : undefined, lw: o.mark === i ? 5 : undefined });
    x.fillStyle = "#fff"; x.beginPath(); x.arc(X + w / 2, Y + h + 18, 14, 0, Math.PI * 2); x.fill(); x.strokeStyle = INK; x.lineWidth = 2; x.stroke(); label(x, String(i + 1), X + w / 2, Y + h + 24, INK, 15); }
  return i => X0 + i * (w + gap) + w / 2;
}

const H = (key, h, draw) => () => save(key, sheet(W, h, BG, draw), 80);
const jobs = {
  async cover() {
    const img = await loadImage(fs.readFileSync(src("dl-dixit/mg-Dixit.webp")));
    // the photo is 1000 × 1000: the box front at a slight angle takes about x 0–880, y 10–990
    const c = createCanvas(512, 512), x = c.getContext("2d");
    const sx = 30, sy = 40, s = 830;
    x.drawImage(img, sx, sy, s, s, 0, 0, 512, 512);
    fs.writeFileSync(path.join(root, "app", "games", "covers", "dixit.webp"), c.toBuffer("image/webp", 84)); console.log("covers/dixit 512x512");
  },
  setup: H("setup", 420, x => {
    title(x, "Подготовка");
    // the score track: a strip of squares from 0, the rabbits on 0
    for (let i = 0; i < 6; i++) { x.fillStyle = i ? "#F3E2C2" : "#E8A33D"; roundRect(x, 40 + i * 60, 140, 56, 50, 6); x.fill(); x.strokeStyle = "#8C7656"; x.lineWidth = 1.5; x.stroke(); label(x, String(i), 68 + i * 60, 171, INK, 17); }
    ["red", "blue", "green", "yellow"].forEach((c, i) => rabbit(x, 56 + (i % 2) * 26, 128 - Math.floor(i / 2) * 30, 24, P[c]));
    note(x, "кролики на клетке 0 счётчика очков", 200, 214, { size: 14, color: INK });
    for (let i = 0; i < 6; i++) card(x, 450 + i * 34, 70, 70, 100, { k: i, rot: (i - 2.5) * .08 });
    note(x, "по 6 карт в руку, остальные — стопкой лицом вниз", 580, 196, { size: 14, color: INK, maxW: 260 });
    [1, 2, 3, 4, 5].forEach((n, i) => vtoken(x, 110 + i * 50, 270, 40, P.blue, n));
    note(x, "жетоны голосования: по числу игроков", 210, 318, { size: 14, color: INK, maxW: 300 });
    note(x, "Впятером у каждого жетоны 1–5, вчетвером — 1–4, вшестером — 1–6. Втроём — по 7 карт в руку; жетоны 1–5 — наш вывод.", 540, 268, { size: 14, color: INK, maxW: 300 });
    note(x, "Свои карты никому не показывайте.", W / 2, 384);
  }),
  tell: H("tell", 420, x => {
    title(x, "Рассказчик загадывает карту");
    for (let i = 0; i < 6; i++) card(x, 40 + i * 44, 110, 86, 124, { k: i, rot: (i - 2.5) * .09, stroke: i === 2 ? GOLD : undefined, lw: i === 2 ? 5 : undefined });
    bubble(x, "«Где счастье?»", 560, 120, "#8A3B5C");
    note(x, "Фраза — любая: слово, строчка из песни, название фильма, пословица или даже звук.", 570, 190, { size: 14, color: INK, maxW: 250 });
    note(x, "Карту рассказчик не показывает. Первым рассказчиком становится тот, кто первым придумал ассоциацию.", W / 2, 340, { size: 15, color: INK, maxW: 620 });
  }),
  give: H("give", 420, x => {
    title(x, "Остальные дают по карте рассказчику");
    card(x, 300, 130, 100, 140, { k: 2, stroke: GOLD, lw: 5 });
    note(x, "карта рассказчика", 350, 296, { size: 14, color: INK });
    [[70, 90], [70, 230], [580, 90], [580, 230]].forEach(([X, Y], i) => { card(x, X, Y, 70, 100, { back: true });
      arrow(x, X < 300 ? X + 80 : X - 10, Y + 50, X < 300 ? 285 : 415, 200, "#8C7656"); });
    note(x, "Каждый выбирает из своих 6 карт самую подходящую к фразе и отдаёт её лицом вниз. Рассказчик перемешивает все карты.", W / 2, 372, { size: 15, color: INK, maxW: 620 });
  }),
  table: H("table", 420, x => {
    title(x, "Карты выкладывают в ряд и нумеруют");
    row(x, 5, 90, 104, 150, [1, 6, 4, 2, 5], { mark: 3 });
    note(x, "Рассказчик выкладывает карты лицом вверх в случайном порядке. Самая левая — № 1, соседняя — № 2 и так далее.", W / 2, 330, { size: 15, color: INK, maxW: 620 });
    note(x, "Здесь карта рассказчика — № 4, но знает об этом только он.", W / 2, 388);
  }),
  vote: H("vote", 420, x => {
    title(x, "Тайное голосование");
    [[P.red, 1], [P.white, 1], [P.blue, 3], [P.pink, 4]].forEach(([c, n], i) => vtoken(x, 110 + i * 70, 120, 50, c, n, { back: true }));
    note(x, "жетоны рубашкой вверх", 215, 172, { size: 14, color: INK });
    arrow(x, 350, 120, 400, 120, INK);
    [[P.red, 1], [P.white, 1], [P.blue, 3], [P.pink, 4]].forEach(([c, n], i) => vtoken(x, 450 + i * 64, 120, 50, c, n));
    note(x, "все проголосовали — открыли", 545, 172, { size: 14, color: INK });
    note(x, "Каждый, кроме рассказчика, кладёт перед собой жетон с номером карты, которую считает картой рассказчика. За свою карту голосовать нельзя.", W / 2, 260, { size: 15, color: INK, maxW: 620 });
    note(x, "Открытые жетоны кладут на карты с этими номерами.", W / 2, 346);
  }),
  score: H("score", 460, x => {
    title(x, "Подсчёт очков");
    const box = (X, Y, w, h, head, lines, color) => { x.fillStyle = "#fff"; roundRect(x, X, Y, w, h, 12); x.fill(); x.strokeStyle = color; x.lineWidth = 3; x.stroke();
      label(x, head, X + w / 2, Y + 30, color, 16); lines.forEach((l, i) => note(x, l, X + w / 2, Y + 64 + i * 26, { size: 14, color: INK, maxW: w - 24 })); };
    box(30, 70, 320, 150, "Угадали все или не угадал никто", ["рассказчик: 0", "остальные: по 2"], BAD);
    box(370, 70, 320, 150, "Угадали некоторые", ["рассказчик: 3", "каждый угадавший: 3", "втроём, если угадал один, — по 4"], GOOD);
    x.fillStyle = "#fff"; roundRect(x, 30, 260, 660, 90, 12); x.fill(); x.strokeStyle = GOLD; x.lineWidth = 3; x.stroke();
    label(x, "И ещё +1 за каждый голос за вашу карту", W / 2, 292, "#8A6410", 16);
    note(x, "кроме рассказчика: голоса за его карту — это угадавшие", W / 2, 324, { size: 14, color: INK });
    note(x, "Кролики шагают по счётчику очков на столько клеток, сколько очков набрано.", W / 2, 400, { size: 15, color: INK, maxW: 620 });
  }),
  next: H("next", 420, x => {
    title(x, "Конец хода");
    for (let i = 0; i < 5; i++) card(x, 70 + i * 40, 100, 80, 115, { k: i + 1, rot: (i - 2) * .09 });
    card(x, 330, 90, 80, 115, { back: true }); arrow(x, 325, 150, 300, 150, INK);
    note(x, "все добирают до 6 карт", 220, 260, { size: 14, color: INK });
    const cx = 560, cy = 160, r = 80;
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; x.fillStyle = i === 0 ? GOLD : "#E9DCC6"; x.beginPath(); x.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 18, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#8C7656"; x.lineWidth = 2; x.stroke(); }
    // clockwise: from the storyteller (gold, top) to the next seat on the right of the picture — his left neighbour
    const e = -Math.PI / 2 + Math.PI * 2 / 5 - .12, rr = r * .55;
    x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy, rr, -Math.PI / 2 + .12, e); x.stroke();
    const ex = cx + Math.cos(e) * rr, ey = cy + Math.sin(e) * rr, tx = -Math.sin(e), ty = Math.cos(e);
    x.fillStyle = INK; x.beginPath(); x.moveTo(ex + tx * 10, ey + ty * 10); x.lineTo(ex - ty * 7, ey + tx * 7); x.lineTo(ex + ty * 7, ey - tx * 7); x.closePath(); x.fill();
    note(x, "рассказчик — сосед слева, по часовой стрелке", cx, 270, { size: 14, color: INK, maxW: 260 });
  }),
  end: H("end", 420, x => {
    title(x, "Конец игры: 30 очков");
    for (let i = 0; i < 8; i++) { const v = 25 + i, X = 50 + i * 80; x.fillStyle = v === 30 ? GOLD : "#F3E2C2"; roundRect(x, X, 120, 70, 60, 8); x.fill(); x.strokeStyle = "#8C7656"; x.lineWidth = 2; x.stroke(); label(x, String(v), X + 35, 158, INK, 20); }
    rabbit(x, 50 + 6 * 80 + 35, 100, 34, P.green); rabbit(x, 50 + 3 * 80 + 35, 100, 34, P.red); rabbit(x, 50 + 1 * 80 + 35, 100, 34, P.blue);
    note(x, "Игра кончается, когда кто-то набирает 30 очков или больше. Побеждает тот, у кого очков больше всех.", W / 2, 260, { size: 15, color: INK, maxW: 620 });
    note(x, "При равенстве все лидеры объявляются победителями.", W / 2, 330);
  }),
  three: H("three", 420, x => {
    title(x, "Игра втроём");
    for (let i = 0; i < 7; i++) card(x, 40 + i * 30, 90, 70, 100, { k: i, rot: (i - 3) * .07 });
    note(x, "по 7 карт в руку", 150, 220, { size: 14, color: INK });
    card(x, 360, 90, 60, 86, { back: true }); card(x, 380, 100, 60, 86, { back: true });
    note(x, "каждый, кроме рассказчика, даёт 2 карты", 400, 220, { size: 14, color: INK, maxW: 180 });
    for (let i = 0; i < 5; i++) card(x, 520 + (i % 3) * 52, 70 + Math.floor(i / 3) * 76, 46, 66, { k: i + 2 });
    note(x, "на столе 5 карт", 600, 236, { size: 14, color: INK });
    note(x, "Если карту рассказчика нашёл только один игрок, он и рассказчик получают по 4 очка, а не по 3.", W / 2, 320, { size: 15, color: INK, maxW: 620 });
  }),
};
const only = process.argv.slice(2);
for (const [name, job] of Object.entries(jobs)) if (!only.length || only.includes(name)) await job();
