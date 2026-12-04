// Our own diagrams for «Дюжина короля» (King of 12, Corax Games 2020; Russian edition Эврикус 2022) and the square cover.
// The cover is cut from the box photo on evrikus.ru (sources/dl-kingof12/ev-g86045608924p.jpg): the front with the crown,
// the crystal and the title. Every rule drawn comes from the Russian rulebook (sources/dl-kingof12/ru-pages): the set of
// 7 cards (p. 1), the cancelled cards, the effects and the die value (p. 2), comparing values and the tokens (p. 3), the
// end of a round and the cards under the die (pp. 3–4), the d12 faces (p. 6).
// Run: node scripts/assets/kingof12-compose.mjs [name…]
import fs from "node:fs";
import path from "node:path";
import { root, src, createCanvas, loadImage, sheet, text, roundRect, arrow, saver, UI, UIB, DISP, INK, MUTED } from "./compose-kit.mjs";

const save = saver(path.join(root, "app", "games", "kingof12-art"));
const W = 720, BG = "#EEF1F7", BLUE = "#3BA7E0", GREY = "#9AA3AD", BAD = "#C8342C", GOOD = "#2E9E5B", GOLD = "#D9A93A";
const P = ["#3E63DD", "#E5484D", "#30A46C", "#F76B15"];      // the players' colours on the card backs
const title = (x, s, y = 38) => text(x, s, W / 2, y, { font: DISP(21), color: INK });
const note = (x, s, X, Y, o = {}) => text(x, s, X, Y, Object.assign({ font: UI(o.size || 15), color: MUTED, maxW: o.maxW || 640, lh: (o.size || 15) * 1.3 }, o));

