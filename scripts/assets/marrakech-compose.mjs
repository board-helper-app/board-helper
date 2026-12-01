// Our own diagrams for «Марракеш» (scripts/assets/compose-kit.mjs): node scripts/assets/marrakech-compose.mjs
// Every number drawn is computed from the data here, so a picture and its caption in app/games/marrakech.js agree.
import path from "node:path";
import { root, sheet, text, tag, roundRect, arrow, saver, UI, UIB, DISP, INK, MUTED, ACCENT } from "./compose-kit.mjs";

const save = saver(path.join(root, "app", "games", "marrakech-art"));
const W = 768, H = 512, BG = "#FBF3E6", GOOD = "#2E9E5B", BAD = "#D2453B", SQ = "#F3B07A", SQ2 = "#E89A5E", EDGE = "#C9733C";
const COL = { red: "#C8352E", yellow: "#E8B828", blue: "#2F86C5", brown: "#7A4A2A" };
const title = (x, s) => text(x, s, W / 2, 46, { font: DISP(26), color: INK });
const ok = (x, X, Y, r = 16) => { x.fillStyle = GOOD; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.moveTo(X - r * .45, Y); x.lineTo(X - r * .1, Y + r * .4); x.lineTo(X + r * .5, Y - r * .4); x.stroke(); };
const no = (x, X, Y, r = 16) => { x.fillStyle = BAD; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 4; x.lineCap = "round"; const k = r * .4; x.beginPath(); x.moveTo(X - k, Y - k); x.lineTo(X + k, Y + k); x.moveTo(X + k, Y - k); x.lineTo(X - k, Y + k); x.stroke(); };

