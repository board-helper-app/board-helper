// Our own diagrams for «Каркассон: Big Box» (scripts/assets/compose-kit.mjs): node scripts/assets/carcassonne-compose.mjs
// Square tiles drawn as fields, roads, cities and monasteries; followers as simple figures; every count drawn is computed here.
import path from "node:path";
import { root, sheet, text, tag, roundRect, arrow, saver, UI, UIB, DISP, INK, MUTED, ACCENT } from "./compose-kit.mjs";

const save = saver(path.join(root, "app", "games", "carcassonne-art"));
const W = 768, H = 512, BG = "#F3EEDF", GOOD = "#2E9E5B", BAD = "#D2453B";
const FIELD = "#8DBE5A", ROAD = "#EFE4C6", CITY = "#C98F55", WALL = "#8A5A2B", WATER = "#5FA8D8";
const PL = { red: "#D9342B", blue: "#2F6FC0", yellow: "#E6B422", green: "#2E8B3E", black: "#2B2B2B", pink: "#E07BB0" };

// a tile at grid (c, r) of size s from origin (X, Y); spec: { road: "ns"|"ew"|"n"|... sides with a road, city: sides with a city,
// cloister, garden, shield, river: sides, lake }
function tile(x, X, Y, s, spec = {}) {
  x.fillStyle = FIELD; x.fillRect(X, Y, s, s); x.strokeStyle = "#5E8A35"; x.lineWidth = 2; x.strokeRect(X, Y, s, s);
  const cx = X + s / 2, cy = Y + s / 2, mid = { n: [cx, Y], s: [cx, Y + s], w: [X, cy], e: [X + s, cy] };
  for (const side of spec.river || "") { x.strokeStyle = WATER; x.lineWidth = s * 0.2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(...mid[side]); x.stroke(); }
  if (spec.river) { x.fillStyle = WATER; x.beginPath(); x.arc(cx, cy, s * 0.1, 0, Math.PI * 2); x.fill(); }
  for (const side of spec.road || "") { x.strokeStyle = ROAD; x.lineWidth = s * 0.12; x.lineCap = "butt"; x.beginPath(); x.moveTo(cx, cy); x.lineTo(...mid[side]); x.stroke(); }
  if (spec.road && spec.road.length !== 2) { x.fillStyle = "#B58B5A"; roundRect(x, cx - s * 0.09, cy - s * 0.09, s * 0.18, s * 0.18, 3); x.fill(); }
  for (const side of spec.city || "") {
    x.fillStyle = CITY; x.beginPath();
    const pts = { n: [[X, Y], [X + s, Y], [cx, Y + s * 0.38]], s: [[X, Y + s], [X + s, Y + s], [cx, Y + s * 0.62]], w: [[X, Y], [X, Y + s], [X + s * 0.38, cy]], e: [[X + s, Y], [X + s, Y + s], [X + s * 0.62, cy]] }[side];
    x.moveTo(...pts[0]); x.quadraticCurveTo(...pts[2], ...pts[1]); x.closePath(); x.fill(); x.strokeStyle = WALL; x.lineWidth = 3; x.stroke();
  }
  if (spec.full) { x.fillStyle = CITY; x.fillRect(X, Y, s, s);
    x.strokeStyle = WALL; x.lineWidth = 5; for (const w of spec.walls || "") { x.beginPath(); const e = { n: [X, Y, X + s, Y], s: [X, Y + s, X + s, Y + s], w: [X, Y, X, Y + s], e: [X + s, Y, X + s, Y + s] }[w]; x.moveTo(e[0], e[1]); x.lineTo(e[2], e[3]); x.stroke(); } }
  if (spec.shield) { x.fillStyle = "#2F6FC0"; x.beginPath(); const sx = X + s * (spec.full ? 0.22 : 0.5), sy = Y + s * (spec.full ? 0.2 : 0.16); x.moveTo(sx - 9, sy - 9); x.lineTo(sx + 9, sy - 9); x.lineTo(sx + 9, sy + 2); x.lineTo(sx, sy + 11); x.lineTo(sx - 9, sy + 2); x.closePath(); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 1.5; x.stroke(); }
  if (spec.cloister) { x.fillStyle = "#D85D4B"; x.beginPath(); x.moveTo(cx - s * .18, cy + s * .14); x.lineTo(cx - s * .18, cy - s * .04); x.lineTo(cx, cy - s * .2); x.lineTo(cx + s * .18, cy - s * .04); x.lineTo(cx + s * .18, cy + s * .14); x.closePath(); x.fill(); x.fillStyle = "#F3E7D0"; x.fillRect(cx - s * .05, cy, s * .1, s * .14); }
  if (spec.garden) { x.fillStyle = "#3F7F2A"; [[-.1, -.05], [.1, -.05], [0, .1]].forEach(([a, b]) => { x.beginPath(); x.arc(cx + a * s, cy + b * s, s * .09, 0, Math.PI * 2); x.fill(); }); }
  if (spec.lake) { x.fillStyle = WATER; x.beginPath(); x.ellipse(cx, cy, s * .2, s * .14, 0, 0, Math.PI * 2); x.fill(); }
  if (spec.mark) spec.mark(x, cx, cy, s);
}
// a follower (meeple) standing, or lying for a farmer
function meeple(x, X, Y, col, k = 1, lying = false) {
  x.save(); x.translate(X, Y); if (lying) x.rotate(-Math.PI / 2);
  x.fillStyle = PL[col] || col; x.beginPath();
  x.arc(0, -11 * k, 5 * k, 0, Math.PI * 2); x.moveTo(-11 * k, 10 * k); x.lineTo(-4 * k, -5 * k); x.lineTo(-11 * k, -2 * k); x.lineTo(-11 * k, -6 * k); x.lineTo(11 * k, -6 * k); x.lineTo(11 * k, -2 * k); x.lineTo(4 * k, -5 * k); x.lineTo(11 * k, 10 * k); x.lineTo(2 * k, 10 * k); x.lineTo(0, 3 * k); x.lineTo(-2 * k, 10 * k); x.closePath(); x.fill();
  x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 1.2; x.stroke(); x.restore();
}
const ok = (x, X, Y, r = 15) => { x.fillStyle = GOOD; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.moveTo(X - r * .45, Y); x.lineTo(X - r * .1, Y + r * .4); x.lineTo(X + r * .5, Y - r * .4); x.stroke(); };
const no = (x, X, Y, r = 15) => { x.fillStyle = BAD; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 4; x.lineCap = "round"; const k = r * .4; x.beginPath(); x.moveTo(X - k, Y - k); x.lineTo(X + k, Y + k); x.moveTo(X + k, Y - k); x.lineTo(X - k, Y + k); x.stroke(); };
const title = (x, s) => text(x, s, W / 2, 44, { font: DISP(24), color: INK });
const stack = (x, X, Y, s) => { for (let i = 3; i >= 0; i--) { x.fillStyle = i ? "#6E7F4A" : "#7E9154"; roundRect(x, X + i * 4, Y - i * 4, s, s, 6); x.fill(); x.strokeStyle = "#4E5C33"; x.lineWidth = 1.5; x.stroke(); } };

