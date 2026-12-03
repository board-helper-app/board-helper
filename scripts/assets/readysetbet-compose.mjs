// Our own diagrams for «На старт, внимание, вскачь!» (Ready Set Bet) and the square cover.
// The cover is the front of the Russian rulebook (sources/readysetbet-pages/page-01.png, the same art as the box).
// Every number drawn comes from the Russian rulebook (pages 2–7): the betting board's multipliers and losses, the bonus
// moves, 14 cells and the finish (15), the red line after cell 9, the colours of the horses.
// Run: node scripts/assets/readysetbet-compose.mjs [name…]
import fs from "node:fs";
import path from "node:path";
import { root, src, createCanvas, loadImage, sheet, text, tag, roundRect, arrow, saver, UI, UIB, DISP, INK, MUTED } from "./compose-kit.mjs";

const save = saver(path.join(root, "app", "games", "readysetbet-art"));
const W = 720, BG = "#F7F0E1", FELT = "#2E6B47", FELT2 = "#24573A", LINE = "#E9DFC2", WOOD = "#8A5A36", WOOD2 = "#7A4E2E";
const GOOD = "#2E9E5B", BAD = "#D2453B", LOSS = "#D23A30", GOLD = "#F2C230";
const BLUE = "#2F78C8", ORANGE = "#E8892B", RED = "#D9455F", BLACK = "#2B2B2B";
const HORSES = ["2/3", "4", "5", "6", "7", "8", "9", "10", "11/12"];
const COLOR = { "2/3": BLUE, 4: BLUE, 5: ORANGE, 6: RED, 7: BLACK, 8: RED, 9: ORANGE, 10: BLUE, "11/12": BLUE };
const BONUS = { "2/3": 3, 4: 3, 5: 2, 6: 1, 7: 0, 8: 1, 9: 2, 10: 3, "11/12": 3 };
// the betting board, p. 3: show (2), place (2), win (3); [multiplier, loss in the red circle or 0]
const ROW = {
  outer: { show: [[4, 4], [4, 3]], place: [[5, 4], [5, 3]], win: [[7, 2], [8, 2], [9, 2]] },
  "4/10": { show: [[3, 1], [3, 0]], place: [[4, 1], [4, 0]], win: [[5, 1], [6, 0], [7, 0]] },
  "5/9": { show: [[2, 3], [2, 0]], place: [[2, 2], [3, 2]], win: [[4, 2], [4, 0], [5, 0]] },
  "6/8": { show: [[1, 2], [1, 0]], place: [[2, 5], [2, 4]], win: [[3, 2], [3, 1], [3, 0]] },
  7: { show: [[1, 3], [1, 1]], place: [[2, 6], [2, 5]], win: [[3, 4], [3, 3], [3, 2]] },
};
const rowOf = h => ROW[{ "2/3": "outer", "11/12": "outer", 4: "4/10", 10: "4/10", 5: "5/9", 9: "5/9", 6: "6/8", 8: "6/8", 7: 7 }[h]];
const cellsOf = h => { const r = rowOf(h); return [...r.show, ...r.place, ...r.win]; };
const title = (x, s, y = 40) => text(x, s, W / 2, y, { font: DISP(22), color: INK });
const note = (x, s, X, Y, o = {}) => text(x, s, X, Y, Object.assign({ font: UI(o.size || 17), color: MUTED, maxW: o.maxW || 300, lh: (o.size || 17) * 1.3 }, o));

