// Our own diagrams for «Коварный волк и пропавшая нота» (scripts/assets/compose-kit.mjs): node scripts/assets/slywolf-compose.mjs
// Sheep tiles, wolf cards, the translator, the round counter, vegetables and the stage circle; numbers come from the data here.
import path from "node:path";
import { root, sheet, text, tag, roundRect, arrow, saver, UI, UIB, DISP, INK, MUTED, ACCENT } from "./compose-kit.mjs";

const save = saver(path.join(root, "app", "games", "slywolf-art"));
const W = 768, H = 512, BG = "#EEF2F8", GOOD = "#2E9E5B", BAD = "#D2453B", ORANGE = "#E98A2E", NIGHT = "#1F2E52";
const VEG = { pumpkin: "#E8862B", salad: "#7CC04A", eggplant: "#7A3F9A", pepper: "#D9342B", carrot: "#F08A24", cucumber: "#4E9A3A", tomato: "#E2402F", broccoli: "#3E8E3A", peas: "#8CC152" };

const veg = (x, X, Y, kind, r = 16, rotten = false) => {
  x.fillStyle = VEG[kind]; x.beginPath(); x.ellipse(X, Y, r, r * (kind === "cucumber" || kind === "carrot" || kind === "eggplant" ? 0.55 : 0.9), kind === "carrot" ? 0.5 : 0, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "rgba(0,0,0,.3)"; x.lineWidth = 1.5; x.stroke();
  if (rotten) { x.fillStyle = "#3B2A1E"; [[-.3, -.2], [.25, .1], [-.05, .35]].forEach(([a, b]) => { x.beginPath(); x.arc(X + a * r, Y + b * r, r * .18, 0, Math.PI * 2); x.fill(); }); }
};
// a sheep tile: the vegetables it likes on top, an instrument; back side — the notebook
function sheepTile(x, X, Y, o = {}) {
  const w = o.w || 120, h = o.h || 170;
  x.fillStyle = o.back ? "#F7F2E4" : "#BFD6EE"; roundRect(x, X, Y, w, h, 12); x.fill(); x.strokeStyle = o.ring || "#7B93B5"; x.lineWidth = o.ring ? 4 : 2.5; x.stroke();
  if (o.back) {
    x.fillStyle = "#fff"; roundRect(x, X + 14, Y + 50, w - 28, h - 70, 6); x.fill(); x.strokeStyle = "#B9AE9C"; x.lineWidth = 1.5; x.stroke();
    x.fillStyle = o.clothes || "#2F6FC0"; roundRect(x, X + w / 2 - 20, Y + 80, 40, 30, 6); x.fill(); x.fillRect(X + w / 2 - 28, Y + 108, 56, 6);
    x.fillStyle = "#fff"; x.beginPath(); x.arc(X + 30, Y + 30, 16, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#666"; x.lineWidth = 2; x.setLineDash([4, 3]); x.stroke(); x.setLineDash([]);
    return;
  }
  (o.likes || ["carrot", "tomato", "eggplant"]).forEach((k, i) => veg(x, X + 26 + i * 34, Y + 26, k, 13));
  x.fillStyle = "#fff"; x.beginPath(); x.arc(X + w / 2, Y + 105, 34, 0, Math.PI * 2); x.fill(); x.fillStyle = "#F0B35B"; x.beginPath(); x.ellipse(X + w / 2, Y + 96, 14, 18, 0, 0, Math.PI * 2); x.fill();
  if (o.label) text(x, o.label, X + w / 2, Y + h - 12, { font: UIB(13), color: INK });
}
// a wolf card: hat colour, jacket colour
function wolf(x, X, Y, hat, jacket, s = 1) {
  const w = 70 * s, h = 100 * s;
  x.fillStyle = "#F3E7D0"; roundRect(x, X, Y, w, h, 8 * s); x.fill(); x.strokeStyle = "#A08A68"; x.lineWidth = 2; x.stroke();
  x.fillStyle = "#8A8F9C"; x.beginPath(); x.ellipse(X + w / 2, Y + 42 * s, 15 * s, 13 * s, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = hat; x.fillRect(X + w / 2 - 12 * s, Y + 12 * s, 24 * s, 18 * s); x.fillRect(X + w / 2 - 18 * s, Y + 28 * s, 36 * s, 4 * s);
  x.fillStyle = jacket; roundRect(x, X + w / 2 - 18 * s, Y + 56 * s, 36 * s, 34 * s, 6 * s); x.fill();
}
const ok = (x, X, Y, r = 15) => { x.fillStyle = GOOD; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.moveTo(X - r * .45, Y); x.lineTo(X - r * .1, Y + r * .4); x.lineTo(X + r * .5, Y - r * .4); x.stroke(); };
const no = (x, X, Y, r = 15) => { x.fillStyle = BAD; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 4; x.lineCap = "round"; const k = r * .4; x.beginPath(); x.moveTo(X - k, Y - k); x.lineTo(X + k, Y + k); x.moveTo(X + k, Y - k); x.lineTo(X - k, Y + k); x.stroke(); };
const title = (x, s) => text(x, s, W / 2, 44, { font: DISP(24), color: INK });
// the translator: an orange box, the lid open or closed
function translator(x, X, Y, open, inside, side = "sheep") {
  x.fillStyle = ORANGE; roundRect(x, X, Y, 150, 200, 14); x.fill(); x.strokeStyle = "#B35F12"; x.lineWidth = 3; x.stroke();
  if (open) { x.fillStyle = "#FFF4E2"; roundRect(x, X + 14, Y + 14, 122, 172, 8); x.fill(); if (inside) inside(X + 14, Y + 14); return; }
  x.strokeStyle = "#B35F12"; x.lineWidth = 2; roundRect(x, X + 14, Y + 14, 122, 172, 8); x.stroke();
  if (side === "note") { note(x, X + 68, Y + 122, 1.6, "#B35F12"); return; }
  // the lid with a sheep: a round woolly head
  x.fillStyle = "#F7D7A8"; [[-18, -10], [0, -18], [18, -10], [-22, 8], [22, 8], [0, 12]].forEach(([a, b]) => { x.beginPath(); x.arc(X + 75 + a, Y + 100 + b, 16, 0, Math.PI * 2); x.fill(); });
  x.fillStyle = "#B35F12"; x.beginPath(); x.arc(X + 68, Y + 98, 3, 0, Math.PI * 2); x.arc(X + 82, Y + 98, 3, 0, Math.PI * 2); x.fill();
}
// a music note drawn (the font has no ♪)
const note = (x, X, Y, s, col) => { x.fillStyle = col; x.strokeStyle = col; x.lineWidth = 3 * s; x.beginPath(); x.ellipse(X, Y, 9 * s, 7 * s, -0.4, 0, Math.PI * 2); x.fill(); x.beginPath(); x.moveTo(X + 8 * s, Y - 2 * s); x.lineTo(X + 8 * s, Y - 34 * s); x.lineTo(X + 20 * s, Y - 26 * s); x.stroke(); };
// a star drawn (the font has no ★)
const star = (x, X, Y, r, col) => { x.fillStyle = col; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; x.lineTo(X + rr * Math.cos(a), Y + rr * Math.sin(a)); } x.closePath(); x.fill(); };
const bag = (x, X, Y, w = 150, h = 160) => { x.fillStyle = "#9AA3AF"; x.beginPath(); x.moveTo(X + w * .2, Y); x.lineTo(X + w * .8, Y); x.quadraticCurveTo(X + w, Y + h * .4, X + w * .92, Y + h); x.lineTo(X + w * .08, Y + h); x.quadraticCurveTo(X, Y + h * .4, X + w * .2, Y); x.closePath(); x.fill(); x.strokeStyle = "#6D7580"; x.lineWidth = 3; x.stroke(); };

save("code", sheet(W, H, BG, x => {
  title(x, "Кодовая карта в переводчике");
  for (let i = 0; i < 4; i++) { x.fillStyle = "#2D6DA8"; roundRect(x, 70 + i * 8, 100 + i * 6, 110, 160, 10); x.fill(); x.strokeStyle = "#1C4A78"; x.lineWidth = 2; x.stroke(); }
  text(x, "кодовые карты", 140, 300, { font: UIB(17) }); text(x, "рубашкой вверх", 140, 324, { font: UI(16), color: MUTED });
  arrow(x, 230, 200, 330, 200, ACCENT); text(x, "одна, не глядя", 280, 180, { font: UI(15), color: MUTED });
  translator(x, 360, 90, false);
  text(x, "закрыт, крышкой с овцой вверх", 435, 320, { font: UIB(15) });
  no(x, 640, 150, 26); text(x, "на лицо карты", 640, 210, { font: UIB(16) }); text(x, "не смотрим", 640, 234, { font: UIB(16) });
  text(x, "Остальные кодовые карты — в коробку.", W / 2, 420, { font: UI(19), color: INK });
  text(x, "Для первых игр — только простые карты.", W / 2, 460, { font: UI(18), color: MUTED });
}));

const LIKES = [["carrot", "tomato", "eggplant"], ["pumpkin", "carrot", "salad"], ["broccoli", "pumpkin", "peas"], ["carrot", "eggplant", "cucumber"]];
save("sheep", sheet(W, H, BG, x => {
  title(x, "16 овец — 4 стопки по 4");
  LIKES.forEach((l, i) => { for (let k = 3; k > 0; k--) { x.fillStyle = "#9FB7D6"; roundRect(x, 60 + i * 170 + k * 5, 96 + k * 5, 120, 170, 12); x.fill(); } sheepTile(x, 60 + i * 170, 96, { likes: l }); });
  text(x, "стороной с овощами вверх", W / 2, 330, { font: UIB(19) });
  text(x, "Опрашивать можно 4 верхние овцы. Вверху планшета — три любимых овоща.", W / 2, 380, { font: UI(18), color: MUTED, maxW: 700 });
}));

const HATS = ["#2F6FC0", "#D9342B", "#3E8E3A", "#E6B422"], JACKETS = ["#D9342B", "#E6B422", "#2F6FC0", "#3E8E3A"];
save("wolves", sheet(W, H, BG, x => {
  title(x, "16 карт волков");
  for (let i = 0; i < 16; i++) wolf(x, 90 + (i % 8) * 76, 90 + Math.floor(i / 8) * 120, HATS[i % 4], JACKETS[Math.floor(i / 4)], 0.95);
  text(x, "У каждого своя одежда: цилиндр, пиджак, брюки, бабочка.", W / 2, 370, { font: UIB(18), maxW: 700 });
  text(x, "Честная овца видела на концерте волков в какой-то одежде — у них алиби.", W / 2, 420, { font: UI(17), color: MUTED, maxW: 700 });
}));

const trackSide = (x, X, Y, n, stars) => {
  for (let i = 0; i <= n; i++) { const cx = X + i * (n === 14 ? 34 : 46), cy = Y + Math.sin(i * 0.7) * 14;
    x.fillStyle = i === 0 ? "#6C7A93" : "#F4F1E8"; x.beginPath(); x.arc(cx, cy, 15, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#8C97AA"; x.lineWidth = 2; x.stroke();
    if (i && n === 14) text(x, String(i), cx, cy + 5, { font: UIB(12), color: INK }); }
  for (let i = 0; i < stars; i++) star(x, X - 34 + i * 0, Y - 12 + i * 22, 9, "#D9342B");
};
save("track", sheet(W, H, BG, x => {
  title(x, "Счётчик раундов: две стороны");
  trackSide(x, 120, 150, 14, 1); text(x, "14 клеток — для первых партий", W / 2, 210, { font: UIB(18) });
  trackSide(x, 120, 300, 10, 2); text(x, "две звезды — когда освоитесь", W / 2, 360, { font: UIB(18) });
  text(x, "Волк стоит на старте — у концертного зала —", W / 2, 420, { font: UI(17), color: MUTED }); text(x, "и в начале каждого хода идёт на 1 клетку.", W / 2, 446, { font: UI(17), color: MUTED });
}));

save("bag", sheet(W, H, BG, x => {
  title(x, "Овощи в мешочке");
  bag(x, 60, 110);
  text(x, "36 жетонов:", 135, 304, { font: UIB(16) }); text(x, "27 спелых, 9 гнилых", 135, 326, { font: UIB(16) });
  const rows = [["pumpkin", "salad", "eggplant", "большие"], ["pepper", "carrot", "cucumber", "средние"], ["tomato", "broccoli", "peas", "маленькие"]];
  rows.forEach(([a, b, c, nm], i) => { const Y = 120 + i * 80; [a, b, c].forEach((k, j) => veg(x, 300 + j * 60, Y, k, i === 0 ? 24 : i === 1 ? 19 : 14)); text(x, nm, 520, Y + 6, { font: UIB(17), align: "left" }); });
  veg(x, 330, 400, "pumpkin", 24, true); text(x, "гнилой — с тёмными пятнами;", 380, 396, { font: UI(17), align: "left" }); text(x, "по одному каждого вида", 380, 420, { font: UI(17), align: "left" });
}));

save("feel", sheet(W, H, BG, x => {
  title(x, "Вызов овцы");
  sheepTile(x, 70, 90, { likes: LIKES[0], ring: ACCENT });
  text(x, "любимые овощи", 130, 290, { font: UI(15), color: MUTED });
  bag(x, 300, 150, 150, 160); arrow(x, 250, 140, 330, 180, ACCENT);
  text(x, "на ощупь, не глядя", 375, 340, { font: UIB(17) });
  veg(x, 560, 200, "carrot", 26); ok(x, 600, 160);
  text(x, "спелая морковь —", 590, 260, { font: UIB(16) }); text(x, "овцу можно опросить", 590, 284, { font: UI(16) });
  text(x, "Скажите всем, какую из 4 видимых овец опрашиваете, и достаньте один её любимый овощ.", W / 2, 430, { font: UI(17), color: INK, maxW: 700 });
}));

save("chain", sheet(W, H, BG, x => {
  title(x, "Ещё овцы за тот же ход");
  sheepTile(x, 40, 90, { likes: LIKES[0], w: 110, h: 150 }); veg(x, 95, 270, "carrot", 18); text(x, "1", 95, 310, { font: DISP(22) });
  sheepTile(x, 230, 90, { likes: ["pumpkin", "carrot", "eggplant"], w: 110, h: 150 }); veg(x, 285, 270, "eggplant", 18); text(x, "2", 285, 310, { font: DISP(22) });
  text(x, "любит морковь", 285, 340, { font: UI(14), color: MUTED });
  sheepTile(x, 420, 90, { likes: ["carrot", "eggplant", "pumpkin"], w: 110, h: 150 }); veg(x, 475, 270, "pumpkin", 20, true); no(x, 505, 250, 13); text(x, "3", 475, 310, { font: DISP(22) });
  text(x, "любит оба", 475, 340, { font: UI(14), color: MUTED });
  text(x, "гнилая тыква —", 640, 200, { font: UIB(17) }); text(x, "ход окончен,", 640, 226, { font: UIB(17) }); text(x, "опроса нет", 640, 252, { font: UIB(17) });
  text(x, "Вторая овца любит уже вытащенный овощ, третья — оба. Спелые овощи — обратно в мешочек.", W / 2, 420, { font: UI(17), maxW: 700 });
}));

save("translator", sheet(W, H, BG, x => {
  title(x, "Опрос через бубл-переводчик");
  sheepTile(x, 50, 110, { back: true, clothes: "#D9342B" }); x.fillStyle = "#F2C230"; x.beginPath(); x.moveTo(110, 116); x.lineTo(130, 116); x.lineTo(120, 128); x.closePath(); x.fill();
  arrow(x, 190, 190, 250, 190, ACCENT); text(x, "блокнотом (стрелкой) вверх", 120, 310, { font: UI(14), color: MUTED });
  translator(x, 270, 100, false); text(x, "1. вставить, крышка закрыта", 345, 330, { font: UIB(14) });
  arrow(x, 440, 190, 490, 190, ACCENT);
  translator(x, 510, 100, true, (X, Y) => { x.fillStyle = "#BFD6EE"; roundRect(x, X + 10, Y + 10, 102, 150, 8); x.fill(); text(x, "аккордеон", X + 61, Y + 70, { font: UIB(14), color: INK }); text(x, "стоял перед", X + 61, Y + 92, { font: UI(12), color: MUTED }); text(x, "этой овцой", X + 61, Y + 108, { font: UI(12), color: MUTED }); });
  text(x, "2. открыть крышку", 585, 330, { font: UIB(14) });
  text(x, "3. Закройте крышку и только потом выньте планшет — иначе увидите кодовую карту.", W / 2, 420, { font: UIB(16), maxW: 700 });
}));

save("notebook", sheet(W, H, BG, x => {
  title(x, "Блокнот овцы");
  sheepTile(x, 90, 100, { back: true, clothes: "#2F6FC0", w: 150, h: 210 });
  x.fillStyle = "#FBE7C6"; x.beginPath(); x.arc(120, 130, 14, 0, Math.PI * 2); x.fill(); note(x, 117, 138, 0.45, INK);
  text(x, "жетон инструмента", 165, 350, { font: UI(15), color: MUTED });
  arrow(x, 270, 200, 360, 200, ACCENT);
  [0, 1, 2, 3].forEach(i => wolf(x, 380 + i * 82, 140, "#2F6FC0", JACKETS[i], 1));
  text(x, "Все волки в синих цилиндрах", 530, 290, { font: UIB(16) }); text(x, "были на концерте.", 530, 314, { font: UIB(16) });
  text(x, "Если овца честная, их можно отложить.", 530, 350, { font: UI(16), color: MUTED });
}));

save("circle", sheet(W, H, BG, x => {
  title(x, "Сцена: 12 овец по кругу, 4 — нет");
  const cx = 260, cy = 280, R = 160, liar = [2, 7, 11, 14];
  x.fillStyle = "#F2C24B"; x.beginPath(); x.arc(cx, cy, 110, 0, Math.PI * 2); x.fill();
  const honest = [...Array(16).keys()].filter(i => !liar.includes(i)), pos = i => { const a = -Math.PI / 2 + i * 2 * Math.PI / honest.length; return [cx + R * Math.cos(a), cy + R * 0.82 * Math.sin(a)]; };
  honest.forEach((_, k) => { const [px, py] = pos(k), [qx, qy] = pos((k + 1) % honest.length), dx = qx - px, dy = qy - py, L = Math.hypot(dx, dy); arrow(x, px + dx / L * 18, py + dy / L * 18, qx - dx / L * 18, qy - dy / L * 18, "#5DAF7A"); });
  honest.forEach((_, k) => { const [px, py] = pos(k); x.fillStyle = GOOD; x.beginPath(); x.arc(px, py, 14, 0, Math.PI * 2); x.fill(); });
  liar.forEach((_, i) => { const X = 40 + (i % 2) * 440, Y = 110 + Math.floor(i / 2) * 340; x.fillStyle = BAD; x.beginPath(); x.arc(X, Y, 14, 0, Math.PI * 2); x.fill(); });
  text(x, `${honest.length} честных — по кругу`, 610, 220, { font: UIB(18), color: GOOD });
  text(x, "каждая указывает на ту,", 610, 246, { font: UI(16), color: MUTED }); text(x, "что стояла впереди", 610, 268, { font: UI(16), color: MUTED });
  text(x, `${liar.length} сообщницы`, 610, 320, { font: UIB(18), color: BAD });
  text(x, "на них не указывает никто;", 610, 346, { font: UI(16), color: MUTED }); text(x, "о волках они лгут", 610, 368, { font: UI(16), color: MUTED });
}));

save("end", sheet(W, H, BG, x => {
  title(x, "Конец игры");
  wolf(x, 90, 110, "#D9342B", "#E6B422", 1.6); text(x, "остался один", 146, 300, { font: UIB(17) });
  arrow(x, 230, 200, 300, 200, ACCENT);
  translator(x, 320, 100, true, (X, Y) => { x.fillStyle = "#2D6DA8"; roundRect(x, X + 10, Y + 10, 102, 150, 8); x.fill(); x.fillStyle = "#fff"; roundRect(x, X + 62, Y + 112, 44, 42, 6); x.fill(); wolf(x, X + 66, Y + 115, "#D9342B", "#E6B422", 0.36); });
  text(x, "ответ в правом нижнем углу", 395, 330, { font: UIB(14) });
  ok(x, 640, 150); text(x, "верно —", 640, 192, { font: UIB(16) }); text(x, "победа всей команды", 640, 214, { font: UIB(16) });
  no(x, 640, 262); text(x, "нет — вор сбежал", 640, 302, { font: UIB(16) });
  text(x, "Волк на последней клетке, а подозреваемых несколько, — одна последняя догадка.", W / 2, 430, { font: UI(17), maxW: 700 });
}));
