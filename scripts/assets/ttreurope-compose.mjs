// Our own diagrams for «Ticket to Ride: Европа» (scripts/assets/compose-kit.mjs): node scripts/assets/ttreurope-compose.mjs
// Cards, routes of segments, wagons, cities and stations; every number drawn is computed here.
import path from "node:path";
import { root, sheet, text, tag, roundRect, arrow, saver, UI, UIB, DISP, INK, MUTED, ACCENT } from "./compose-kit.mjs";

const save = saver(path.join(root, "app", "games", "ttreurope-art"));
const W = 768, H = 512, BG = "#F6EFE2", GOOD = "#2E9E5B", BAD = "#D2453B";
const C = { purple: "#9B6BC0", white: "#F4F4F0", blue: "#3D82C9", yellow: "#F0C93A", orange: "#EE8A33", black: "#3A3A3A", red: "#D9453B", green: "#4BAA52", gray: "#B9B3A8" };
const PL = { blue: "#2F6FC0", red: "#C9302C", green: "#2E8B3E", yellow: "#E0B400", black: "#2B2B2B" };
const POINTS = { 1: 1, 2: 2, 3: 4, 4: 7, 6: 15, 8: 21 };

// a train card of a colour, or a locomotive (rainbow stripes)
function card(x, X, Y, col, s = 1) {
  const w = 54 * s, h = 80 * s;
  x.fillStyle = "#FFFDF7"; roundRect(x, X, Y, w, h, 7 * s); x.fill(); x.strokeStyle = "#B7A88E"; x.lineWidth = 2; x.stroke();
  if (col === "loco") { ["#D9453B", "#EE8A33", "#F0C93A", "#4BAA52", "#3D82C9", "#9B6BC0"].forEach((c, i) => { x.fillStyle = c; x.fillRect(X + 6 * s, Y + 8 * s + i * 10.5 * s, w - 12 * s, 10.5 * s); });
    x.fillStyle = "#222"; roundRect(x, X + 12 * s, Y + 30 * s, w - 24 * s, 16 * s, 4); x.fill(); }
  else { x.fillStyle = C[col]; roundRect(x, X + 6 * s, Y + 8 * s, w - 12 * s, h - 16 * s, 5 * s); x.fill(); if (col === "white") { x.strokeStyle = "#AAA"; x.stroke(); } }
}
// a city
const city = (x, X, Y, name) => { x.fillStyle = "#E58B2F"; x.beginPath(); x.arc(X, Y, 11, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#7A4A12"; x.lineWidth = 3; x.stroke(); if (name) text(x, name, X, Y - 20, { font: UIB(16), color: INK }); };
// a route of n segments from A to B, of a colour; wagons on it (player colour) or marks: tunnel (zigzag), loco (ferry)
function route(x, A, B, n, col, o = {}) {
  const dx = (B[0] - A[0]) / n, dy = (B[1] - A[1]) / n, ang = Math.atan2(dy, dx), L = Math.hypot(dx, dy) - 6;
  for (let i = 0; i < n; i++) {
    const cx = A[0] + dx * (i + 0.5), cy = A[1] + dy * (i + 0.5);
    x.save(); x.translate(cx, cy); x.rotate(ang);
    x.fillStyle = C[col]; roundRect(x, -L / 2, -11, L, 22, 4); x.fill(); x.strokeStyle = o.tunnel ? "#111" : "#6E6252"; x.lineWidth = o.tunnel ? 3 : 1.5;
    if (o.tunnel) { x.setLineDash([4, 3]); } x.stroke(); x.setLineDash([]);
    if (o.loco && o.loco.includes(i)) { x.fillStyle = "#222"; roundRect(x, -10, -6, 20, 12, 2); x.fill(); }
    if (o.wagons) { x.fillStyle = PL[o.wagons]; roundRect(x, -L / 2 + 4, -8, L - 8, 16, 3); x.fill(); }
    x.restore();
  }
}
const station = (x, X, Y, col = "blue", s = 1) => { x.fillStyle = PL[col]; x.beginPath(); x.moveTo(X - 10 * s, Y + 14 * s); x.lineTo(X - 10 * s, Y - 4 * s); x.lineTo(X, Y - 16 * s); x.lineTo(X + 10 * s, Y - 4 * s); x.lineTo(X + 10 * s, Y + 14 * s); x.closePath(); x.fill(); };
const ticket = (x, X, Y, a, b, pts, long) => { x.fillStyle = long ? "#BFD7EE" : "#E8D2B0"; roundRect(x, X, Y, 150, 92, 8); x.fill(); x.strokeStyle = long ? "#4C7CB0" : "#9C7A48"; x.lineWidth = 2; x.stroke();
  text(x, `${a} — ${b}`, X + 70, Y + 76, { font: UIB(12), color: INK }); x.fillStyle = "#fff"; x.beginPath(); x.arc(X + 128, Y + 26, 16, 0, Math.PI * 2); x.fill(); text(x, String(pts), X + 128, Y + 32, { font: UIB(16), color: INK }); };
const title = (x, s) => text(x, s, W / 2, 44, { font: DISP(24), color: INK });
const ok = (x, X, Y, r = 15) => { x.fillStyle = GOOD; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.moveTo(X - r * .45, Y); x.lineTo(X - r * .1, Y + r * .4); x.lineTo(X + r * .5, Y - r * .4); x.stroke(); };
const no = (x, X, Y, r = 15) => { x.fillStyle = BAD; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 4; x.lineCap = "round"; const k = r * .4; x.beginPath(); x.moveTo(X - k, Y - k); x.lineTo(X + k, Y + k); x.moveTo(X + k, Y - k); x.lineTo(X - k, Y + k); x.stroke(); };

save("setup", sheet(W, H, BG, x => {
  title(x, "Подготовка");
  x.fillStyle = "#E9DCC0"; roundRect(x, 214, 80, 340, 250, 14); x.fill(); x.strokeStyle = "#9C8A6A"; x.lineWidth = 3; x.stroke();
  text(x, "поле — карта Европы", 384, 214, { font: UIB(18), color: MUTED });
  for (let i = 0; i < 12; i++) { x.fillStyle = i ? "#F3EBDB" : "#C9302C"; x.beginPath(); x.arc(230 + i * 28, 96, 8, 0, Math.PI * 2); x.fill(); }
  text(x, "трек подсчёта: маркеры на старте", 384, 130, { font: UI(15), color: MUTED });
  for (let i = 0; i < 5; i++) card(x, 214 + i * 62, 350, ["red", "blue", "loco", "green", "yellow"][i], 0.95);
  text(x, "5 открытых карт", 340, 450, { font: UIB(16) });
  x.fillStyle = "#3C6EA8"; roundRect(x, 540, 350, 52, 76, 7); x.fill(); text(x, "колода", 566, 450, { font: UIB(16) });
  ticket(x, 600, 90, "Берлин", "Бухарест", 8); text(x, "колода маршрутов", 676, 204, { font: UIB(14) });
  x.fillStyle = "#FFFDF7"; roundRect(x, 586, 250, 40, 64, 6); x.fill(); x.strokeStyle = "#B7A88E"; x.lineWidth = 2; x.stroke(); text(x, "памятка", 606, 334, { font: UI(13) });
  text(x, "у каждого:", 100, 100, { font: UIB(18) });
  for (let i = 0; i < 6; i++) { x.fillStyle = PL.blue; roundRect(x, 50 + (i % 3) * 34, 120 + Math.floor(i / 3) * 24, 28, 14, 3); x.fill(); }
  text(x, "45 вагончиков", 100, 186, { font: UI(16) });
  [0, 1, 2].forEach(i => station(x, 70 + i * 30, 226)); text(x, "3 станции", 100, 266, { font: UI(16) });
  x.fillStyle = PL.blue; x.beginPath(); x.arc(100, 300, 12, 0, Math.PI * 2); x.fill(); text(x, "маркер", 100, 336, { font: UI(16) });
  x.fillStyle = "#F3E6C5"; roundRect(x, 640, 250, 110, 70, 8); x.fill(); text(x, "Европейский", 695, 280, { font: UIB(13) }); text(x, "экспресс +10", 695, 300, { font: UIB(13) });
}));

save("tickets", sheet(W, H, BG, x => {
  title(x, "Маршруты на старте");
  ticket(x, 60, 100, "Лиссабон", "Данциг", 20, true); text(x, "1 длинный", 135, 220, { font: UIB(18) });
  ticket(x, 260, 100, "Берлин", "Бухарест", 8); ticket(x, 420, 100, "Париж", "Вена", 8); ticket(x, 580, 100, "Рим", "Смирна", 8);
  text(x, "3 обычных", 500, 220, { font: UIB(18) });
  ok(x, 135, 260); ok(x, 335, 260); ok(x, 495, 260); no(x, 655, 260);
  text(x, "Оставьте хотя бы 2 из 4 — тайно. Лишние уйдут в коробку.", W / 2, 330, { font: UIB(20), maxW: 700 });
  text(x, "Пройдённый маршрут в конце прибавляет очки, непройденный — вычитает.", W / 2, 380, { font: UI(18), color: MUTED, maxW: 700 });
  text(x, "Новые маршруты в игре: 3 верхние карты, оставить хотя бы 1.", W / 2, 430, { font: UI(18), color: MUTED, maxW: 700 });
}));

save("cards", sheet(W, H, BG, x => {
  title(x, "Карты составов");
  ["red", "loco", "blue", "green", "yellow"].forEach((c, i) => card(x, 100 + i * 80, 90, c, 1.1));
  x.fillStyle = "#3C6EA8"; roundRect(x, 560, 90, 60, 88, 8); x.fill(); text(x, "колода", 590, 202, { font: UIB(16) });
  tag(x, "2 карты: открытые или вслепую", 330, 240, { size: 18, bg: INK });
  ok(x, 140, 290); text(x, "+", 190, 298, { font: UIB(26) }); ok(x, 240, 290); text(x, "две любые", 190, 330, { font: UI(16) });
  card(x, 380, 270, "loco", 0.8); tag(x, "1", 440, 280, { size: 16, bg: ACCENT }); text(x, "открытый локомотив —", 470, 284, { font: UIB(16), align: "left" }); text(x, "одна карта за ход", 470, 306, { font: UI(16), align: "left" });
  text(x, "Взятую открытую карту сразу замените верхней из колоды.", W / 2, 400, { font: UI(18), maxW: 700 });
  text(x, "Три открытых локомотива — все пять в сброс, откройте новые.", W / 2, 440, { font: UI(18), color: MUTED, maxW: 700 });
}));

save("route", sheet(W, H, BG, x => {
  title(x, "Прохождение перегона");
  card(x, 70, 90, "red"); card(x, 134, 90, "red"); card(x, 198, 90, "loco"); text(x, "2 красные + локомотив", 160, 200, { font: UIB(16) });
  arrow(x, 290, 130, 360, 130, ACCENT);
  const A = [410, 150], B = [690, 150]; route(x, A, B, 3, "red", { wagons: "blue" }); city(x, ...A, ""); city(x, ...B, "");
  text(x, `3 звена — ${POINTS[3]} очка`, 550, 210, { font: UIB(18) });
  route(x, [110, 330], [390, 330], 3, "gray"); city(x, 110, 330, ""); city(x, 390, 330, "");
  card(x, 450, 290, "green", 0.8); card(x, 500, 290, "green", 0.8); card(x, 550, 290, "green", 0.8);
  text(x, "серый перегон — любым одним цветом", W / 2, 420, { font: UI(18), maxW: 700 });
  text(x, "Любой свободный перегон, целиком за один ход.", W / 2, 460, { font: UI(18), color: MUTED, maxW: 700 });
}));

save("points", sheet(W, H, BG, x => {
  title(x, "Очки за длину перегона");
  Object.entries(POINTS).forEach(([n, p], i) => {
    const Y = 90 + i * 64; text(x, String(n), 90, Y + 26, { font: DISP(26) });
    for (let k = 0; k < Number(n); k++) { x.fillStyle = "#B0643A"; roundRect(x, 130 + k * 54, Y + 4, 46, 30, 5); x.fill(); }
    tag(x, `${p}`, 640, Y + 18, { size: 24, bg: ACCENT });
  });
  text(x, "очки", 640, 76, { font: UIB(16), color: MUTED });
}));

save("double", sheet(W, H, BG, x => {
  title(x, "Двойной перегон");
  const A = [170, 170], B = [600, 170];
  route(x, [A[0], A[1] - 16], [B[0], B[1] - 16], 4, "yellow", { wagons: "red" }); route(x, [A[0], A[1] + 16], [B[0], B[1] + 16], 4, "blue");
  city(x, ...A, ""); city(x, ...B, "");
  ok(x, 390, 240); text(x, "второй путь — другому игроку", 390, 280, { font: UIB(18) });
  text(x, "Одному игроку оба пути занимать нельзя.", W / 2, 350, { font: UIB(19) });
  text(x, "Вдвоём и втроём из двойного перегона проходят только один путь.", W / 2, 400, { font: UI(18), color: MUTED, maxW: 700 });
  text(x, "Перегоны рядом, но между разными городами, двойными не считаются.", W / 2, 440, { font: UI(18), color: MUTED, maxW: 700 });
}));

save("ferry", sheet(W, H, BG, x => {
  title(x, "Паром");
  const A = [130, 170], B = [640, 170]; x.fillStyle = "#BFD9EA"; roundRect(x, 150, 140, 470, 60, 20); x.fill();
  route(x, A, B, 4, "gray", { loco: [1, 2] }); city(x, ...A, ""); city(x, ...B, "");
  card(x, 200, 270, "loco"); card(x, 264, 270, "loco"); text(x, "+", 340, 318, { font: UIB(28) }); card(x, 370, 270, "orange"); card(x, 434, 270, "orange");
  text(x, "локомотив за каждое звено с силуэтом, за остальные — карты одного цвета", W / 2, 400, { font: UIB(17), maxW: 700 });
}));

save("tunnel", sheet(W, H, BG, x => {
  title(x, "Туннель");
  const A = [120, 140], B = [380, 140]; route(x, A, B, 2, "green", { tunnel: true }); city(x, ...A, ""); city(x, ...B, ""); text(x, "зубчатый контур — туннель", 250, 100, { font: UI(15), color: MUTED });
  card(x, 90, 220, "green"); card(x, 154, 220, "green"); text(x, "сыграно", 150, 330, { font: UIB(16) });
  text(x, "открыты 3 карты колоды:", 560, 110, { font: UIB(17) });
  ["orange", "green", "white"].forEach((c, i) => card(x, 480 + i * 64, 130, c)); ok(x, 571, 236, 13);
  arrow(x, 560, 270, 470, 300, ACCENT);
  card(x, 400, 290, "green"); text(x, "или", 490, 334, { font: UIB(18) }); card(x, 530, 290, "loco");
  text(x, "доплатить 1 карту", 520, 400, { font: UIB(17) });
  text(x, "Нечем или не хочется доплачивать — карты обратно на руку, ход окончен.", W / 2, 460, { font: UI(17), color: MUTED, maxW: 700 });
}));

save("station", sheet(W, H, BG, x => {
  title(x, "Станции");
  [[1, ["red"]], [2, ["blue", "blue"]], [3, ["yellow", "yellow", "yellow"]]].forEach(([n, cs], i) => {
    const Y = 90 + i * 88; station(x, 90, Y + 40, "blue", 1.3); text(x, ["первая", "вторая", "третья"][i], 160, Y + 46, { font: UIB(18), align: "left" });
    cs.forEach((c, k) => card(x, 290 + k * 46, Y + 6, c, 0.85));
  });
  const A = [520, 360], B = [700, 360]; route(x, A, B, 3, "white", { wagons: "red" }); city(x, ...A, ""); city(x, ...B, ""); station(x, A[0], A[1] - 34, "blue");
  text(x, "станция даёт чужой перегон у своего города", 600, 420, { font: UIB(15), maxW: 300, lh: 20 });
  text(x, "Непостроенная станция — 4 очка.", 300, 440, { font: UIB(18) });
}));

save("express", sheet(W, H, BG, x => {
  title(x, "«Европейский экспресс»");
  const P = [[120, 360], [240, 260], [380, 300], [500, 200], [640, 260]];
  for (let i = 0; i < P.length - 1; i++) route(x, P[i], P[i + 1], 2 + (i % 2), "gray", { wagons: "green" });
  P.forEach(p => city(x, ...p, ""));
  route(x, [380, 300], [430, 420], 2, "gray", { wagons: "green" }); city(x, 430, 420, "");
  x.fillStyle = "#F3E6C5"; roundRect(x, 550, 360, 190, 90, 10); x.fill(); x.strokeStyle = "#9C8A6A"; x.lineWidth = 2; x.stroke();
  text(x, "Европейский экспресс", 645, 396, { font: UIB(14) }); tag(x, "+10", 645, 428, { size: 20, bg: GOOD });
  text(x, "Самая длинная непрерывная дорога из своих вагончиков;", W / 2, 100, { font: UI(17) }); text(x, "ответвление в длину не входит.", W / 2, 126, { font: UI(17) });
}));

const SC = [["Очки на треке", 82], ["Пройденные маршруты", 28], ["Непройденные маршруты", -8], ["Станции в резерве: 1", 4], ["«Европейский экспресс»", 10]];
save("score", sheet(W, H, BG, x => {
  title(x, "Подсчёт очков");
  let y = 96;
  for (const [t, v] of SC) { x.fillStyle = "#FFFFFF"; roundRect(x, 90, y - 26, 588, 44, 10); x.fill();
    text(x, t, 110, y + 4, { font: UI(19), color: INK, align: "left" }); text(x, (v > 0 ? "+" : "−") + Math.abs(v), 640, y + 4, { font: UIB(22), color: v < 0 ? BAD : INK }); y += 54; }
  tag(x, `Итого ${SC.reduce((a, r) => a + r[1], 0)}`, 600, y + 14, { size: 24, bg: ACCENT });
}));