save("start", sheet(W, H, BG, x => {
  title(x, "Начало партии");
  tile(x, 330, 180, 110, { road: "ew", city: "n" });
  x.strokeStyle = ACCENT; x.lineWidth = 4; x.strokeRect(326, 176, 118, 118); tag(x, "стартовый квадрат", 385, 330, { size: 17, bg: ACCENT });
  [[80, 160], [80, 320], [590, 160], [590, 320]].forEach(([a, b]) => stack(x, a, b, 90));
  text(x, "остальные — стопками лицом вниз", W / 2, 450, { font: UI(19), color: MUTED });
}));

save("meeples", sheet(W, H, BG, x => {
  title(x, "Подданные и дорожка подсчёта");
  for (let i = 0; i < 7; i++) meeple(x, 90 + i * 36, 170, "blue", 1.4);
  text(x, "7 в запасе", 200, 230, { font: UIB(18) });
  // the track: cells 0…49 around
  for (let i = 0; i < 14; i++) { x.fillStyle = i % 5 ? "#F7F0DC" : "#C9B98F"; roundRect(x, 70 + i * 46, 300, 40, 40, 6); x.fill(); x.strokeStyle = "#9C8A6A"; x.lineWidth = 1.5; x.stroke(); text(x, String(i), 90 + i * 46, 326, { font: UIB(14) }); }
  meeple(x, 90, 290, "blue", 1.3); text(x, "восьмой — на «0»", 140, 390, { font: UIB(17) });
  x.fillStyle = "#E8DCC0"; roundRect(x, 560, 130, 120, 90, 8); x.fill(); x.strokeStyle = "#9C8A6A"; x.stroke(); text(x, "50 / 100", 620, 182, { font: DISP(20) });
  text(x, "8 квадратов 50/100", 620, 250, { font: UI(16), color: MUTED });
  text(x, "Лишние цвета — в коробку.", W / 2, 450, { font: UI(18), color: MUTED });
}));

