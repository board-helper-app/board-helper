// Our own diagrams for «Тиуанако» (Tiwanaku) and the square cover.
// The cover is cut from the front of the Russian rulebook (sources/tiwanaku-pages/page-01.png: the box art and the
// Russian logo). Every number drawn comes from the Russian rulebook: crop levels (p. 5), offerings 0/1/3/6/10 (p. 5),
// regions of 1–5 sites and the separation rule (p. 6), the colours of the Quechua and the automa (pp. 2, 8–9).
// The example field is solved here by the two rules, so it never breaks them (checked below).
// Run: node scripts/assets/tiwanaku-compose.mjs [name…]
import fs from "node:fs";
import path from "node:path";
import { root, src, createCanvas, loadImage, sheet, text, tag, roundRect, arrow, saver, UI, UIB, DISP, INK, MUTED } from "./compose-kit.mjs";

const save = saver(path.join(root, "app", "games", "tiwanaku-art"));
const W = 720, BG = "#F6F1E2", GRID = "#E3DCC6", EMPTY = "#EEE8D6";
const BAD = "#D2453B", GOOD = "#2E9E5B", GOLD = "#D9A520", RED = "#B8322A";
// terrain: земля, песок, трава, горы (p. 2)
const TER = { L: ["#A58A78", "земля"], S: ["#EDD597", "песок"], G: ["#A9CF82", "трава"], M: ["#A8C9E0", "горы"] };
// crops by level (p. 5): батат 1, мята 2, чили 3, кукуруза 4, киноа 5
const CROP = { 1: ["#6E4630", "батат"], 2: ["#2F9A5A", "мята"], 3: ["#C8342C", "чили"], 4: ["#E7B41E", "кукуруза"], 5: ["#7B3FA0", "киноа"] };
// figures (p. 2): the Quechua green, blue, white, brown; the automa yellow and purple
const FIG = { green: "#8CC584", blue: "#3D5A80", white: "#F4F4F0", brown: "#8B6A4E", yellow: "#E9D94A", purple: "#9A6BBE" };

const title = (x, s, y = 38) => text(x, s, W / 2, y, { font: DISP(21), color: INK });
const note = (x, s, X, Y, o = {}) => text(x, s, X, Y, Object.assign({ font: UI(o.size || 17), color: MUTED, maxW: o.maxW || 640, lh: (o.size || 17) * 1.3 }, o));

// the example field: 5 × 5, found by a search so that the crops fit both rules
const FIELD = ["LMMLL", "LMMLL", "SSMLM", "SGGGS", "LGGSS"].map(r => r.split(""));
const N = 5;
function regions() {
  const id = FIELD.map(r => r.map(() => -1)), list = [];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (id[r][c] < 0) {
    const t = FIELD[r][c], cells = [], st = [[r, c]]; id[r][c] = list.length;
    while (st.length) { const [a, b] = st.pop(); cells.push([a, b]); for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = a + da, q = b + db; if (p >= 0 && q >= 0 && p < N && q < N && id[p][q] < 0 && FIELD[p][q] === t) { id[p][q] = list.length; st.push([p, q]); } } }
    list.push(cells);
  }
  return { id, list };
}
// the crops by the two rules of p. 6 (backtracking); throws if the field breaks a rule
function solve() {
  const { id, list } = regions();
  for (const cells of list) if (cells.length > 5) throw new Error("region over 5");
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [dr, dc] of [[1, 1], [1, -1]]) {
    const p = r + dr, q = c + dc;
    if (p < N && q >= 0 && q < N && FIELD[p][q] === FIELD[r][c] && id[p][q] !== id[r][c]) throw new Error("regions of one terrain touch at a corner");
  }
  const crop = FIELD.map(r => r.map(() => 0)), order = [];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) order.push([r, c]);
  const ok = (r, c, v) => {
    for (const [a, b] of list[id[r][c]]) if (crop[a][b] === v) return false;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const p = r + dr, q = c + dc; if ((dr || dc) && p >= 0 && q >= 0 && p < N && q < N && crop[p][q] === v) return false; }
    return true;
  };
  const go = i => {
    if (i === order.length) return true;
    const [r, c] = order[i], size = list[id[r][c]].length;
    for (let v = size; v >= 1; v--) if (ok(r, c, v)) { crop[r][c] = v; if (go(i + 1)) return true; crop[r][c] = 0; }
    return false;
  };
  if (!go(0)) throw new Error("no crops fit the two rules");
  return crop;
}
const CROPS = solve();