// a grid of n × m cells at X, Y with cell size s; returns the centre of a cell
function grid(x, X, Y, s, n = 7, m = 7) {
  x.fillStyle = EDGE; roundRect(x, X - 8, Y - 8, m * s + 16, n * s + 16, 10); x.fill();
  for (let r = 0; r < n; r++) for (let c = 0; c < m; c++) { x.fillStyle = (r + c) % 2 ? SQ : SQ2; x.fillRect(X + c * s, Y + r * s, s - 1, s - 1); }
  return (r, c) => [X + c * s + s / 2, Y + r * s + s / 2];
}
// a carpet over cells (r, c) and (r2, c2)
function carpet(x, X, Y, s, r, c, r2, c2, color, o = {}) {
  const x0 = X + Math.min(c, c2) * s + 3, y0 = Y + Math.min(r, r2) * s + 3, w = (Math.abs(c2 - c) + 1) * s - 7, h = (Math.abs(r2 - r) + 1) * s - 7;
  x.globalAlpha = o.ghost ? .45 : 1;
  x.fillStyle = COL[color]; roundRect(x, x0, y0, w, h, 4); x.fill();
  x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 2; x.setLineDash([5, 4]); roundRect(x, x0 + 5, y0 + 5, w - 10, h - 10, 3); x.stroke(); x.setLineDash([]);
  if (o.outline) { x.strokeStyle = o.outline; x.lineWidth = 4; roundRect(x, x0 - 2, y0 - 2, w + 4, h + 4, 5); x.stroke(); }
  x.globalAlpha = 1;
}
// Assam: a figure with a red fez; dir — where he faces ("n", "e", "s", "w")
function assam(x, X, Y, k = 1, dir) {
  x.fillStyle = "#2B2B33"; x.beginPath(); x.moveTo(X - 12 * k, Y + 16 * k); x.quadraticCurveTo(X, Y - 18 * k, X + 12 * k, Y + 16 * k); x.closePath(); x.fill();
  x.fillStyle = "#F1D7B5"; x.beginPath(); x.arc(X, Y - 10 * k, 7 * k, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#C8352E"; x.fillRect(X - 6 * k, Y - 22 * k, 12 * k, 8 * k);
  if (dir) { const d = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[dir]; x.fillStyle = "#FFF"; x.beginPath(); x.arc(X + d[0] * 5 * k, Y - 10 * k + d[1] * 3 * k, 2.2 * k, 0, Math.PI * 2); x.fill(); }
}
function coin(x, X, Y, v, r = 15) {
  x.fillStyle = v === 5 ? "#E7C24A" : "#C9CED6"; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = v === 5 ? "#A9861A" : "#8E959F"; x.lineWidth = 2.5; x.stroke();
  text(x, String(v), X, Y + r * .38, { font: UIB(Math.round(r * 1.05)), color: INK });
}

// the setup
save("setup", sheet(W, H, BG, x => {
  title(x, "Подготовка");
  const S = 46, X = 60, Y = 90, at = grid(x, X, Y, S);
  assam(x, ...at(3, 3), 1.3, "n");
  text(x, "Ассам — в центре", X + 3.5 * S, Y + 7 * S + 34, { font: UIB(16), color: INK });
  text(x, "у каждого 30 дирхамов:", 560, 110, { font: UIB(18), color: INK });
  for (let i = 0; i < 5; i++) { coin(x, 470 + i * 36, 150, 1); coin(x, 470 + i * 36, 195, 5); }
  text(x, "5 × 1 + 5 × 5 = 30", 560, 245, { font: UI(17), color: MUTED });
  text(x, "ковры своего цвета:", 560, 300, { font: UIB(18), color: INK });
  [["3 игрока", 15], ["4 игрока", 12], ["2 игрока", "2 × 12"]].forEach(([a, b], i) => text(x, `${a} — по ${b}`, 560, 336 + i * 30, { font: UI(17), color: INK }));
  ["red", "yellow", "blue", "brown"].forEach((c, i) => { x.fillStyle = COL[c]; roundRect(x, 470 + i * 46, 440, 38, 22, 4); x.fill(); });
}));

// turning Assam
save("turn", sheet(W, H, BG, x => {
  title(x, "Поворот Ассама");
  const S = 80, X = 264, Y = 110, at = grid(x, X, Y, S, 3, 3);
  const [cx, cy] = at(1, 1);
  assam(x, cx, cy, 1.8, "n");
  arrow(x, cx, cy - 46, cx, cy - S + 6, GOOD); arrow(x, cx + 34, cy, cx + S - 6, cy, GOOD); arrow(x, cx - 34, cy, cx - S + 6, cy, GOOD);
  no(x, cx, cy + S * .75, 18);
  text(x, "прямо", cx, Y - 18, { font: UIB(16), color: GOOD });
  text(x, "90° вправо", X + 3 * S + 60, cy + 6, { font: UIB(16), color: GOOD });
  text(x, "90° влево", X - 64, cy + 6, { font: UIB(16), color: GOOD });
  text(x, "назад — нельзя", cx, Y + 3 * S + 34, { font: UIB(16), color: BAD });
  text(x, "Поворачивают до броска кубика.", W / 2, 490, { font: UI(16), color: MUTED });
}));

// the move with a turn at the edge
const ROLL = 3;
save("move", sheet(W, H, BG, x => {
  title(x, `Перемещение: выпало ${ROLL} тапка`);
  const S = 78, X = 90, Y = 95, at = grid(x, X, Y, S, 4, 4);
  // Assam on (1, 1) facing west: 1 step to (1, 0), the edge arrow takes him to (2, 0), then east (2, 1), (2, 2)
  x.globalAlpha = .4; assam(x, ...at(1, 1), 1.2, "w"); x.globalAlpha = 1;
  const path = [[1, 1], [1, 0], [2, 0], [2, 1]];
  const p = path.map(q => at(...q));
  arrow(x, p[0][0] - 10, p[0][1], p[1][0] + 10, p[1][1], ACCENT);
  // the edge arrow: a loop outside the board
  x.strokeStyle = "#1F6FB2"; x.lineWidth = 5; x.beginPath(); x.arc(X - 8, (p[1][1] + p[2][1]) / 2, S / 2, Math.PI / 2, Math.PI * 1.5, false); x.stroke();
  arrow(x, X - 8, p[2][1], X + 4, p[2][1], "#1F6FB2");
  arrow(x, p[2][0] + 10, p[2][1], p[3][0] - 10, p[3][1], ACCENT);
  assam(x, p[3][0], p[3][1], 1.2, "e");
  [[p[1], 1], [p[2], 2], [p[3], 3]].forEach(([q, n]) => { x.fillStyle = "#fff"; x.beginPath(); x.arc(q[0] + 26, q[1] + 26, 11, 0, Math.PI * 2); x.fill(); text(x, String(n), q[0] + 26, q[1] + 32, { font: UIB(15), color: INK }); });
  text(x, "Если Ассам выходит за край, он разворачивается по стрелке и идёт дальше.", 580, 160, { font: UI(17), color: INK, maxW: 300, lh: 22 });
  text(x, "Стрелка — не клетка: шаги считают только по клеткам.", 580, 260, { font: UIB(17), color: "#1F6FB2", maxW: 300, lh: 22 });
  text(x, "Раскладка стрелок — как на краю вашего поля.", W / 2, 480, { font: UI(15), color: MUTED });
}));

// paying: a group of blue cells
const GROUP = [[1, 1], [1, 2], [2, 2], [2, 3], [3, 3]];
save("pay", sheet(W, H, BG, x => {
  title(x, "Плата за чужой ковёр");
  const S = 56, X = 80, Y = 100, at = grid(x, X, Y, S, 5, 5);
  carpet(x, X, Y, S, 1, 1, 1, 2, "blue"); carpet(x, X, Y, S, 2, 2, 2, 3, "blue"); carpet(x, X, Y, S, 3, 3, 4, 3, "blue"); carpet(x, X, Y, S, 4, 3, 4, 4, "red");
  carpet(x, X, Y, S, 0, 3, 0, 4, "yellow"); carpet(x, X, Y, S, 3, 1, 4, 1, "blue"); carpet(x, X, Y, S, 2, 0, 3, 0, "brown");
  GROUP.forEach(([r, c], i) => { const [cx, cy] = at(r, c); x.fillStyle = "#fff"; x.beginPath(); x.arc(cx + 18, cy + 15, 11, 0, Math.PI * 2); x.fill(); text(x, String(i + 1), cx + 18, cy + 21, { font: UIB(14), color: INK }); });
  assam(x, ...at(1, 1), 1.1, "e");
  const [ax, ay] = at(3, 1); no(x, ax + 14, ay - 14, 11);
  text(x, `Группа — ${GROUP.length} клеток`, 560, 140, { font: UIB(20), color: INK });
  text(x, "синие клетки, соединённые сторонами цепочкой от клетки Ассама; считают верхние ковры", 560, 175, { font: UI(15), color: INK, maxW: 280, lh: 19 });
  for (let i = 0; i < GROUP.length; i++) coin(x, 480 + i * 38, 270, 1);
  text(x, `платите владельцу ${GROUP.length} дирхамов`, 560, 320, { font: UIB(17), color: ACCENT });
  text(x, "синий ковёр слева касается группы только углом — не в ней; нижняя половина синего ковра под красным — тоже", 560, 380, { font: UI(15), color: MUTED, maxW: 280, lh: 19 });
}));

// where a carpet goes: 12 positions around Assam's cell
save("place", sheet(W, H, BG, x => {
  title(x, "Куда положить ковёр");
  const S = 30, r = 2, c = 2;
  const sides = [["сверху", [[r - 1, c, r - 2, c], [r - 1, c, r - 1, c - 1], [r - 1, c, r - 1, c + 1]]], ["справа", [[r, c + 1, r, c + 2], [r, c + 1, r - 1, c + 1], [r, c + 1, r + 1, c + 1]]],
    ["снизу", [[r + 1, c, r + 2, c], [r + 1, c, r + 1, c - 1], [r + 1, c, r + 1, c + 1]]], ["слева", [[r, c - 1, r, c - 2], [r, c - 1, r - 1, c - 1], [r, c - 1, r + 1, c - 1]]]];
  sides.forEach(([name, pos], i) => pos.forEach((q, j) => {
    const X = 40 + j * 236, Y = 82 + i * 98;
    if (j === 0) text(x, name, 22, Y + 52, { font: UIB(14), color: INK, align: "left" });
    const at = grid(x, X + 40, Y, S - 14 > 0 ? 16 : S, 5, 5);
    carpet(x, X + 40, Y, 16, q[0], q[1], q[2], q[3], "yellow", { outline: GOOD });
    assam(x, ...at(r, c), .45, "n");
  }));
  text(x, "12 положений: по 3 у каждой из четырёх сторон клетки Ассама.", W / 2, 492, { font: UI(16), color: INK });
}));

// covering
save("cover", sheet(W, H, BG, x => {
  title(x, "Что можно накрыть");
  const S = 44;
  const cases = [
    { t: "две пустые клетки", ok: true, base: [], top: [0, 0, 0, 1] },
    { t: "пустая и половина ковра", ok: true, base: [[0, 1, 0, 2, "blue"]], top: [0, 0, 0, 1] },
    { t: "половины двух ковров", ok: true, base: [[0, 0, 1, 0, "red"], [0, 1, 1, 1, "red"]], top: [0, 0, 0, 1] },
    { t: "целиком ковёр противника", ok: false, base: [[0, 0, 0, 1, "blue"]], top: [0, 0, 0, 1] },
  ];
  cases.forEach((k, i) => {
    const X = 40 + i * 182, Y = 140;
    grid(x, X, Y, S, 2, 3);
    k.base.forEach(([a, b, a2, b2, col]) => carpet(x, X, Y, S, a, b, a2, b2, col));
    const [a, b, a2, b2] = k.top; x.save(); x.translate(-6, -10); carpet(x, X, Y, S, a, b, a2, b2, "yellow", { outline: k.ok ? GOOD : BAD }); x.restore();
    (k.ok ? ok : no)(x, X + 66, Y + 2 * S + 40, 16);
    text(x, k.t, X + 66, Y + 2 * S + 84, { font: UIB(15), color: INK, maxW: 160, lh: 19 });
  });
  text(x, "Полностью закрыть ковёр противника можно только двумя коврами.", W / 2, 460, { font: UI(16), color: MUTED });
}));

// the score
const HALVES = 14, COINS = 23;
save("score", sheet(W, H, BG, x => {
  title(x, "Подсчёт очков");
  text(x, "видимые половины ваших ковров", 150, 160, { font: UI(22), color: INK, align: "left" });
  text(x, `+${HALVES}`, 620, 160, { font: UIB(24), color: INK });
  text(x, "дирхамы", 150, 230, { font: UI(22), color: INK, align: "left" });
  text(x, `+${COINS}`, 620, 230, { font: UIB(24), color: INK });
  tag(x, `Итого ${HALVES + COINS}`, 590, 310, { size: 26, bg: ACCENT });
  text(x, "Ничья: побеждает тот, у кого больше дирхамов.", W / 2, 440, { font: UI(17), color: MUTED });
}));

// two players
save("duo", sheet(W, H, BG, x => {
  title(x, "Вдвоём");
  const stack = (X, a, b, who) => {
    for (let i = 0; i < 8; i++) { x.fillStyle = COL[i % 3 === 0 ? b : a]; roundRect(x, X, 330 - i * 22, 140, 30, 5); x.fill(); x.strokeStyle = "rgba(0,0,0,.25)"; x.lineWidth = 1.5; x.stroke(); }
    text(x, who, X + 70, 400, { font: UIB(18), color: INK });
    text(x, `24 ковра: 12 + 12`, X + 70, 428, { font: UI(16), color: MUTED });
  };
  stack(150, "red", "yellow", "первый игрок"); stack(470, "blue", "brown", "второй игрок");
  arrow(x, 220, 155, 300, 110, ACCENT); text(x, "в ход — верхний ковёр", 384, 100, { font: UIB(16), color: ACCENT });
  text(x, "Свои ковры тщательно перемешайте и сложите в одну стопку.", W / 2, 480, { font: UI(16), color: MUTED });
}));
console.log("score", HALVES + COINS, "group", GROUP.length);