save("place", sheet(W, H, BG, x => {
  title(x, "Как выложить квадрат");
  const s = 100, X = 160, Y = 120;
  tile(x, X, Y, s, { road: "ew" }); tile(x, X + s, Y, s, { road: "ws", city: "n" });
  tile(x, X + s, Y + s, s, { road: "n", cloister: false, city: "s" });
  x.strokeStyle = ACCENT; x.lineWidth = 4; x.strokeRect(X + s, Y + s, s, s); ok(x, X + s * 2 + 30, Y + s * 1.5);
  tile(x, 500, 140, 90, {}); tile(x, 590, 140, 90, { city: "w" }); no(x, 590, 120); text(x, "город к полю — нельзя", 590, 270, { font: UIB(16) });
  text(x, "Касается хотя бы одной стороной; дорога продолжает дорогу, город — город, поле — поле.", W / 2, 430, { font: UI(17), maxW: 700 });
}));

save("roles", sheet(W, H, BG, x => {
  title(x, "Кем становится подданный");
  const s = 120;
  [["road", { road: "ew" }, "разбойник", (cx, cy) => meeple(x, cx, cy, "red", 1.5)], ["city", { city: "nes" }, "рыцарь", (cx, cy) => meeple(x, cx, cy - 38, "blue", 1.3)],
   ["cloister", { cloister: true }, "монах", (cx, cy) => meeple(x, cx, cy - 4, "yellow", 1.5)], ["field", { road: "ew" }, "крестьянин (плашмя)", (cx, cy) => meeple(x, cx, cy + 32, "green", 1.5, true)]]
    .forEach(([, spec, name, put], i) => { const X = 40 + i * 180; tile(x, X, 150, s, spec); put(X + s / 2, 150 + s / 2); text(x, name, X + s / 2, 320, { font: UIB(17), maxW: 170 }); });
  text(x, "Только на только что выложенный квадрат и на объект, где ещё никого нет.", W / 2, 420, { font: UI(17), color: MUTED, maxW: 700 });
}));

const ROAD3 = 3;
save("road", sheet(W, H, BG, x => {
  title(x, "Завершённая дорога");
  const s = 110, X = 160, Y = 170;
  tile(x, X, Y, s, { road: "ens", mark: () => {} }); tile(x, X + s, Y, s, { road: "ew" }); tile(x, X + 2 * s, Y, s, { road: "w", city: "e" });
  meeple(x, X + s * 1.5, Y + s / 2, "red", 1.5);
  [0, 1, 2].forEach(i => text(x, String(i + 1), X + s * i + s / 2, Y + s + 30, { font: DISP(22) }));
  tag(x, `${ROAD3} квадрата — ${ROAD3} очка`, W / 2, 400, { size: 22, bg: ACCENT });
}));

const CITY_TILES = 3, SHIELDS = 1;
save("city", sheet(W, H, BG, x => {
  title(x, "Завершённый город");
  const s = 110, X = 200, Y = 120;
  tile(x, X, Y, s, { city: "e" }); tile(x, X + s, Y, s, { full: true, shield: true, walls: "ns" }); tile(x, X + 2 * s, Y, s, { city: "w" });
  meeple(x, X + s * 1.5, Y + s * 0.65, "blue", 1.5);
  text(x, `${CITY_TILES} квадрата × 2 + ${SHIELDS} щит × 2`, W / 2, 330, { font: UIB(20) });
  tag(x, `= ${CITY_TILES * 2 + SHIELDS * 2} очков`, W / 2, 380, { size: 22, bg: ACCENT });
}));

save("cloister", sheet(W, H, BG, x => {
  title(x, "Завершённый монастырь");
  const s = 90, X = 250, Y = 90;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) tile(x, X + c * s, Y + r * s, s, r === 1 && c === 1 ? { cloister: true } : {});
  meeple(x, X + s * 1.5, Y + s * 1.5 - 4, "yellow", 1.4);
  text(x, "квадрат и 8 соседей", 640, 200, { font: UIB(18) }); tag(x, "9 очков", 640, 250, { size: 22, bg: ACCENT });
}));