// a horse: a disc of its colour with its number
function horse(x, X, Y, r, h, o = {}) {
  x.globalAlpha = o.ghost ? .35 : 1;
  x.fillStyle = COLOR[h]; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "#fff"; x.lineWidth = Math.max(2, r * .14); x.stroke();
  x.fillStyle = "#fff"; x.textAlign = "center"; const s = String(h).length > 2 ? r * .62 : r * .95; x.font = UIB(s); x.fillText(String(h), X, Y + s * .36);
  x.globalAlpha = 1;
}
// a betting token: a rounded square of the player's colour with its number
function token(x, X, Y, n, color, s = 34, o = {}) {
  x.globalAlpha = o.ghost ? .35 : 1;
  x.fillStyle = color; roundRect(x, X - s / 2, Y - s / 2, s, s, s * .22); x.fill();
  x.strokeStyle = o.stroke || "#fff"; x.lineWidth = Math.max(2, s * .08); roundRect(x, X - s / 2, Y - s / 2, s, s, s * .22); x.stroke();
  x.fillStyle = o.ink || "#fff"; x.textAlign = "center"; x.font = UIB(s * .58); x.fillText(String(n), X, Y + s * .21);
  x.globalAlpha = 1;
}
// a cell of the betting board: «7x» and the red circle of the loss
function cell(x, X, Y, w, h, [m, l], o = {}) {
  x.fillStyle = o.fill || FELT; roundRect(x, X, Y, w, h, 4); x.fill();
  x.strokeStyle = o.hi || LINE; x.lineWidth = o.hi ? 4 : 1.5; roundRect(x, X, Y, w, h, 4); x.stroke();
  const s = o.size || Math.min(h * .62, 24);
  x.fillStyle = o.dim ? "rgba(255,255,255,.35)" : "#FFF6D8"; x.font = UIB(s); x.textAlign = "center";
  x.fillText(m + "x", X + w * (o.tx || (l ? .4 : .5)), Y + h / 2 + s * .36);
  if (l) { const r = Math.max(7, Math.min(h * .2, 10)); x.fillStyle = LOSS; x.beginPath(); x.arc(X + w - r - 3, Y + h - r - 3, r, 0, Math.PI * 2); x.fill(); x.fillStyle = "#fff"; x.font = UIB(r * 1.15); x.fillText("−" + l, X + w - r - 3, Y + h - r - 3 + r * .42); }
}
function die(x, X, Y, s, n) {
  x.fillStyle = "#fff"; roundRect(x, X, Y, s, s, s * .18); x.fill(); x.strokeStyle = INK; x.lineWidth = 2.5; roundRect(x, X, Y, s, s, s * .18); x.stroke();
  const p = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] }[n];
  x.fillStyle = INK; for (const [c, r] of p) { x.beginPath(); x.arc(X + s * (.25 + c * .25), Y + s * (.25 + r * .25), s * .085, 0, Math.PI * 2); x.fill(); }
}
function chip(x, X, Y, r, label, fill, ink = "#fff") {
  x.fillStyle = fill; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "rgba(255,255,255,.85)"; x.lineWidth = r * .16; x.setLineDash([r * .32, r * .32]); x.beginPath(); x.arc(X, Y, r * .8, 0, Math.PI * 2); x.stroke(); x.setLineDash([]);
  x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 1.5; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.stroke();
  x.fillStyle = ink; x.font = UIB(r * .62); x.textAlign = "center"; x.fillText(label, X, Y + r * .22);
}
// a place token: an arrow pointing left with «1-е» and the bets it marks
function place(x, X, Y, w, h, n) {
  const fill = { 1: GOLD, 2: "#E8E8E8", 3: "#C99A4B" }[n], sub = { 1: "победа приз показ", 2: "приз показ", 3: "показ" }[n];
  x.fillStyle = fill; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + h * .6, Y - h / 2); x.lineTo(X + w, Y - h / 2); x.lineTo(X + w, Y + h / 2); x.lineTo(X + h * .6, Y + h / 2); x.closePath(); x.fill();
  x.strokeStyle = INK; x.lineWidth = 2; x.stroke();
  x.fillStyle = INK; x.textAlign = "left"; x.font = UIB(h * .42); x.fillText(n + "-е", X + h * .55, Y + h * .15);
  if (w > h * 2.4) { x.font = UI(h * .4); x.fillText(sub, X + h * 1.6, Y + h * .14); }
}
function cardBack(x, X, Y, w, h, label, fill = FELT2) {
  x.fillStyle = fill; roundRect(x, X, Y, w, h, 6); x.fill(); x.strokeStyle = GOLD; x.lineWidth = 2; roundRect(x, X + 4, Y + 4, w - 8, h - 8, 4); x.stroke();
  if (label) { x.fillStyle = GOLD; x.font = UIB(Math.min(14, w * .16)); x.textAlign = "center"; x.fillText(label, X + w / 2, Y + h / 2 + 5); }
}
// a prop bet card: horse a before horse (or group) b, multiplier and loss
function propCard(x, X, Y, w, h, a, b, m, l) {
  x.fillStyle = "#3D8A5C"; roundRect(x, X, Y, w, h, 6); x.fill(); x.strokeStyle = LINE; x.lineWidth = 1.5; roundRect(x, X, Y, w, h, 6); x.stroke();
  const r = Math.min(w * .14, h * .2), cy = Y + h * .34;
  if (a) {
    horse(x, X + w * .28, cy, r, a);
    x.fillStyle = "#fff"; x.font = UIB(r * 1.2); x.textAlign = "center"; x.fillText("›", X + w * .52, cy + r * .4);
    if (Array.isArray(b)) b.forEach((hb, i) => horse(x, X + w * .66 + i * r * .5, cy, r * .7, hb)); else horse(x, X + w * .74, cy, r, b);
  } else {
    for (const [cx, c] of [[.28, "#9BB8A6"], [.74, "#9BB8A6"]]) { x.fillStyle = c; x.beginPath(); x.arc(X + w * cx, cy, r, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = "#fff"; x.font = UIB(r * 1.2); x.textAlign = "center"; x.fillText("›", X + w * .52, cy + r * .4);
  }
  if (m) cell(x, X + w * .14, Y + h * .6, w * .72, h * .32, [m, l], { fill: FELT2 });
  else { x.fillStyle = FELT2; roundRect(x, X + w * .14, Y + h * .6, w * .72, h * .32, 4); x.fill(); }
}
function exoticCard(x, X, Y, w, h, name, m, l) {
  x.fillStyle = "#F4E6C4"; roundRect(x, X, Y, w, h, 6); x.fill(); x.strokeStyle = WOOD; x.lineWidth = 2; roundRect(x, X, Y, w, h, 6); x.stroke();
  x.fillStyle = INK; x.font = UIB(Math.min(15, w * .12)); x.textAlign = "center"; x.fillText(name, X + w / 2, Y + h * .26);
  cell(x, X + w * .2, Y + h * .34, w * .6, h * .28, [m, l], { size: Math.min(15, h * .16) });
  const cr = Math.min(w / 8, h * .1); for (let i = 0; i < 3; i++) { x.strokeStyle = WOOD; x.lineWidth = 2; x.beginPath(); x.arc(X + w * (.25 + i * .25), Y + h * .8, cr, 0, Math.PI * 2); x.stroke(); }
}
function vipCard(x, X, Y, w, h, o = {}) {
  if (o.back) { cardBack(x, X, Y, w, h, "VIP", "#5B2A86"); return; }
  x.fillStyle = "#FBF4FF"; roundRect(x, X, Y, w, h, 6); x.fill(); x.strokeStyle = "#5B2A86"; x.lineWidth = 3; roundRect(x, X, Y, w, h, 6); x.stroke();
  x.fillStyle = "#5B2A86"; x.font = UIB(Math.min(18, w * .2)); x.textAlign = "center"; x.fillText("VIP", X + w / 2, Y + h * .22);
  if (o.lines) o.lines.forEach((s, i) => { x.fillStyle = INK; x.font = UI(Math.min(14, w * .13)); x.fillText(s, X + w / 2, Y + h * .46 + i * 17); });
}
function check(x, X, Y, r, good) {
  x.fillStyle = good ? GOOD : BAD; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = r * .25; x.lineCap = "round"; x.beginPath();
  if (good) { x.moveTo(X - r * .45, Y); x.lineTo(X - r * .1, Y + r * .4); x.lineTo(X + r * .5, Y - r * .4); } else { const k = r * .4; x.moveTo(X - k, Y - k); x.lineTo(X + k, Y + k); x.moveTo(X + k, Y - k); x.lineTo(X - k, Y + k); }
  x.stroke();
}

// the race track: lanes of the given horses, bonus box, start gate (0), cells 1–14, finish (15); the red line after cell 9
function track(x, X, Y, list, o = {}) {
  const lh = o.lh || 34, cw = o.cw || 34, bw = o.bw ?? 26, gw = o.gw || 40, upto = o.upto ?? 15;
  const cx = i => i === 0 ? X + bw + gw / 2 : i <= 14 ? X + bw + gw + (i - 1) * cw + cw / 2 : X + bw + gw + 14 * cw + cw / 2 + 2;
  const right = upto >= 15 ? X + bw + gw + 14 * cw + cw + 4 : X + bw + gw + upto * cw;
  x.fillStyle = "#4A3020"; roundRect(x, X - 6, Y - 6, right - X + 12, list.length * lh + 12, 8); x.fill();
  list.forEach((h, k) => {
    const y = Y + k * lh;
    if (bw) { x.fillStyle = COLOR[h]; roundRect(x, X + 2, y + lh * .22, bw - 6, lh * .56, 4); x.fill(); x.fillStyle = "#fff"; x.font = UIB(lh * .38); x.textAlign = "center"; x.fillText(BONUS[h] ? "+" + BONUS[h] : "–", X + bw / 2 - 1, y + lh * .63); }
    x.fillStyle = "#3E9A5E"; x.fillRect(X + bw, y + 1, gw - 2, lh - 2);
    for (let i = 1; i <= Math.min(14, upto); i++) { x.fillStyle = (i + k) % 2 ? WOOD : WOOD2; x.fillRect(X + bw + gw + (i - 1) * cw, y + 1, cw - 2, lh - 2); }
    if (upto >= 15) { x.fillStyle = k % 2 ? "#3E9A5E" : "#2F8450"; x.fillRect(X + bw + gw + 14 * cw + 2, y + 1, cw, lh - 2); }
  });
  if (upto >= 15) { x.fillStyle = "#fff"; x.font = UIB(12); x.textAlign = "center"; "ФИНИШ".split("").forEach((ch, i) => x.fillText(ch, cx(15), Y + list.length * lh / 2 - 30 + i * 15)); }
  if (upto >= 10 && o.red !== false) { const rx = X + bw + gw + 9 * cw - 1; x.strokeStyle = "#E02424"; x.lineWidth = 4; x.beginPath(); x.moveTo(rx, Y - 4); x.lineTo(rx, Y + list.length * lh + 4); x.stroke(); }
  const pos = o.pos || {}, r = lh * .4;
  list.forEach((h, k) => { const p = pos[h] ?? 0; if (p >= 0) horse(x, cx(p), Y + k * lh + lh / 2, r, h, { ghost: o.ghost && o.ghost.includes(h) }); });
  return { cx, cy: k => Y + k * lh + lh / 2, lh, cw, right };
}
// a place token on its row, as on p. 6: the arrow points at the winning cells on its left — «1-е» after the row, «2-е» after ПРИЗ, «3-е» after ПОКАЗ
const placeOn = (x, R, h, n) => { const y = R.at[h + ":0"][1] + R.ch / 2; place(x, n === 1 ? R.right + 6 : R.at[h + ":" + (n === 2 ? 3 : 1)][0] + R.cw + 1, y, 58, 30, n); };
// the board rows of the given horses with their seven cells; returns the cell positions
function rows(x, X, Y, list, o = {}) {
  const cw = o.cw || 56, ch = o.ch || 30, gap = o.gap || 4, hw = o.hw || 40, heads = o.heads !== false;
  let y = Y;
  if (heads) {
    const hx = [[0, 2, "ПОКАЗ"], [2, 2, "ПРИЗ"], [4, 3, "ПОБЕДА"]];
    for (const [i, n, s] of hx) { x.fillStyle = FELT2; roundRect(x, X + i * (cw + gap), y, n * (cw + gap) - gap, 20, 4); x.fill(); x.fillStyle = "#FFF6D8"; x.font = UIB(13); x.textAlign = "center"; x.fillText(s, X + i * (cw + gap) + (n * (cw + gap) - gap) / 2, y + 15); }
    y += 26;
  }
  const at = {};
  list.forEach((h, k) => {
    const yy = y + k * (ch + gap);
    cellsOf(h).forEach((v, i) => { const xx = X + i * (cw + gap) + (i >= 2 ? 4 : 0) + (i >= 4 ? 4 : 0); cell(x, xx, yy, cw, ch, v, (o.style && o.style(h, i)) || {}); at[h + ":" + i] = [xx, yy]; });
    const r = Math.max(ch * .42, 12); horse(x, X + 7 * (cw + gap) + 12 + Math.max(hw / 2, r), yy + ch / 2, r, h);
  });
  return { at, cw, ch, right: X + 7 * (cw + gap) + 12 + 2 * Math.max(hw / 2, Math.max(ch * .42, 12)), y };
}

const H = (key, h, draw) => () => save(key, sheet(W, h, BG, draw), 80);
const jobs = {
  async cover() {
    const img = await loadImage(fs.readFileSync(src("readysetbet-pages/page-01.png")));
    const [x0, y0, x1, y1] = [210, 40, 1870, 1700], c = createCanvas(512, 512);
    c.getContext("2d").drawImage(img, x0, y0, x1 - x0, y1 - y0, 0, 0, 512, 512);
    fs.writeFileSync(path.join(root, "app", "games", "covers", "readysetbet.webp"), c.toBuffer("image/webp", 80)); console.log("covers/readysetbet 512x512");
  },
  board: H("board", 520, x => {
    title(x, "Поле ставок", 34);
    const X = 60, cw = 64, gap = 4;
    // prop deck + 5 prop cards
    const pw = 88, ph = 56; cardBack(x, X, 50, pw, ph, "условные");
    const props = [["2/3", "8", 4, 3], ["7", ["2/3", "4", "10", "11/12"], 2, 6], [], [], []];
    props.forEach((p, i) => propCard(x, X + (i + 1) * (pw + 12), 50, pw, ph, ...p));
    // the four colour cells
    const cc = [["Победа синей", BLUE, [5, 1]], ["Победа оранжевой", ORANGE, [3, 1]], ["Победа красной", RED, [2, 1]], ["Лошадь 7 на 5-м месте и ниже", BLACK, [4, 0]]];
    cc.forEach(([s, col, v], i) => { const xx = X + i * 152, w = 144; x.fillStyle = col; roundRect(x, xx, 116, w, 40, 5); x.fill(); x.fillStyle = "#fff"; x.font = UIB(i === 3 ? 10 : 11); x.textAlign = "center"; x.fillText(i === 3 ? "Лошадь 7: 5-е место и ниже" : s, xx + w / 2, 129); cell(x, xx + w / 2 - 30, 133, 60, 20, v, { fill: "rgba(0,0,0,.25)", size: 14 }); });
    rows(x, X, 166, HORSES, { cw, ch: 24, gap: 3, hw: 34 });
    // the bottom: exotic deck, four race slots, VIP deck
    const by = 452, bw = 84, bh = 56;
    cardBack(x, X, by, bw, bh, "экзотич.", "#7A5B2E");
    exoticCard(x, X + bw + 12, by, bw + 20, bh, "Фотофиниш", 5, 3);
    ["2-й забег", "3-й забег", "4-й забег"].forEach((s, i) => { const xx = X + 2 * bw + 44 + i * (bw + 12); x.strokeStyle = "#9C8A62"; x.setLineDash([5, 4]); x.lineWidth = 2; roundRect(x, xx, by, bw, bh, 6); x.stroke(); x.setLineDash([]); note(x, s, xx + bw / 2, by + bh / 2 + 6, { size: 14 }); });
    cardBack(x, X + 5 * bw + 92, by, bw - 14, bh, "VIP", "#5B2A86");
  }),
  track: H("track", 440, x => {
    title(x, "Поле забега", 34);
    const t = track(x, 50, 64, HORSES, { lh: 34, cw: 36, bw: 30, gw: 42 });
    const yb = 64 + 9 * 34 + 30;
    note(x, "бонус", 50 + 15, yb, { size: 15 }); note(x, "старт", 50 + 30 + 21, yb + 18, { size: 15 });
    tag(x, "красная линия", t.cx(9) + 18, yb + 4, { size: 15, bg: "#E02424" });
    note(x, "ячейки 1–14", t.cx(5), yb + 4, { size: 15 });
    tag(x, "финиш: 15", t.cx(15) - 14, yb + 4, { size: 15, bg: GOOD });
  }),
  tokens: H("tokens", 360, x => {
    title(x, "Жетоны ставок одного игрока", 38);
    [2, 3, 3, 4, 5].forEach((n, i) => token(x, 170 + i * 95, 112, n, BLUE, 66));
    x.fillStyle = "#F0E2C4"; roundRect(x, 80, 180, 560, 150, 14); x.fill();
    text(x, "7 или 8 игроков без дилера:", 360, 212, { font: UIB(20) });
    [2, 3, 4, 5].forEach((n, i) => token(x, 160 + i * 70, 272, n, BLUE, 50));
    arrow(x, 440, 272, 520, 272, "#E0603B");
    token(x, 565, 272, 3, BLUE, 50, { ghost: true }); x.strokeStyle = WOOD; x.lineWidth = 3; roundRect(x, 530, 237, 70, 70, 8); x.stroke();
    note(x, "в коробку", 565, 324, { size: 15 });
  }),
  cards: H("cards", 420, x => {
    title(x, "Карты на поле ставок", 36);
    note(x, "Условные ставки: колода и 5 открытых карт", 360, 70, { size: 17, maxW: 600 });
    const pw = 96, ph = 110; cardBack(x, 24, 86, pw, ph, "колода");
    const props = [["2/3", "8", 4, 3], ["7", ["2/3", "4", "10", "11/12"], 2, 6], [], [], []];
    props.forEach((p, i) => propCard(x, 24 + (i + 1) * (pw + 16), 86, pw, ph, ...p));
    note(x, "Экзотические ставки и VIP-карты", 360, 240, { size: 17, maxW: 600 });
    cardBack(x, 24, 258, 96, 120, "колода", "#7A5B2E");
    exoticCard(x, 136, 258, 150, 120, "Фотофиниш", 5, 3); note(x, "Первый забег", 211, 400, { size: 14 });
    ["2-й", "3-й", "4-й"].forEach((s, i) => { const xx = 302 + i * 104; x.strokeStyle = "#9C8A62"; x.setLineDash([5, 4]); x.lineWidth = 2; roundRect(x, xx, 258, 92, 120, 8); x.stroke(); x.setLineDash([]); note(x, s + " забег", xx + 46, 325, { size: 14 }); });
    vipCard(x, 620, 258, 84, 120, { back: true }); note(x, "VIP", 662, 400, { size: 14 });
  }),
  supply: H("supply", 380, x => {
    title(x, "Запас рядом с полем", 36);
    const chips = [["1", "#F4F4F4", INK, 55], ["5", "#C8352E", "#fff", 48], ["25", "#2E8A4E", "#fff", 32], ["100", "#2B2B2B", "#fff", 8]];
    chips.forEach(([v, f, ink, n], i) => { const X = 110 + i * 165; chip(x, X, 110, 42, "$" + v, f, ink); note(x, "×" + n, X, 176, { size: 17, color: INK }); });
    note(x, "Бонусные жетоны", 180, 222, { size: 17, color: INK });
    [2, 3, 4, 5, 6, 7].forEach((n, i) => { token(x, 50 + i * 52, 262, n, "#fff", 38, { ink: INK, stroke: INK }); token(x, 50 + i * 52, 310, n, BLACK, 38); });
    note(x, "Жетоны мест", 540, 222, { size: 17, color: INK });
    [1, 2, 3].forEach((n, i) => place(x, 400, 258 + i * 42, 270, 36, n));
  }),
  roll: H("roll", 360, x => {
    title(x, "Выпало 6: лошадь 6 идёт на 1 ячейку", 38);
    die(x, 60, 120, 70, 2); die(x, 140, 120, 70, 4);
    tag(x, "6", 135, 240, { size: 30, bg: INK });
    const t = track(x, 270, 90, ["5", "6", "7"], { lh: 54, cw: 56, bw: 34, gw: 56, upto: 6, red: false, pos: { 6: 1 } });
    horse(x, t.cx(0), t.cy(1), 54 * .4, "6", { ghost: true });
    arrow(x, t.cx(0) + 14, t.cy(1) - 30, t.cx(1) - 8, t.cy(1) - 30);
  }),
  bonus: H("bonus", 380, x => {
    title(x, "Сумма лошади 2/3 два раза подряд: бонус +3", 36);
    const rowAt = (Y, a, b, from, to, label) => {
      die(x, 30, Y - 30, 52, a); die(x, 90, Y - 30, 52, b);
      const t = track(x, 190, Y - 52, ["2/3", "4"], { lh: 52, cw: 44, bw: 32, gw: 48, upto: 10, red: false, pos: { "2/3": to, 4: 0 } });
      if (from !== to) horse(x, t.cx(from), t.cy(0), 52 * .4, "2/3", { ghost: true });
      arrow(x, t.cx(from) + 8, t.cy(0) - 28, t.cx(to) - 10, t.cy(0) - 28);
      note(x, label, 105, Y + 46, { size: 16, color: INK, maxW: 170 });
    };
    rowAt(130, 1, 2, 0, 1, "Сумма 3: +1");
    rowAt(300, 1, 1, 1, 5, "Сумма 2: 1 + 3 = 4");
  }),
  bet: H("bet", 400, x => {
    title(x, "Жетон кладут в свободную ячейку", 36);
    const R = rows(x, 40, 70, ["4", "5", "6"], { cw: 74, ch: 52, gap: 6 });
    const c = (h, i) => { const [X, Y] = R.at[h + ":" + i]; return [X + R.cw / 2, Y + R.ch / 2]; };
    let [X, Y] = c("4", 5); token(x, X, Y, 3, ORANGE, 36);
    [X, Y] = c("6", 2); token(x, X, Y, 2, "#8E44AD", 36);
    [X, Y] = c("5", 6); token(x, X, Y - 2, 5, BLUE, 40); check(x, X + 26, Y - 22, 13, true);
    [X, Y] = c("4", 5); token(x, X + 12, Y - 10, 2, BLUE, 30, { ghost: true }); check(x, X + 28, Y - 22, 13, false);
    note(x, "Свободная ячейка: можно", 200, 330, { size: 17, color: GOOD, maxW: 340 });
    note(x, "Занятая ячейка: нельзя", 520, 330, { size: 17, color: BAD, maxW: 340 });
    note(x, "Очереди нет: ставят все одновременно", 360, 370, { size: 17, maxW: 600 });
  }),
  redline: H("redline", 400, x => {
    title(x, "Три лошади за красной линией", 34);
    const pos = { "2/3": 6, 4: 10, 5: 8, 6: 11, 7: 9, 8: 7, 9: 10, 10: 5, "11/12": 3 };
    const t = track(x, 50, 60, HORSES, { lh: 30, cw: 36, bw: 30, gw: 42, pos });
    tag(x, "«Ставки закрыты!»", 360, 370, { size: 20, bg: "#E02424" });
  }),
  places: H("places", 420, x => {
    title(x, "Места после забега", 34);
    const list = ["5", "6", "7", "8", "9"], pos = { 5: 12, 6: 9, 7: 7, 8: 15, 9: 13 };
    const t = track(x, 12, 70, list, { lh: 34, cw: 16, bw: 0, gw: 22, pos });
    const R = rows(x, 300, 60, ["8", "9", "5"], { cw: 40, ch: 34, gap: 3, hw: 0 });
    const win = { 8: [0, 1, 2, 3, 4, 5, 6], 9: [0, 1, 2, 3], 5: [0, 1] };
    for (const h of ["8", "9", "5"]) for (const i of win[h]) { const [X, Y] = R.at[h + ":" + i]; x.strokeStyle = GOLD; x.lineWidth = 4; roundRect(x, X, Y, R.cw, R.ch, 4); x.stroke(); }
    ["8", "9", "5"].forEach((h, k) => placeOn(x, R, h, k + 1));
    note(x, "1-е — лошадь 8 в финише, 2-е — лошадь 9, 3-е — лошадь 5: они прошли дальше остальных.", 360, 290, { size: 17, color: INK, maxW: 640 });
    note(x, "Жёлтые рамки: какие ставки играют.", 360, 350, { size: 17, maxW: 640 });
  }),
  tie: H("tie", 420, x => {
    title(x, "Ничья за 2-е место", 34);
    const list = ["4", "5", "6", "8", "9"], pos = { 4: 15, 5: 12, 6: 8, 8: 12, 9: 11 };
    track(x, 12, 70, list, { lh: 34, cw: 16, bw: 0, gw: 22, pos });
    const R = rows(x, 300, 60, ["4", "5", "8", "9"], { cw: 40, ch: 34, gap: 3, hw: 0 });
    const win = { 4: [0, 1, 2, 3, 4, 5, 6], 5: [0, 1, 2, 3], 8: [0, 1, 2, 3], 9: [] };
    for (const h of Object.keys(win)) for (const i of win[h]) { const [X, Y] = R.at[h + ":" + i]; x.strokeStyle = GOLD; x.lineWidth = 4; roundRect(x, X, Y, R.cw, R.ch, 4); x.stroke(); }
    [["4", 1], ["5", 2], ["8", 2]].forEach(([h, n]) => placeOn(x, R, h, n));
    check(x, R.right + 30, R.at["9:0"][1] + R.ch / 2, 13, false);
    note(x, "Лошади 5 и 8 в одной ячейке делят 2-е место: ставки на их приз и показ играют. Ставки на показ лошади 9 не играют.", 360, 300, { size: 17, color: INK, maxW: 640 });
  }),
  payout: H("payout", 380, x => {
    title(x, "Жетон 5 в ячейке «9x» с кружком −2", 36);
    cell(x, 270, 66, 180, 84, [9, 2], { size: 40, tx: .62 }); token(x, 308, 108, 5, BLUE, 50);
    x.fillStyle = "#E4F4EA"; roundRect(x, 40, 190, 300, 160, 14); x.fill();
    x.fillStyle = "#FBE3E0"; roundRect(x, 380, 190, 300, 160, 14); x.fill();
    text(x, "Лошадь победила", 190, 224, { font: UIB(19), color: GOOD });
    text(x, "5 × 9 = 45 $", 190, 268, { font: DISP(24) });
    chip(x, 140, 314, 22, "$25", "#2E8A4E"); chip(x, 190, 314, 22, "$5", "#C8352E"); chip(x, 240, 314, 22, "$5", "#C8352E");
    text(x, "Лошадь не победила", 530, 224, { font: UIB(19), color: BAD });
    text(x, "−2 $", 530, 268, { font: DISP(24) });
    note(x, "только кружок ячейки, а не число на жетоне", 530, 306, { size: 15, maxW: 260 });
  }),
  vip: H("vip", 400, x => {
    title(x, "VIP-карты после забега", 36);
    vipCard(x, 70, 80, 110, 150, { back: true }); vipCard(x, 195, 80, 110, 150, { back: true });
    arrow(x, 320, 155, 380, 120); arrow(x, 320, 165, 380, 250, "#8A7A60");
    vipCard(x, 400, 60, 120, 150, { lines: ["лицом вверх,", "до конца", "партии"] }); check(x, 520, 64, 16, true);
    x.globalAlpha = .55; vipCard(x, 400, 230, 90, 110, { back: true }); x.globalAlpha = 1; note(x, "в сброс", 560, 290, { size: 17, color: INK });
    note(x, "После 1-го, 2-го и 3-го забега: 2 карты, 1 оставить", 360, 376, { size: 17, color: INK, maxW: 640 });
  }),
  dealer: H("dealer", 380, x => {
    title(x, "Жетоны дилера: в левом верхнем углу", 36);
    const R = rows(x, 40, 66, ["10", "11/12"], { cw: 74, ch: 70, gap: 6 });
    const corner = (h, i, n) => { const [X, Y] = R.at[h + ":" + i]; token(x, X + 14, Y + 14, n, "#1F7A3A", 24); };
    corner("10", 6, 5); corner("11/12", 3, 3); corner("10", 1, 4);
    { const [X, Y] = R.at["10:6"]; token(x, X + R.cw - 18, Y + R.ch - 20, 4, BLUE, 30); }
    note(x, "Числа ячейки видны. Игроки ставят в эти ячейки как обычно.", 360, 300, { size: 17, color: INK, maxW: 620 });
    note(x, "6 жетонов дилера перед каждым забегом", 360, 344, { size: 16, maxW: 620 });
  }),
  // inline icons, 96 × 96 on transparent
  "ic-token": () => { const c = createCanvas(96, 96), x = c.getContext("2d"); token(x, 48, 48, 3, BLUE, 80); save("ic-token", c, 90); },
  "ic-dice": () => { const c = createCanvas(96, 96), x = c.getContext("2d"); die(x, 4, 22, 50, 3); die(x, 42, 30, 50, 5); save("ic-dice", c, 90); },
  "ic-vip": () => { const c = createCanvas(96, 96), x = c.getContext("2d"); vipCard(x, 20, 6, 56, 84, { lines: [] }); save("ic-vip", c, 90); },
  "ic-money": () => { const c = createCanvas(96, 96), x = c.getContext("2d"); chip(x, 36, 56, 32, "", "#C8352E"); chip(x, 60, 40, 32, "$25", "#2E8A4E"); save("ic-money", c, 90); },
};
const only = process.argv.slice(2);
for (const [name, job] of Object.entries(jobs)) if (!only.length || only.includes(name)) await job();