// the crystal of power on a card (p. 2): blue — the card turns or moves your die, grey — every player's
function gem(x, cx, cy, r, color = BLUE) {
  const pts = [[0, -1], [.95, -.31], [.59, .81], [-.59, .81], [-.95, -.31]];
  x.fillStyle = color; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo : x.moveTo).call(x, cx + a * r, cy + b * r)); x.closePath(); x.fill();
  x.fillStyle = "rgba(255,255,255,.45)"; x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx + .95 * r, cy - .31 * r); x.lineTo(cx, cy); x.closePath(); x.fill();
  x.strokeStyle = "rgba(0,0,0,.18)"; x.lineWidth = Math.max(1, r * .08); x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo : x.moveTo).call(x, cx + a * r, cy + b * r)); x.closePath(); x.stroke();
}
// a d12 seen from above: a pentagon with the top face's number
function die(x, cx, cy, r, v, o = {}) {
  const pts = [...Array(5)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  x.fillStyle = "rgba(0,0,0,.15)"; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo : x.moveTo).call(x, a + 3, b + 5)); x.closePath(); x.fill();
  x.fillStyle = o.fill || "#5EC2F0"; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo : x.moveTo).call(x, a, b)); x.closePath(); x.fill();
  x.strokeStyle = "#1F6E9C"; x.lineWidth = 3; x.stroke();
  const inner = pts.map(([a, b]) => [cx + (a - cx) * .55, cy + (b - cy) * .55]);
  x.fillStyle = "#fff"; x.beginPath(); inner.forEach(([a, b], i) => (i ? x.lineTo : x.moveTo).call(x, a, b)); x.closePath(); x.fill(); x.stroke();
  for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(...inner[i]); x.lineTo(...pts[i]); x.stroke(); }
  if (v !== undefined) { x.fillStyle = INK; x.font = UIB(Math.round(r * .55)); x.textAlign = "center"; x.fillText(String(v), cx, cy + r * .2); }
  if (o.covered) { x.fillStyle = "rgba(240,200,170,.92)"; roundRect(x, cx - r * 1.05, cy - r * .55, r * 2.1, r * 1.1, r * .5); x.fill(); x.strokeStyle = "#B97D5B"; x.lineWidth = 2; x.stroke();
    x.fillStyle = "#B97D5B"; x.font = UIB(Math.round(r * .32)); x.fillText("закрыт", cx, cy + r * .12); }
}
// a character card: a frame, a figure, a name, an optional crystal on the top edge
function card(x, X, Y, w, h, name, o = {}) {
  x.save(); if (o.rot) { x.translate(X + w / 2, Y + h / 2); x.rotate(o.rot); X = -w / 2; Y = -h / 2; }
  x.fillStyle = "rgba(0,0,0,.14)"; roundRect(x, X + 3, Y + 4, w, h, 8); x.fill();
  x.fillStyle = o.back ? "#F7F9FC" : "#FFFFFF"; roundRect(x, X, Y, w, h, 8); x.fill(); x.strokeStyle = o.stroke || "#7B6A55"; x.lineWidth = o.lw || 2; x.stroke();
  if (o.back) { gem(x, X + w / 2, Y + h * .52, w * .26); x.fillStyle = GOLD; x.beginPath(); x.moveTo(X + w * .25, Y + h * .34); x.lineTo(X + w * .35, Y + h * .22); x.lineTo(X + w * .5, Y + h * .32); x.lineTo(X + w * .65, Y + h * .22); x.lineTo(X + w * .75, Y + h * .34); x.closePath(); x.fill(); }
  else {
    x.strokeStyle = "#B9A98F"; x.lineWidth = 1.5; roundRect(x, X + 6, Y + 6, w - 12, h - 12, 5); x.stroke();
    x.fillStyle = o.tint || "#C9B79C"; x.beginPath(); x.arc(X + w / 2, Y + h * .33, w * .16, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.moveTo(X + w * .26, Y + h * .66); x.quadraticCurveTo(X + w / 2, Y + h * .4, X + w * .74, Y + h * .66); x.closePath(); x.fill();
    if (name) { x.fillStyle = INK; x.font = UIB(Math.max(11, Math.round(w * .13))); x.textAlign = "center"; x.fillText(name, X + w / 2, Y + h * .82); }
    if (o.gem) { x.fillStyle = "#fff"; roundRect(x, X + w / 2 - 14, Y - 10, 28, 20, 6); x.fill(); x.strokeStyle = "#7B6A55"; x.lineWidth = 1.5; x.stroke(); gem(x, X + w / 2, Y, 7, o.gem); }
  }
  if (o.cancel) { x.strokeStyle = BAD; x.lineWidth = 5; x.beginPath(); x.moveTo(X + 8, Y + 8); x.lineTo(X + w - 8, Y + h - 8); x.moveTo(X + w - 8, Y + 8); x.lineTo(X + 8, Y + h - 8); x.stroke(); }
  x.restore();
}
// a point token: a hexagon with 1 or 2
function token(x, cx, cy, r, v, o = {}) {
  x.fillStyle = "rgba(0,0,0,.15)"; x.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; x.lineTo(cx + Math.cos(a) * r + 2, cy + Math.sin(a) * r + 3); } x.closePath(); x.fill();
  x.fillStyle = "#FBF6E7"; x.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fill();
  x.strokeStyle = GOLD; x.lineWidth = 3; x.stroke();
  x.fillStyle = "#B07A12"; x.font = UIB(Math.round(r * 1.05)); x.textAlign = "center"; x.fillText(String(v), cx, cy + r * .38);
  if (o.cancel) { x.strokeStyle = BAD; x.lineWidth = 4; x.beginPath(); x.moveTo(cx - r, cy - r); x.lineTo(cx + r, cy + r); x.moveTo(cx + r, cy - r); x.lineTo(cx - r, cy + r); x.stroke(); }
}
const bubble = (x, s, cx, cy, color = INK) => { x.font = UIB(16); const w = x.measureText(s).width + 20; x.fillStyle = "#fff"; roundRect(x, cx - w / 2, cy - 15, w, 30, 15); x.fill(); x.strokeStyle = color; x.lineWidth = 2; x.stroke(); x.fillStyle = color; x.textAlign = "center"; x.fillText(s, cx, cy + 6); };