save("majority", sheet(W, H, BG, x => {
  title(x, "Несколько подданных на объекте");
  const s = 100, X = 120, Y = 150;
  tile(x, X, Y, s, { road: "e", city: "w" }); tile(x, X + s, Y, s, { road: "ew" }); tile(x, X + 2 * s, Y, s, { road: "ew" }); tile(x, X + 3 * s, Y, s, { road: "w", city: "e" });
  x.strokeStyle = ACCENT; x.lineWidth = 4; x.strokeRect(X + 2 * s, Y, s, s);
  meeple(x, X + s * 1.5, Y + s / 2, "red", 1.4); meeple(x, X + s * 3.5 - 30, Y + s / 2, "yellow", 1.4);
  text(x, "новый квадрат соединил две дороги", W / 2, 300, { font: UIB(17) });
  text(x, "Подданных поровну — оба получают очки полностью; больше — только тот, у кого больше.", W / 2, 400, { font: UI(17), maxW: 700 });
}));

const FIELD_CITIES = 3;
save("fields", sheet(W, H, BG, x => {
  title(x, "Поле и крестьянин");
  const s = 95, X = 170, Y = 100;
  // three small cities, each of two halves (a tile's south cap meets the north cap below): complete; the field below them
  const grid = [[{ city: "s" }, { city: "s" }, { city: "s" }, {}], [{ city: "n" }, { city: "n" }, { city: "n" }, {}], [{ road: "ew" }, { road: "ew" }, { road: "ew" }, { road: "ew" }]];
  grid.forEach((row, r) => row.forEach((spec, c) => tile(x, X + c * s, Y + r * s, s, spec)));
  meeple(x, X + s * 1.5, Y + s * 1.62, "green", 1.5, true);
  [0, 1, 2].forEach(i => ok(x, X + s * (i + .5), Y + s - 20, 12));
  tag(x, `${FIELD_CITIES} завершённых города × 3 = ${FIELD_CITIES * 3}`, W / 2, 440, { size: 20, bg: ACCENT });
  text(x, "граница поля — дорога", 650, 360, { font: UI(15), color: MUTED });
}));

save("final", sheet(W, H, BG, x => {
  title(x, "Финальный подсчёт");
  const rows = [["Незавершённая дорога", "1 очко за квадрат"], ["Незавершённый город", "1 очко за квадрат и щит"], ["Незавершённый монастырь", "1 за себя и каждого соседа"], ["Поле", "3 за каждый завершённый город"]];
  rows.forEach(([a, b], i) => { const Y = 110 + i * 78; x.fillStyle = "#FFFDF6"; roundRect(x, 90, Y - 30, 588, 56, 10); x.fill(); text(x, a, 110, Y + 4, { font: UIB(19), align: "left" }); text(x, b, 660, Y + 4, { font: UI(18), align: "right", color: MUTED }); });
  text(x, "Владелец — у кого больше подданных; поровну — все.", W / 2, 440, { font: UI(18) });
}));

save("river", sheet(W, H, BG, x => {
  title(x, "Река");
  const s = 80, X = 120, Y = 140;
  // the turns alternate: right, left, right — never twice the same way
  tile(x, X, Y, s, { river: "e" }); tile(x, X + s, Y, s, { river: "ws" }); tile(x, X + s, Y + s, s, { river: "ne" }); tile(x, X + 2 * s, Y + s, s, { river: "we" }); tile(x, X + 3 * s, Y + s, s, { river: "ws" }); tile(x, X + 3 * s, Y + 2 * s, s, { river: "n", lake: true });
  text(x, "источник", X + s / 2, Y - 14, { font: UIB(15) }); text(x, "озеро", X + 3.5 * s, Y + 3 * s + 22, { font: UIB(15) });
  // a U: up, right, down — two right turns in a row
  const B = [560, 150]; tile(x, B[0], B[1] + 70, 70, { river: "n" }); tile(x, B[0], B[1], 70, { river: "se" }); tile(x, B[0] + 70, B[1], 70, { river: "ws" }); tile(x, B[0] + 70, B[1] + 70, 70, { river: "n" }); no(x, B[0] + 160, B[1] + 40);
  text(x, "два поворота в одну сторону — нельзя", 640, 340, { font: UIB(15), maxW: 220 });
  text(x, "Квадраты реки выкладывают первыми, озеро — последним из них.", W / 2, 440, { font: UI(17), maxW: 700 });
}));