function tile(x, X, Y, s, t, o = {}) {
  x.fillStyle = t ? TER[t][0] : EMPTY; roundRect(x, X + 2, Y + 2, s - 4, s - 4, s * .12); x.fill();
  if (o.hi) { x.strokeStyle = o.hi; x.lineWidth = 4; roundRect(x, X + 2, Y + 2, s - 4, s - 4, s * .12); x.stroke(); }
}
function crop(x, X, Y, r, v, o = {}) {
  x.globalAlpha = o.ghost ? .35 : 1;
  x.fillStyle = CROP[v][0]; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = Math.max(1.5, r * .1);
  for (const k of [.68, .4]) { x.beginPath(); x.arc(X, Y, r * k, 0, Math.PI * 2); x.stroke(); }
  if (!o.bare) { x.fillStyle = "#fff"; x.font = UIB(r * .9); x.textAlign = "center"; x.fillText(String(v), X, Y + r * .32); }
  x.globalAlpha = 1;
}
// a Quechua: a meeple
function meeple(x, X, Y, s, color, o = {}) {
  x.globalAlpha = o.ghost ? .4 : 1;
  const h = s, w = s * .86;
  x.fillStyle = color; x.strokeStyle = o.stroke || "#2B2B2B"; x.lineWidth = Math.max(1.5, s * .06);
  x.beginPath(); x.arc(X, Y - h * .3, h * .18, 0, Math.PI * 2); x.fill(); x.stroke();
  x.beginPath();
  x.moveTo(X - w * .2, Y - h * .14); x.lineTo(X - w * .48, Y - h * .02); x.lineTo(X - w * .42, Y + h * .1); x.lineTo(X - w * .2, Y + h * .04);
  x.lineTo(X - w * .3, Y + h * .45); x.lineTo(X - w * .06, Y + h * .45); x.lineTo(X, Y + h * .24); x.lineTo(X + w * .06, Y + h * .45);
  x.lineTo(X + w * .3, Y + h * .45); x.lineTo(X + w * .2, Y + h * .04); x.lineTo(X + w * .42, Y + h * .1); x.lineTo(X + w * .48, Y - h * .02);
  x.lineTo(X + w * .2, Y - h * .14); x.closePath(); x.fill(); x.stroke();
  x.globalAlpha = 1;
}
// a field: rows of terrain letters (or "." for an empty site), crops by level
function field(x, X, Y, s, rows, crops = null) {
  rows.forEach((row, r) => row.forEach((t, c) => {
    tile(x, X + c * s, Y + r * s, s, t === "." ? null : t);
    const v = crops && crops[r] && crops[r][c];
    if (v && t !== ".") crop(x, X + c * s + s / 2, Y + r * s + s / 2, s * .3, v);
  }));
}
const centre = (X, Y, s, r, c) => [X + c * s + s / 2, Y + r * s + s / 2];
function cross(x, X, Y, r) {
  x.fillStyle = BAD; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "#fff"; x.lineWidth = r * .28; x.lineCap = "round";
  x.beginPath(); x.moveTo(X - r * .45, Y - r * .45); x.lineTo(X + r * .45, Y + r * .45); x.moveTo(X + r * .45, Y - r * .45); x.lineTo(X - r * .45, Y + r * .45); x.stroke();
}
function check(x, X, Y, r) {
  x.fillStyle = GOOD; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "#fff"; x.lineWidth = r * .28; x.lineCap = "round";
  x.beginPath(); x.moveTo(X - r * .5, Y); x.lineTo(X - r * .1, Y + r * .4); x.lineTo(X + r * .5, Y - r * .4); x.stroke();
}
// a coordinate: a natural element on red, an animal on white (simple marks, not the board's drawings)
function element(x, X, Y, r, k) {
  x.fillStyle = RED; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "#fff"; x.fillStyle = "#fff"; x.lineWidth = r * .14; x.lineCap = "round";
  const q = r * .5;
  if (k === 0) { x.beginPath(); x.arc(X, Y, q * .55, 0, Math.PI * 2); x.fill(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; x.beginPath(); x.moveTo(X + Math.cos(a) * q * .8, Y + Math.sin(a) * q * .8); x.lineTo(X + Math.cos(a) * q * 1.2, Y + Math.sin(a) * q * 1.2); x.stroke(); } }
  if (k === 1) { x.beginPath(); x.moveTo(X, Y - q * 1.1); x.quadraticCurveTo(X + q, Y + q * .2, X, Y + q); x.quadraticCurveTo(X - q, Y + q * .2, X, Y - q * 1.1); x.fill(); }
  if (k === 2) { x.beginPath(); x.moveTo(X, Y - q * 1.1); x.quadraticCurveTo(X + q * 1.1, Y + q * .3, X, Y + q); x.quadraticCurveTo(X - q * 1.1, Y + q * .3, X - q * .2, Y - q * .3); x.quadraticCurveTo(X - q * .1, Y + q * .1, X, Y - q * 1.1); x.fill(); }
  if (k === 3) for (const dy of [-.45, .35]) { x.beginPath(); x.moveTo(X - q, Y + dy * q); x.quadraticCurveTo(X - q / 2, Y + (dy - .5) * q, X, Y + dy * q); x.quadraticCurveTo(X + q / 2, Y + (dy + .5) * q, X + q, Y + dy * q); x.stroke(); }
  if (k === 4) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? q * .45 : q * 1.05; x.lineTo(X + Math.cos(a) * rr, Y + Math.sin(a) * rr); } x.closePath(); x.fill(); }
}
function animal(x, X, Y, r, k) {
  x.fillStyle = "#fff"; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#C9BFA8"; x.lineWidth = 2; x.stroke();
  x.strokeStyle = "#5A4636"; x.fillStyle = "#5A4636"; x.lineWidth = r * .14; x.lineCap = "round";
  const q = r * .5;
  if (k === 0) { x.beginPath(); x.moveTo(X - q, Y); x.quadraticCurveTo(X - q / 2, Y - q * .8, X, Y); x.quadraticCurveTo(X + q / 2, Y - q * .8, X + q, Y); x.stroke(); }
  if (k === 1) { x.beginPath(); x.ellipse(X - q * .15, Y, q * .75, q * .45, 0, 0, Math.PI * 2); x.fill(); x.beginPath(); x.moveTo(X + q * .5, Y); x.lineTo(X + q * 1.05, Y - q * .45); x.lineTo(X + q * 1.05, Y + q * .45); x.closePath(); x.fill(); }
  if (k === 2) { x.beginPath(); x.moveTo(X - q, Y); for (let i = 1; i <= 8; i++) x.lineTo(X - q + i * q / 4, Y + Math.sin(i * Math.PI / 2) * q * .45); x.stroke(); }
  if (k === 3) { x.beginPath(); x.ellipse(X, Y + q * .35, q * .45, q * .35, 0, 0, Math.PI * 2); x.fill(); for (const [dx, dy] of [[-.6, -.2], [-.22, -.6], [.22, -.6], [.6, -.2]]) { x.beginPath(); x.arc(X + dx * q, Y + dy * q, q * .18, 0, Math.PI * 2); x.fill(); } }
  if (k === 4) { for (const s of [-1, 1]) { x.beginPath(); x.ellipse(X + s * q * .45, Y - q * .25, q * .4, q * .3, 0, 0, Math.PI * 2); x.fill(); x.beginPath(); x.ellipse(X + s * q * .35, Y + q * .35, q * .28, q * .22, 0, 0, Math.PI * 2); x.fill(); } }
}
// the Pachamama wheel, simplified: a gold disc with the gold arrow, the white pointer and two windows
function wheel(x, X, Y, R, o = {}) {
  x.fillStyle = "#E2B648"; x.beginPath(); x.arc(X, Y, R, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "#9C7420"; x.lineWidth = 4; x.stroke();
  x.strokeStyle = "rgba(156,116,32,.5)"; x.lineWidth = 2; for (const k of [.78, .5]) { x.beginPath(); x.arc(X, Y, R * k, 0, Math.PI * 2); x.stroke(); }
  // the gold arrow at the top, the white pointer at the bottom
  x.fillStyle = "#F7D56A"; x.strokeStyle = "#9C7420"; x.lineWidth = 2.5;
  x.beginPath(); x.moveTo(X, Y - R * .55); x.lineTo(X - R * .13, Y - R * .8); x.lineTo(X + R * .13, Y - R * .8); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = "#fff"; x.beginPath(); x.moveTo(X, Y + R * .55); x.lineTo(X - R * .11, Y + R * .78); x.lineTo(X + R * .11, Y + R * .78); x.closePath(); x.fill(); x.stroke();
  // the windows: discovery (terrain) on the left, prediction (crop) on the right
  const win = (cx, open, draw) => {
    x.fillStyle = open ? "#fff" : "#8A6418"; roundRect(x, cx - R * .17, Y - R * .17, R * .34, R * .34, R * .06); x.fill();
    x.strokeStyle = "#5C430F"; x.lineWidth = 3; roundRect(x, cx - R * .17, Y - R * .17, R * .34, R * .34, R * .06); x.stroke();
    if (open) draw(cx);
  };
  win(X - R * .3, o.discovery, cx => tile(x, cx - R * .13, Y - R * .13, R * .26, o.discovery));
  win(X + R * .3, o.prediction, cx => crop(x, cx, Y, R * .11, o.prediction, { bare: true }));
  x.fillStyle = "#6E4F12"; x.beginPath(); x.arc(X, Y, R * .07, 0, Math.PI * 2); x.fill();
}
// the diversity board, simplified: four columns of cells, bottom to top; marks: { col: level } per colour
function diversity(x, X, Y, cw, ch, levels, marks) {
  const cols = ["L", "S", "G", "M"];
  cols.forEach((t, i) => {
    const cx = X + i * (cw + 14);
    x.fillStyle = TER[t][0]; roundRect(x, cx, Y + levels * ch + 8, cw, 30, 8); x.fill();
    text(x, TER[t][1], cx + cw / 2, Y + levels * ch + 29, { font: UIB(15), color: INK });
    for (let l = 0; l < levels; l++) { x.fillStyle = l % 2 ? "#F1EBD8" : "#E8E0C8"; roundRect(x, cx, Y + (levels - 1 - l) * ch, cw, ch - 4, 6); x.fill(); }
  });
  for (const { color, at } of marks) at.forEach((l, i) => {
    if (l === null) return;
    const cx = X + i * (cw + 14) + cw / 2, cy = Y + (levels - 1 - l) * ch + (ch - 4) / 2;
    x.fillStyle = color; x.beginPath(); x.arc(cx, cy, Math.min(cw, ch) * .32, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#2B2B2B"; x.lineWidth = 2; x.stroke();
  });
  return i => X + i * (cw + 14) + cw / 2;
}
function chip(x, X, Y, r, v) {
  x.fillStyle = CROP[v][0]; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 3; x.stroke();
  x.fillStyle = "#fff"; x.beginPath(); x.arc(X, Y, r * .32, 0, Math.PI * 2); x.fill();
}
function terrainCard(x, X, Y, s, t) { x.fillStyle = TER[t][0]; roundRect(x, X, Y, s, s, s * .14); x.fill(); x.strokeStyle = "rgba(0,0,0,.18)"; x.lineWidth = 2; roundRect(x, X, Y, s, s, s * .14); x.stroke(); }

const H = (key, h, draw) => () => save(key, sheet(W, h, BG, draw), 80);
const jobs = {
  async cover() {
    const img = await loadImage(fs.readFileSync(src("tiwanaku-pages/page-01.png")));
    const k = img.width / 1000, c = createCanvas(512, 512);
    c.getContext("2d").drawImage(img, 488 * k, 440 * k, 512 * k, 512 * k, 0, 0, 512, 512);
    fs.writeFileSync(path.join(root, "app", "games", "covers", "tiwanaku.webp"), c.toBuffer("image/webp", 80)); console.log("covers/tiwanaku 512x512");
  },
  setup: H("setup", 460, x => {
    title(x, "Подготовка: поле, поле разнообразия и колесо");
    const s = 52, X = 40, Y = 80;
    // the board: start tiles with crops as the scenario's back shows, the rest empty
    const start = [[0, 4], [2, 1], [3, 3], [4, 0]];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
      const on = start.some(([a, b]) => a === r && b === c);
      tile(x, X + c * s, Y + r * s, s, on ? FIELD[r][c] : null);
      if (on) crop(x, X + c * s + s / 2, Y + r * s + s / 2, s * .3, CROPS[r][c]);
    }
    for (let c = 0; c < 5; c++) element(x, X + c * s + s / 2, Y - 18, 13, c);
    for (let r = 0; r < 5; r++) animal(x, X - 18, Y + r * s + s / 2, 13, r);
    note(x, "Стартовые жетоны с культурами — по обороту диска", X + 130, Y + 5 * s + 30, { size: 15, maxW: 260 });
    // the diversity board with the stacks of terrain
    const dx = 360, dy = 74;
    x.fillStyle = "#EFE6CC"; roundRect(x, dx, dy, 320, 236, 14); x.fill();
    const col = diversity(x, dx + 16, dy + 44, 62, 24, 6, [{ color: FIG.green, at: [0, 0, 0, 0] }]);
    ["L", "S", "G", "M"].forEach((t, i) => { for (let k = 0; k < 3; k++) terrainCard(x, col(i) - 16 + k * 2, dy + 50 - k * 4, 32, t); });
    text(x, "Поле разнообразия и стопки местности", dx + 160, dy + 24, { font: UIB(14), color: INK });
    // the wheel and the crops
    wheel(x, 430, 380, 56);
    text(x, "окошки закрыты", 430, 452, { font: UI(14), color: MUTED });
    [1, 2, 3, 4, 5].forEach((v, i) => { for (let k = 0; k < 3; k++) crop(x, 540 + i * 34, 380 - k * 4, 15, v, { bare: true }); });
    text(x, "запас культур", 608, 452, { font: UI(14), color: MUTED });
  }),
  board: H("board", 420, x => {
    title(x, "Координаты участка: элемент и животное");
    const s = 58, X = 236, Y = 92;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) tile(x, X + c * s, Y + r * s, s, null, r === 2 && c === 3 ? { hi: "#E0603B" } : {});
    for (let c = 0; c < 5; c++) element(x, X + c * s + s / 2, Y - 22, 16, c);
    for (let r = 0; r < 5; r++) animal(x, X - 24, Y + r * s + s / 2, 16, r);
    const [cx, cy] = centre(X, Y, s, 2, 3);
    meeple(x, cx, cy, 36, FIG.green);
    x.strokeStyle = "#E0603B"; x.lineWidth = 3; x.setLineDash([6, 6]);
    x.beginPath(); x.moveTo(cx, Y - 6); x.lineTo(cx, cy - 22); x.moveTo(X - 6, cy); x.lineTo(cx - 22, cy); x.stroke(); x.setLineDash([]);
    note(x, "Природный элемент на красном фоне — над столбцом", 620, 130, { size: 15, maxW: 200, color: INK });
    note(x, "Животное на белом фоне — слева от ряда", 90, 230, { size: 15, maxW: 130, color: INK });
    note(x, "Эта пара — координаты для колеса Пачамамы", 620, 300, { size: 15, maxW: 200 });
  }),
  move: H("move", 420, x => {
    title(x, "Перемещение кечуа");
    const s = 62, X = 60, Y = 70;
    const rows = ["L.S..", "SSLGL", "..M..", "M....", "....."].map(r => r.split(""));
    const crops = [[1, 0, 2, 0, 0], [0, 2, 1, 0, 3], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]];
    field(x, X, Y, s, rows, crops);
    const at = (r, c) => centre(X, Y, s, r, c);
    // the Quechua starts on (1,0), goes right over the crop (1,1) to its own Quechua on (1,2), turns down there and
    // stops on (2,2): terrain without a crop
    meeple(x, ...at(1, 0), 34, FIG.green, { ghost: true });
    meeple(x, ...at(1, 2), 30, FIG.green);   // own: passed through, a turn allowed
    meeple(x, ...at(3, 2), 34, FIG.blue);    // an opponent: blocks the way down
    const p = [at(1, 0), at(1, 2), at(2, 2)];
    x.strokeStyle = "#E0603B"; x.lineWidth = 5; x.lineCap = "round";
    x.beginPath(); x.moveTo(p[0][0] + 18, p[0][1] - 20); x.lineTo(p[1][0], p[1][1] - 20); x.lineTo(p[1][0] + 20, p[1][1] - 20); x.stroke();
    arrow(x, p[1][0] + 20, p[1][1] - 20, p[2][0] + 20, p[2][1] - 6);
    meeple(x, ...at(2, 2), 34, FIG.green, { stroke: "#E0603B" });
    // forbidden: on to the opponent
    { const [c, d] = at(3, 2); cross(x, c + 22, d - 22, 12); }
    const tx = 420;
    note(x, "Идёт по прямой, на жетонах культур и через своих кечуа может повернуть", tx + 130, 100, { size: 15, maxW: 260, color: INK });
    note(x, "Встаёт на первом участке без культуры: здесь жетон местности", tx + 130, 196, { size: 15, maxW: 260, color: INK });
    note(x, "Чужого кечуа не пройти", tx + 130, 262, { size: 15, maxW: 260, color: INK });
    note(x, "Новый кечуа входит с края поля", tx + 130, 320, { size: 15, maxW: 260 });
  }),
  wheel: H("wheel", 420, x => {
    title(x, "Колесо Пачамамы");
    element(x, 110, 140, 28, 2); animal(x, 110, 220, 28, 3);
    text(x, "координаты участка", 110, 280, { font: UI(15), color: MUTED });
    arrow(x, 160, 180, 220, 180);
    wheel(x, 360, 210, 140, { discovery: "G", prediction: 3 });
    text(x, "золотая стрелка", 360, 58, { font: UIB(15), color: INK });
    text(x, "белый указатель", 360, 375, { font: UIB(15), color: INK });
    note(x, "Окошко открытия: местность", 600, 180, { size: 15, maxW: 200, color: INK });
    note(x, "Окошко предсказания: культура", 600, 240, { size: 15, maxW: 200, color: INK });
    note(x, "Закрывайте оба окошка после каждого взгляда", 600, 300, { size: 15, maxW: 200 });
  }),
  diversity: H("diversity", 420, x => {
    title(x, "Поле разнообразия: +2 ПО");
    const col = diversity(x, 90, 70, 80, 44, 6, [{ color: FIG.green, at: [2, 1, null, 0] }]);
    // the grass marker goes from level 1 to level 2, where the land marker stands: 2 markers on that level → 2 VP
    const cy = l => 70 + (6 - 1 - l) * 44 + 20;
    x.globalAlpha = .35; x.fillStyle = FIG.green; x.beginPath(); x.arc(col(2), cy(1), 14, 0, Math.PI * 2); x.fill(); x.globalAlpha = 1;
    x.fillStyle = FIG.green; x.beginPath(); x.arc(col(2), cy(2), 14, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#2B2B2B"; x.lineWidth = 2; x.stroke();
    arrow(x, col(2) + 26, cy(1), col(2) + 26, cy(2) + 6);
    x.strokeStyle = GOLD; x.lineWidth = 3; x.setLineDash([8, 6]); x.beginPath(); x.moveTo(col(0) - 50, cy(2)); x.lineTo(col(3) + 50, cy(2)); x.stroke(); x.setLineDash([]);
    note(x, "Открыта трава: маркер травы поднимается на 1 ячейку. На этом уровне 2 ваших маркера — 2 ПО.", 590, 150, { size: 15, maxW: 230, color: INK });
    note(x, "Маркер уже наверху и подняться не может — 1 ПО.", 590, 290, { size: 15, maxW: 230 });
  }),
  crops: H("crops", 300, x => {
    title(x, "Ценность культур");
    [1, 2, 3, 4, 5].forEach((v, i) => {
      const X = 92 + i * 134;
      crop(x, X, 140, 44, v);
      text(x, CROP[v][1], X, 222, { font: UIB(18), color: INK });
      text(x, `уровень ${v}`, X, 248, { font: UI(15), color: MUTED });
    });
  }),
  regions: H("regions", 420, x => {
    title(x, "Регион из N участков: культуры от 1 до N");
    const s = 44;
    const shapes = [
      { t: "M", cells: [[0, 0]], X: 30 },
      { t: "S", cells: [[0, 0], [0, 1]], X: 110 },
      { t: "G", cells: [[0, 0], [1, 0], [1, 1]], X: 236 },
      { t: "L", cells: [[0, 0], [0, 1], [0, 2], [1, 1]], X: 356 },
      { t: "M", cells: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]], X: 542 },
    ];
    // crops placed so that equal crops inside a shape never touch (they are all different anyway)
    const lv = [[1], [2, 1], [3, 1, 2], [1, 4, 2, 3], [5, 3, 1, 4, 2]];
    shapes.forEach((sh, i) => {
      const Y = 110;
      sh.cells.forEach(([r, c], k) => { tile(x, sh.X + c * s, Y + r * s, s, sh.t); crop(x, sh.X + c * s + s / 2, Y + r * s + s / 2, s * .3, lv[i][k]); });
      text(x, `${sh.cells.length} ${["участок", "участка", "участка", "участка", "участков"][i]}`, sh.X + (Math.max(...sh.cells.map(c => c[1])) + 1) * s / 2, 280, { font: UIB(15), color: INK });
    });
    note(x, "Регион — от 1 до 5 жетонов местности одного типа, соседних по сторонам. Форма бывает разной. Киноа (5) растёт только в регионе из 5 участков.", 360, 330, { size: 16, maxW: 640, color: INK });
  }),
  separation: H("separation", 400, x => {
    title(x, "Так не бывает никогда");
    const s = 54;
    // equal crops touching at a corner, and side by side
    field(x, 40, 90, s, [["L", "S"], ["G", "L"]], [[2, 0], [0, 2]]);
    cross(x, 40 + s, 90 + s, 16);
    text(x, "одинаковые культуры углами", 40 + s, 230, { font: UI(15), color: INK, maxW: 180 });
    field(x, 250, 90, s, [["S", "M"]], [[4, 4]]);
    cross(x, 250 + s, 90 + s / 2, 16);
    text(x, "одинаковые культуры сторонами", 250 + s, 230, { font: UI(15), color: INK, maxW: 180 });
    // two grass regions touching at a corner
    field(x, 470, 90, s, [["G", "S"], ["M", "G"]]);
    cross(x, 470 + s, 90 + s, 16);
    text(x, "два региона травы углами", 470 + s, 230, { font: UI(15), color: INK, maxW: 180 });
    note(x, "Одинаковые культуры не касаются даже на разной местности. Регионы одного типа местности не касаются даже углами.", 360, 310, { size: 16, maxW: 640, color: INK });
  }),
  offering: H("offering", 340, x => {
    title(x, "Подношение: разные фишки — очки");
    const pts = [0, 1, 3, 6, 10];
    pts.forEach((p, i) => {
      const X = 80 + i * 140;
      for (let k = 0; k <= i; k++) chip(x, X - i * 12 + k * 24, 130 - (k % 2) * 10, 20, k + 1);
      text(x, `${i + 1} ${["фишка", "фишки", "фишки", "фишки", "фишек"][i]}`, X, 200, { font: UIB(16), color: INK });
      tag(x, `${p} ПО`, X, 246, { size: 20, bg: GOLD, color: INK });
    });
    note(x, "Фишек одного типа у игрока не больше одной", 360, 312, { size: 16 });
  }),
  end: H("end", 380, x => {
    title(x, "Конец: финальные предсказания по кругу");
    const cx = 220, cy = 210, R = 110, cols = [FIG.green, FIG.blue, FIG.white, FIG.brown];
    x.strokeStyle = "#C9BFA8"; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.stroke();
    arrow(x, cx + R * Math.cos(-.3), cy + R * Math.sin(-.3), cx + R * Math.cos(.25), cy + R * Math.sin(.25), "#8A7A60");
    cols.forEach((c, i) => { const a = -Math.PI / 2 + i * Math.PI / 2; meeple(x, cx + R * Math.cos(a), cy + R * Math.sin(a), 44, c); });
    terrainCard(x, cx - 26, cy - 26, 52, "S"); text(x, "последний", cx, cy + 50, { font: UI(13), color: MUTED });
    tag(x, "1 кечуа — предсказание", 540, 140, { size: 17, bg: GOOD });
    tag(x, "или пас", 540, 200, { size: 17, bg: "#8A7A60" });
    tag(x, "ошибка — тоже пас", 540, 260, { size: 17, bg: BAD });
    note(x, "Пока все не спасуют. Потом последнее подношение.", 540, 320, { size: 15, maxW: 300 });
  }),
  automa: H("automa", 420, x => {
    title(x, "Одиночная игра: ход автомы");
    const s = 58, X = 40, Y = 80;
    const rows = ["SSG..", "MS.GG", "ML...", "GGL..", "....."].map(r => r.split(""));
    const crops = [[1, 0, 2, 0, 0], [3, 0, 0, 1, 0], [0, 2, 0, 0, 0], [0, 0, 3, 0, 0], [0, 0, 0, 0, 0]];
    field(x, X, Y, s, rows, crops);
    // the arrow on the terrain tile under the Quechua: purple, pointing right
    const [qx, qy] = centre(X, Y, s, 1, 1);
    meeple(x, qx - 12, qy, 30, FIG.green);
    x.strokeStyle = FIG.purple; x.fillStyle = FIG.purple; x.lineWidth = 4;
    x.beginPath(); x.moveTo(qx + 2, qy + 16); x.lineTo(qx + 20, qy + 16); x.stroke();
    x.beginPath(); x.moveTo(qx + 26, qy + 16); x.lineTo(qx + 17, qy + 10); x.lineTo(qx + 17, qy + 22); x.closePath(); x.fill();
    // the purple automa figure at (2,0) goes right in a straight line over the tiles, stops on the first empty site (2,2)
    const a = centre(X, Y, s, 2, 0), b = centre(X, Y, s, 2, 2);
    meeple(x, a[0], a[1], 32, FIG.purple, { ghost: true });
    arrow(x, a[0] + 18, a[1], b[0] - 18, b[1], FIG.purple);
    meeple(x, b[0], b[1], 32, FIG.purple);
    note(x, "Кечуа стоит на жетоне местности без культуры. Стрелка фиолетовая: идёт фиолетовая фигурка автомы, вправо.", 540, 110, { size: 15, maxW: 300, color: INK });
    note(x, "По прямой через что угодно, до первого пустого участка. За краем поля — по тропе.", 540, 220, { size: 15, maxW: 300, color: INK });
    note(x, "Там автома верно открывает местность и культуру и получает ПО.", 540, 320, { size: 15, maxW: 300 });
  }),
  // inline icons, 96 × 96 on transparent
  "ic-kechua": () => { const c = createCanvas(96, 96), x = c.getContext("2d"); meeple(x, 48, 50, 80, FIG.green); save("ic-kechua", c, 90); },
  "ic-wheel": () => { const c = createCanvas(96, 96), x = c.getContext("2d"); wheel(x, 48, 48, 44); save("ic-wheel", c, 90); },
  "ic-offering": () => { const c = createCanvas(96, 96), x = c.getContext("2d"); chip(x, 36, 56, 28, 3); chip(x, 60, 40, 28, 2); save("ic-offering", c, 90); },
  "ic-terrain": () => { const c = createCanvas(96, 96), x = c.getContext("2d"); terrainCard(x, 10, 10, 76, "G"); save("ic-terrain", c, 90); },
};
const only = process.argv.slice(2);
for (const [name, job] of Object.entries(jobs)) if (!only.length || only.includes(name)) await job();