const H = (key, h, draw) => () => save(key, sheet(W, h, BG, draw), 80);
const jobs = {
  async cover() {
    const img = await loadImage(fs.readFileSync(src("dl-kingof12/ev-g86045608924p.jpg")));
    // the photo is 1200 × 1200, the box at an angle; its front (crown, crystal, title) is about x 395–885, y 220–1005
    const c = createCanvas(512, 512), x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#F3F2F8"); g.addColorStop(1, "#E6E8F2"); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    const sx = 395, sy = 222, sw = 490, sh = 785, k = 500 / sh, w = sw * k;
    x.drawImage(img, sx, sy, sw, sh, (512 - w) / 2, 6, w, 500);
    fs.writeFileSync(path.join(root, "app", "games", "covers", "kingof12.webp"), c.toBuffer("image/webp", 84)); console.log("covers/kingof12 512x512");
  },
  set: H("set", 420, x => {
    title(x, "Набор из 7 карт: Рыцарь и ещё 6");
    const w = 82, h = 120, Y = 90;
    card(x, 30, Y, w, h, "Рыцарь", { stroke: GOLD, lw: 4, tint: "#A88E6A" });
    note(x, "всегда в игре", 30 + w / 2, Y + h + 24, { size: 13, color: INK });
    const gems = [BLUE, null, null, BLUE, null, null];
    for (let i = 0; i < 6; i++) card(x, 150 + i * 92, Y, w, h, "", { gem: gems[i], tint: ["#9DB5C9", "#C9A68E", "#A9C49A", "#B9A0C9", "#D2B48C", "#C9B79C"][i] });
    note(x, "6 случайных из остальных 11; хотя бы 2 — с голубым кристаллом", 150 + 3 * 92 - 5, Y + h + 24, { size: 13, color: INK, maxW: 520 });
    note(x, "Остальные игроки собирают из своих карт точно такой же набор. Лишние карты уходят в коробку.", W / 2, 320, { size: 15, color: INK, maxW: 600 });
    note(x, "Можно и просто договориться, какие 6 карт взять.", W / 2, 382);
  }),
  cancel: H("cancel", 420, x => {
    title(x, "Одинаковые карты отменяются");
    const w = 110, h = 160, Y = 80;
    card(x, 90, Y, w, h, "Алхимик", { cancel: true, tint: "#C9A68E" });
    card(x, 300, Y, w, h, "Алхимик", { cancel: true, tint: "#C9A68E" });
    card(x, 510, Y, w, h, "Оборотень", { gem: BLUE, tint: "#9DB5C9" });
    note(x, "сброс без эффекта", 145, Y + h + 26, { size: 14, color: BAD }); note(x, "сброс без эффекта", 355, Y + h + 26, { size: 14, color: BAD });
    note(x, "эффект работает", 565, Y + h + 26, { size: 14, color: GOOD });
    note(x, "Карты открывают одновременно. Отменённые карты кладут лицом вниз в свою стопку сброса. Кубики при этом не меняются.", W / 2, 350, { size: 15, color: INK, maxW: 620 });
  }),
  value: H("value", 420, x => {
    title(x, "Грань кубика и значение");
    card(x, 60, 80, 100, 145, "Оборотень", { gem: BLUE, tint: "#9DB5C9" });
    die(x, 250, 120, 40, 3); arrow(x, 300, 120, 360, 120, INK); die(x, 410, 120, 40, 10);
    note(x, "карта с кристаллом поворачивает кубик: 3 на 10", 330, 190, { size: 14, color: INK, maxW: 300 });
    card(x, 60, 250, 100, 145, "Алхимик", { tint: "#C9A68E" });
    die(x, 250, 300, 40, 10); bubble(x, "значение 20", 400, 300, BLUE);
    note(x, "без кристалла грань не меняют: запомните новое значение", 330, 370, { size: 14, color: INK, maxW: 300 });
    note(x, "Значение — до конца розыгрыша; оно может быть меньше 1 или больше 12.", 600, 250, { size: 13, maxW: 200 });
  }),
  die: H("die", 420, x => {
    title(x, "Двенадцатигранник");
    const cx = 200, cy = 220, r = 120;
    const out = [...Array(5)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    const inn = out.map(([a, b]) => [cx + (a - cx) * .5, cy + (b - cy) * .5]);
    x.fillStyle = "#8FD3F4"; x.beginPath(); out.forEach(([a, b], i) => (i ? x.lineTo : x.moveTo).call(x, a, b)); x.closePath(); x.fill(); x.strokeStyle = "#1F6E9C"; x.lineWidth = 3; x.stroke();
    x.fillStyle = "#fff"; x.beginPath(); inn.forEach(([a, b], i) => (i ? x.lineTo : x.moveTo).call(x, a, b)); x.closePath(); x.fill(); x.stroke();
    for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(...inn[i]); x.lineTo(...out[i]); x.stroke(); }
    x.fillStyle = INK; x.font = UIB(44); x.textAlign = "center"; x.fillText("12", cx, cy + 16);
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + Math.PI / 5 + i * Math.PI * 2 / 5; x.fillStyle = BLUE; x.beginPath(); x.arc(cx + Math.cos(a) * r * .68, cy + Math.sin(a) * r * .68, 8, 0, Math.PI * 2); x.fill(); }
    note(x, "5 соседних граней (точки): на одну из них поворачивает Чародей", 520, 120, { size: 15, color: INK, maxW: 300 });
    note(x, "Противоположные грани в сумме дают 13: Оборотень и Смутьяны поворачивают 9 на 4, 3 на 10, 12 на 1", 520, 240, { size: 15, color: INK, maxW: 300 });
  }),
  compare: H("compare", 420, x => {
    title(x, "Сравнение: одинаковые значения отменяются");
    const xs = [130, 360, 590], vals = [10, 7, 10], names = ["Лея", "Мия", "Том"];
    xs.forEach((X, i) => { die(x, X, 160, 52, vals[i], { covered: vals[i] === 10 }); note(x, names[i], X, 250, { size: 16, color: INK }); });
    token(x, 360, 300, 26, 2); note(x, "наибольшее из оставшихся — жетон 2", 360, 352, { size: 14, color: INK });
    note(x, "Второго места нет: остальные кубики закрыты. Следующее по величине значение получило бы жетон 1.", W / 2, 394, { size: 14, maxW: 640 });
  }),
  roundend: H("roundend", 420, x => {
    title(x, "Конец раунда");
    for (let i = 0; i < 1; i++) card(x, 90, 90, 70, 100, "", { tint: "#B9A0C9" });
    note(x, "в руке осталась 1 карта", 125, 220, { size: 15, color: INK, maxW: 200 });
    text(x, "или", W / 2, 150, { font: UIB(20), color: MUTED });
    [[470, 120, 2], [520, 120, 2], [570, 120, 2], [495, 165, 1], [545, 165, 1]].forEach(([X, Y, v]) => token(x, X, Y, 24, v));
    note(x, "у игрока 8 очков или больше", 520, 220, { size: 15, color: INK, maxW: 220 });
    note(x, "Раунд кончается после розыгрыша, если выполнено одно из условий. Это не больше 6 розыгрышей, а после первой победы в раунде — не больше 5.", W / 2, 320, { size: 15, color: INK, maxW: 620 });
  }),
  points: H("points", 420, x => {
    title(x, "Победа в раунде: одинаковые суммы отменяются");
    const rows = [["Лея", [2, 1], false], ["Мия", [2, 2, 2], true], ["Том", [2, 2, 1, 1], true]];
    rows.forEach(([n, vs, c], i) => { const Y = 100 + i * 70; text(x, n, 90, Y + 6, { font: UIB(17), color: INK });
      vs.forEach((v, k) => token(x, 160 + k * 52, Y, 22, v, { cancel: c })); text(x, "= " + vs.reduce((a, b) => a + b, 0), 160 + vs.length * 52 + 10, Y + 6, { font: UIB(17), color: c ? BAD : GOOD, align: "left" }); });
    card(x, 520, 80, 80, 115, "", { back: true }); die(x, 560, 190, 34, 7);
    note(x, "Лея победила: карта из руки — лицом вниз под кубик", 560, 250, { size: 14, color: INK, maxW: 240 });
    note(x, "Вернуть её в руку уже нельзя. Если отменились все суммы, победителя нет: сразу начинается новый раунд.", W / 2, 360, { size: 14, maxW: 640 });
  }),
  win: H("win", 420, x => {
    title(x, "Две карты под кубиком — победа");
    card(x, 270, 110, 100, 140, "", { back: true, rot: -.12 }); card(x, 330, 110, 100, 140, "", { back: true, rot: .12 });
    die(x, 350, 190, 46, 12);
    x.fillStyle = GOLD; x.beginPath(); x.moveTo(305, 92); x.lineTo(320, 58); x.lineTo(336, 82); x.lineTo(350, 50); x.lineTo(364, 82); x.lineTo(380, 58); x.lineTo(395, 92); x.closePath(); x.fill();
    note(x, "Кто первым выиграл 2 раунда, занимает трон Двенадцати королевств.", W / 2, 320, { size: 15, color: INK, maxW: 600 });
    note(x, "После каждого раунда жетоны возвращают в запас, а кубики перебрасывают.", W / 2, 376);
  }),
  // inline icons, 96 × 96 on transparent
  "ic-crystal": () => { const c = createCanvas(96, 96); gem(c.getContext("2d"), 48, 52, 42, BLUE); save("ic-crystal", c, 90); },
  "ic-grey": () => { const c = createCanvas(96, 96); gem(c.getContext("2d"), 48, 52, 42, GREY); save("ic-grey", c, 90); },
  "ic-token": () => { const c = createCanvas(96, 96); token(c.getContext("2d"), 48, 48, 40, 2); save("ic-token", c, 90); },
};
const only = process.argv.slice(2);
for (const [name, job] of Object.entries(jobs)) if (!only.length || only.includes(name)) await job();