save("abbot", sheet(W, H, BG, x => {
  title(x, "Аббат");
  const s = 90, X = 110, Y = 100;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) tile(x, X + c * s, Y + r * s, s, r === 1 && c === 1 ? { garden: true } : {});
  meeple(x, X + s * 1.5 + 26, Y + s * 1.5 - 18, "#7A4A9A", 1.2); text(x, "сад окружён — 9 очков", X + s * 1.5, Y + 3 * s + 34, { font: UIB(17) });
  text(x, "Аббат — только на сад или монастырь.", 560, 200, { font: UIB(17), maxW: 300 });
  text(x, "Вместо подданного можно забрать аббата и сразу получить очки как в конце игры.", 560, 290, { font: UI(16), color: MUTED, maxW: 300 });
}));

const INN_TILES = 4, CATH_TILES = 3, CATH_SHIELDS = 1;
save("inns", sheet(W, H, BG, x => {
  title(x, "Таверна и собор");
  const s = 80;
  for (let i = 0; i < INN_TILES; i++) tile(x, 60 + i * s, 140, s, i === 0 ? { road: "e", city: "w" } : i === INN_TILES - 1 ? { road: "w", city: "e" } : { road: "ew", lake: i === 1 });
  text(x, `${INN_TILES} × 2 = ${INN_TILES * 2} очков`, 60 + INN_TILES * s / 2, 260, { font: UIB(18) }); text(x, "дорога с таверной", 60 + INN_TILES * s / 2, 120, { font: UI(15), color: MUTED });
  tile(x, 470, 140, s, { city: "e" }); tile(x, 470 + s, 140, s, { full: true, shield: true, walls: "ns", mark: (xx, cx, cy, ss) => { xx.fillStyle = "#6D4C99"; xx.fillRect(cx - 8, cy + 6, 16, 22); } }); tile(x, 470 + 2 * s, 140, s, { city: "w" });
  text(x, `(${CATH_TILES} + ${CATH_SHIELDS}) × 3 = ${(CATH_TILES + CATH_SHIELDS) * 3} очков`, 590, 260, { font: UIB(18) }); text(x, "город с собором", 590, 120, { font: UI(15), color: MUTED });
  text(x, "Не завершены к концу игры — 0 очков.", W / 2, 400, { font: UIB(19), color: BAD });
}));

save("big", sheet(W, H, BG, x => {
  title(x, "Крупный подданный");
  const s = 110, X = 220, Y = 130;
  tile(x, X, Y, s, { city: "e" }); tile(x, X + s, Y, s, { full: true, walls: "ns" }); tile(x, X + 2 * s, Y, s, { city: "w" });
  meeple(x, X + s * 1.3, Y + s * .5, "blue", 2.1); meeple(x, X + s * 1.75, Y + s * .55, "black", 1.3);
  text(x, "крупный = 2 подданных", W / 2, 320, { font: UIB(19) });
  text(x, "2 против 1 — очки получает только синий.", W / 2, 370, { font: UI(18), color: MUTED });
}));

save("goods", sheet(W, H, BG, x => {
  title(x, "Товары");
  const s = 90, X = 80, Y = 120;
  const sym = col => (xx, cx, cy) => { xx.fillStyle = col; xx.beginPath(); xx.arc(cx, cy, 12, 0, Math.PI * 2); xx.fill(); xx.strokeStyle = "#fff"; xx.lineWidth = 2; xx.stroke(); };
  const inCity = (col, dx) => (xx, cx, cy, ss) => sym(col)(xx, cx + dx * ss, cy);
  tile(x, X, Y, s, { city: "e", mark: inCity("#8E2A6A", .36) }); tile(x, X + s, Y, s, { full: true, walls: "ns", mark: sym("#E6B422") }); tile(x, X + 2 * s, Y, s, { city: "w", mark: inCity("#E6B422", -.36) });
  text(x, "вино + 2 пшеницы", X + 1.5 * s, Y + s + 30, { font: UIB(16) }); text(x, "жетоны — тому, кто завершил город", X + 1.5 * s, Y + s + 56, { font: UI(15), color: MUTED });
  const rows = [["вино", "#8E2A6A", [3, 1]], ["пшеница", "#E6B422", [1, 2]], ["ткань", "#5A8FD0", [2, 2]]];
  text(x, "Аня", 560, 110, { font: UIB(16) }); text(x, "Боря", 660, 110, { font: UIB(16) });
  rows.forEach(([nm, col, [a, b]], i) => { const Y2 = 150 + i * 60; x.fillStyle = col; x.beginPath(); x.arc(420, Y2, 12, 0, Math.PI * 2); x.fill(); text(x, nm, 440, Y2 + 6, { font: UI(16), align: "left" });
    text(x, `${a}${a >= b ? " +10" : ""}`, 560, Y2 + 6, { font: UIB(17), color: a >= b ? GOOD : INK }); text(x, `${b}${b >= a ? " +10" : ""}`, 660, Y2 + 6, { font: UIB(17), color: b >= a ? GOOD : INK }); });
  text(x, "В конце — 10 очков за большинство каждого товара; поровну — каждому.", W / 2, 430, { font: UI(17), maxW: 700 });
}));

save("builder", sheet(W, H, BG, x => {
  title(x, "Зодчий");
  const s = 100, X = 120, Y = 160;
  tile(x, X, Y, s, { road: "e", city: "w" }); tile(x, X + s, Y, s, { road: "ew" }); tile(x, X + 2 * s, Y, s, { road: "ew" }); tile(x, X + 3 * s, Y, s, { road: "ew" });
  meeple(x, X + s * .7, Y + s / 2, "red", 1.4);
  x.fillStyle = PL.red; roundRect(x, X + s * 1.5 - 10, Y + s / 2 - 22, 20, 30, 4); x.fill();
  x.strokeStyle = ACCENT; x.lineWidth = 4; x.strokeRect(X + 3 * s, Y, s, s);
  text(x, "зодчий", X + s * 1.5, Y - 14, { font: UIB(15) });
  text(x, "Продолжили дорогу с зодчим — ещё один ход (не больше двух подряд).", W / 2, 400, { font: UIB(17), maxW: 700 });
}));

save("pig", sheet(W, H, BG, x => {
  title(x, "Свинья");
  const s = 100, X = 170, Y = 110;
  tile(x, X, Y, s, { city: "s" }); tile(x, X + s, Y, s, { city: "s" }); tile(x, X, Y + s, s, { city: "n" }); tile(x, X + s, Y + s, s, { city: "n" });
  meeple(x, X + s * .5, Y + s * 1.72, "green", 1.4, true);
  x.fillStyle = "#F0A3B5"; x.beginPath(); x.ellipse(X + s * 1.5, Y + s * 1.72, 22, 14, 0, 0, Math.PI * 2); x.fill();
  text(x, "2 города × 4 = 8 очков", 560, 200, { font: UIB(19) }); text(x, "без свиньи было бы 6", 560, 240, { font: UI(17), color: MUTED });
  text(x, "Свинья — на поле с вашим крестьянином; поле должно быть вашим.", W / 2, 430, { font: UI(17), maxW: 700 });
}));

save("flyer", sheet(W, H, BG, x => {
  title(x, "Летательный аппарат");
  const s = 85, X = 110, Y = 160;
  for (let i = 0; i < 5; i++) tile(x, X + i * s, Y, s, i === 0 ? { mark: (xx, cx, cy) => { xx.fillStyle = "#555"; xx.beginPath(); xx.moveTo(cx - 20, cy + 8); xx.lineTo(cx + 22, cy); xx.lineTo(cx - 20, cy - 8); xx.closePath(); xx.fill(); } } : i === 2 ? { city: "n" } : i === 3 ? { cloister: true } : {});
  meeple(x, X + s * .5, Y + s * .5 - 18, "blue", 1.2);
  arrow(x, X + s * .7, Y - 20, X + s * 2.5, Y - 20, ACCENT); text(x, "кубик: 2", X + s * 1.6, Y - 34, { font: UIB(16) });
  ok(x, X + s * 2.5, Y + s + 24, 13); text(x, "незавершённый город — можно", X + s * 2.5, Y + s + 60, { font: UI(15), maxW: 220 });
  text(x, "На поле приземлиться нельзя; некуда — подданный возвращается в запас.", W / 2, 430, { font: UI(17), maxW: 700 });
}));

save("messenger", sheet(W, H, BG, x => {
  title(x, "Гонцы и послания");
  for (let i = 0; i < 14; i++) { x.fillStyle = i % 5 ? "#F7F0DC" : "#7F6A44"; roundRect(x, 70 + i * 46, 200, 40, 40, 6); x.fill(); x.strokeStyle = "#9C8A6A"; x.lineWidth = 1.5; x.stroke(); text(x, String(i), 90 + i * 46, 226, { font: UIB(14), color: i % 5 ? INK : "#fff" }); }
  meeple(x, 90 + 10 * 46, 190, "blue", 1.3); x.fillStyle = PL.blue; x.beginPath(); x.arc(90 + 3 * 46, 190, 10, 0, Math.PI * 2); x.fill();
  text(x, "тёмное деление", 90 + 10 * 46, 280, { font: UIB(15) });
  x.fillStyle = "#E8DCC0"; roundRect(x, 300, 320, 170, 100, 8); x.fill(); x.strokeStyle = "#9C8A6A"; x.stroke(); text(x, "послание", 385, 360, { font: UIB(17) }); text(x, "действие или 2 очка", 385, 390, { font: UI(15), color: MUTED });
  text(x, "Очки можно двигать подданным или гонцом.", W / 2, 470, { font: UI(17) });
}));

save("ferry", sheet(W, H, BG, x => {
  title(x, "Паром");
  const s = 110, X = 220, Y = 140;
  tile(x, X, Y, s, { road: "e" }); tile(x, X + s, Y, s, { road: "wens", lake: true, mark: (xx, cx, cy) => { xx.fillStyle = "#8A5A2B"; roundRect(xx, cx - 40, cy - 6, 80, 12, 4); xx.fill(); } }); tile(x, X + 2 * s, Y, s, { road: "w" });
  tile(x, X + s, Y - s * 0 + s, s, { road: "n" });
  text(x, "паром соединяет два участка дороги в одну", W / 2, 420, { font: UIB(17) });
}));

const BARS = 7;
save("gold", sheet(W, H, BG, x => {
  title(x, "Золотые слитки");
  const s = 90, X = 90, Y = 120;
  const bar = (xx, cx, cy) => { xx.fillStyle = "#E8C032"; xx.beginPath(); xx.moveTo(cx - 14, cy + 8); xx.lineTo(cx + 14, cy + 8); xx.lineTo(cx + 9, cy - 6); xx.lineTo(cx - 9, cy - 6); xx.closePath(); xx.fill(); xx.strokeStyle = "#A07C10"; xx.lineWidth = 1.5; xx.stroke(); };
  tile(x, X, Y, s, { city: "e", mark: bar }); tile(x, X + s, Y, s, { city: "w" }); tile(x, X + s, Y + s, s, { mark: bar });
  arrow(x, X + s * .6, Y + s * .7, X + s * 1.4, Y + s * 1.4, ACCENT); text(x, "2 слитка: сюда и на соседний", X + s, Y + 2 * s + 34, { font: UIB(15) });
  const rows = [["1–3", 1], ["4–6", 2], ["7–9", 3], ["10+", 4]];
  text(x, "очки за слиток", 560, 120, { font: UIB(16) });
  rows.forEach(([n, p], i) => { x.fillStyle = "#FFFDF6"; roundRect(x, 470, 140 + i * 50, 180, 40, 8); x.fill(); text(x, `${n} слитков`, 490, 166 + i * 50, { font: UI(16), align: "left" }); text(x, `по ${p}`, 630, 166 + i * 50, { font: UIB(17), align: "right" }); });
  text(x, `пример книги: ${BARS} слитков × 3 = ${BARS * 3}`, 560, 370, { font: UI(15), color: MUTED });
  text(x, "Таблица оригинала — сверьте с квадратом подсчёта очков в коробке.", W / 2, 450, { font: UI(16), color: MUTED });
}));

const MAGE_TILES = 8, MAGE_BASE = 20, WITCH_BASE = 5;
save("magic", sheet(W, H, BG, x => {
  title(x, "Маг и ведьма");
  x.fillStyle = "#6D4C99"; x.beginPath(); x.moveTo(160, 230); x.lineTo(200, 120); x.lineTo(240, 230); x.closePath(); x.fill();
  text(x, "маг", 200, 270, { font: UIB(20) }); text(x, "+1 очко за каждый квадрат", 200, 300, { font: UI(16), color: MUTED });
  text(x, `город ${MAGE_BASE} + ${MAGE_TILES} = ${MAGE_BASE + MAGE_TILES}`, 200, 350, { font: UIB(18) });
  x.fillStyle = "#E08A2E"; x.beginPath(); x.moveTo(520, 230); x.lineTo(560, 120); x.lineTo(600, 230); x.closePath(); x.fill();
  text(x, "ведьма", 560, 270, { font: UIB(20) }); text(x, "очки вдвое меньше, вверх", 560, 300, { font: UI(16), color: MUTED });
  text(x, `дорога ${WITCH_BASE}, с ведьмой ${Math.ceil(WITCH_BASE / 2)}`, 560, 350, { font: UIB(18) });
  text(x, "Ставят на незавершённую дорогу или город; вместе на одном объекте не стоят.", W / 2, 440, { font: UI(17), maxW: 700 });
}));

const ROB_POINTS = 5;
save("robbers", sheet(W, H, BG, x => {
  title(x, "Грабители");
  for (let i = 0; i < 10; i++) { x.fillStyle = "#F7F0DC"; roundRect(x, 110 + i * 56, 200, 50, 50, 6); x.fill(); x.strokeStyle = "#9C8A6A"; x.lineWidth = 1.5; x.stroke(); text(x, String(20 + i), 135 + i * 56, 232, { font: UIB(15) }); }
  meeple(x, 135 + 3 * 56, 186, "yellow", 1.3); x.fillStyle = PL.blue; roundRect(x, 135 + 3 * 56 + 8, 176, 16, 24, 4); x.fill();
  text(x, "грабитель на делении с чужой фишкой", W / 2, 300, { font: UIB(17) });
  text(x, `Жёлтый получает все ${ROB_POINTS} очков, синий — ещё ${Math.ceil(ROB_POINTS / 2)}; грабитель уходит в запас.`, W / 2, 380, { font: UI(17), maxW: 700 });
}));

save("circles", sheet(W, H, BG, x => {
  title(x, "Круги на полях");
  const sign = [(xx, cx, cy) => { xx.strokeStyle = "#5B3A1A"; xx.lineWidth = 3; xx.beginPath(); xx.moveTo(cx, cy + 18); xx.lineTo(cx, cy - 6); for (const d of [-8, 0, 8]) { xx.moveTo(cx + d, cy - 6); xx.lineTo(cx + d, cy - 18); } xx.moveTo(cx - 8, cy - 6); xx.lineTo(cx + 8, cy - 6); xx.stroke(); },
    (xx, cx, cy) => { xx.fillStyle = "#5B3A1A"; xx.beginPath(); xx.moveTo(cx - 3, cy + 18); xx.lineTo(cx + 3, cy + 18); xx.lineTo(cx + 8, cy - 16); xx.lineTo(cx - 8, cy - 16); xx.closePath(); xx.fill(); },
    (xx, cx, cy) => { xx.fillStyle = "#2F6FC0"; xx.beginPath(); xx.moveTo(cx - 12, cy - 14); xx.lineTo(cx + 12, cy - 14); xx.lineTo(cx + 12, cy + 2); xx.lineTo(cx, cy + 16); xx.lineTo(cx - 12, cy + 2); xx.closePath(); xx.fill(); }];
  [["вилы", "крестьяне"], ["дубина", "разбойники"], ["щит", "рыцари"]].forEach(([a, b], i) => { const X = 140 + i * 240; tile(x, X - 55, 110, 110, { mark: (xx, cx, cy) => { xx.strokeStyle = "#E3D59A"; xx.lineWidth = 6; xx.beginPath(); xx.arc(cx, cy, 30, 0, Math.PI * 2); xx.stroke(); sign[i](xx, cx, cy); } }); text(x, a, X, 260, { font: UIB(18) }); text(x, b, X, 288, { font: UI(16), color: MUTED }); });
  text(x, "А — каждый ставит ещё одного подданного к своему такому же.", W / 2, 370, { font: UIB(17), maxW: 700 });
  text(x, "Б — каждый забирает одного такого подданного в запас.", W / 2, 410, { font: UIB(17), maxW: 700 });
  text(x, "Действие выбирает тот, кто выложил круг; все выполняют по кругу, начиная слева.", W / 2, 460, { font: UI(15), color: MUTED, maxW: 700 });
}));
