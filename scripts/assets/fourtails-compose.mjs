// Our own diagrams for «Четыре хвоста» (Four Tails, WellDone) and the square cover.
// The cover is cut from the front of the base rulebook (sources/dl-fourtails/pages-base/page-01.png: the box art and the
// logo). Every number drawn comes from the books: points of the cards (base p. 16, «Гремучая пара» p. 12), friends and
// hedgehogs by sides (base pp. 4, 12), travellers +1/+2/+3 and the carrot («Улётные кокосы» p. 3), the bandage and the
// crossing (base pp. 5–10), the head, hats, mosquitoes (base pp. 11–12) and fireflies («Светлячки» p. 3), the coconut
// («Улётные кокосы» p. 2), who grows which python (base p. 13).
// Run: node scripts/assets/fourtails-compose.mjs [name…]
import fs from "node:fs";
import path from "node:path";
import { root, src, createCanvas, loadImage, sheet, text, roundRect, arrow, saver, UI, UIB, DISP, INK, MUTED } from "./compose-kit.mjs";

const save = saver(path.join(root, "app", "games", "fourtails-art"));
const W = 720, BG = "#F6F1E2";
const GOOD = "#2E9E5B", BAD = "#C8342C", GREEN = "#3F8F3C", GREEN2 = "#2F6E2D";
// the pythons: base — Хью (orange stripes), Лионель (blue), Хосе (red, purple dots), Жираф (tan, brown spots);
// «Гремучая пара» — Пинки (pink), Блэк Бэк (yellow and black)
const PY = {
  hugh: { c: "#F28C28", d: "#D9381E", name: "Хью" },
  lionel: { c: "#2F8FD8", d: "#1C5FA8", name: "Лионель" },
  jose: { c: "#D7322E", d: "#7B3FA0", name: "Хосе" },
  giraffe: { c: "#DDB06E", d: "#8A5A2B", name: "Жираф" },
  pinky: { c: "#E64A8B", d: "#A8235C", name: "Пинки" },
  black: { c: "#F2C230", d: "#2B2B2B", name: "Блэк Бэк" },
  bandage: { c: "#EEDDB8", d: "#B79B6A" },
};
const title = (x, s, y = 38) => text(x, s, W / 2, y, { font: DISP(21), color: INK });
const note = (x, s, X, Y, o = {}) => text(x, s, X, Y, Object.assign({ font: UI(o.size || 16), color: MUTED, maxW: o.maxW || 640, lh: (o.size || 16) * 1.3 }, o));

// a side of a tile: its midpoint
const MID = { N: [0.5, 0], E: [1, 0.5], S: [0.5, 1], W: [0, 0.5] };
function tileBg(x, X, Y, s, o = {}) {
  x.fillStyle = o.fill || GREEN; roundRect(x, X + 2, Y + 2, s - 4, s - 4, s * 0.12); x.fill();
  x.strokeStyle = o.ghost ? "rgba(255,255,255,.9)" : GREEN2; x.lineWidth = o.ghost ? 3 : 2; if (o.ghost) x.setLineDash([8, 6]);
  roundRect(x, X + 2, Y + 2, s - 4, s - 4, s * 0.12); x.stroke(); x.setLineDash([]);
  // a few leaves
  if (!o.plain) { x.fillStyle = "rgba(255,255,255,.08)"; for (const [a, b] of [[.2, .25], [.75, .3], [.3, .8], [.8, .78]]) { x.beginPath(); x.ellipse(X + a * s, Y + b * s, s * .08, s * .04, a * 3, 0, Math.PI * 2); x.fill(); } }
}
// the python's body from one side to another through the centre (a straight or a corner)
function bodyPath(x, X, Y, s, a, b) {
  const [ax, ay] = MID[a], [bx, by] = MID[b];
  x.beginPath(); x.moveTo(X + ax * s, Y + ay * s);
  if (ax === bx || ay === by) x.lineTo(X + bx * s, Y + by * s);
  else x.quadraticCurveTo(X + s / 2, Y + s / 2, X + bx * s, Y + by * s);
}
function body(x, X, Y, s, sides, py, o = {}) {
  const p = PY[py], w = s * (o.w || 0.34);
  x.lineCap = "butt"; x.lineJoin = "round";
  x.strokeStyle = "#fff"; x.lineWidth = w + 6; bodyPath(x, X, Y, s, sides[0], sides[1]); x.stroke();
  x.strokeStyle = p.c; x.lineWidth = w; bodyPath(x, X, Y, s, sides[0], sides[1]); x.stroke();
  // the pattern: stripes across the body
  x.strokeStyle = p.d; x.lineWidth = w * (py === "bandage" ? 0.9 : 0.8); x.setLineDash(py === "bandage" ? [2, 9] : py === "jose" || py === "giraffe" ? [w * .25, w * .55] : [w * .22, w * .32]);
  bodyPath(x, X, Y, s, sides[0], sides[1]); x.stroke(); x.setLineDash([]);
}
// points in the corner of a card
function pts(x, X, Y, s, v) {
  const r = s * 0.12, cx = X + s * 0.16, cy = Y + s * 0.16;
  x.fillStyle = v < 0 ? BAD : GOOD; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "#fff"; x.lineWidth = 2; x.stroke();
  x.fillStyle = "#fff"; x.font = UIB(Math.round(r * 1.05)); x.textAlign = "center"; x.fillText((v > 0 ? "+" : "−") + Math.abs(v), cx, cy + r * 0.38);
}
// a badge in the middle of a side (friends, hedgehogs, travellers)
function sideBadge(x, X, Y, s, side, label, color) {
  const [a, b] = MID[side], cx = X + s * (0.5 + (a - 0.5) * 0.72), cy = Y + s * (0.5 + (b - 0.5) * 0.72), r = s * 0.11;
  x.fillStyle = color; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 2; x.stroke();
  x.fillStyle = "#fff"; x.font = UIB(Math.round(r * 1.0)); x.textAlign = "center"; x.fillText(label, cx, cy + r * 0.36);
}
function carrot(x, X, Y, s, side) {
  const [a, b] = MID[side], cx = X + s * (0.5 + (a - 0.5) * 0.72), cy = Y + s * (0.5 + (b - 0.5) * 0.72), r = s * 0.11;
  x.fillStyle = "#fff"; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#F08A24"; x.beginPath(); x.moveTo(cx - r * .45, cy - r * .35); x.lineTo(cx + r * .45, cy - r * .35); x.lineTo(cx, cy + r * .7); x.closePath(); x.fill();
  x.fillStyle = "#3E9B3A"; x.beginPath(); x.ellipse(cx, cy - r * .55, r * .18, r * .3, 0, 0, Math.PI * 2); x.fill();
}
function bunny(x, cx, cy, r) {
  x.fillStyle = "#fff"; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#C9B8E8"; x.lineWidth = 3; x.stroke();
  x.fillStyle = "#B8A8E0";
  for (const k of [-1, 1]) { x.beginPath(); x.ellipse(cx + k * r * .22, cy - r * .45, r * .12, r * .36, k * .2, 0, Math.PI * 2); x.fill(); }
  x.beginPath(); x.arc(cx, cy + r * .12, r * .34, 0, Math.PI * 2); x.fill();
  x.fillStyle = INK; for (const k of [-1, 1]) { x.beginPath(); x.arc(cx + k * r * .12, cy + r * .06, r * .05, 0, Math.PI * 2); x.fill(); }
}
// the card kinds
function card(x, X, Y, s, kind, o = {}) {
  tileBg(x, X, Y, s, o);
  const py = o.py || "hugh", sides = o.sides || ["W", "E"];
  if (kind === "plain") { body(x, X, Y, s, sides, py); if (o.pts !== false) pts(x, X, Y, s, 1); }
  if (kind === "rabbit") { body(x, X, Y, s, sides, py, { w: .42 }); bunny(x, X + s / 2, Y + s / 2, s * .2); if (o.pts !== false) pts(x, X, Y, s, 3); }
  if (kind === "bandage") { body(x, X, Y, s, sides, "bandage", { w: .38 }); if (o.pts !== false) pts(x, X, Y, s, 2); }
  if (kind === "cross") { body(x, X, Y, s, ["W", "E"], "bandage", { w: .38 }); body(x, X, Y, s, ["N", "S"], "bandage", { w: .38 }); if (o.pts !== false) pts(x, X, Y, s, 2); }
  if (kind === "thorns") {
    body(x, X, Y, s, sides, py);
    x.strokeStyle = "#fff"; x.lineWidth = 2;
    for (let i = 0; i < 14; i++) { const a = i * 2.4, cx = X + s / 2 + Math.cos(a) * s * .1, cy = Y + s / 2 + Math.sin(a) * s * .1; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * s * .2, cy + Math.sin(a) * s * .2); x.stroke(); x.fillStyle = BAD; x.beginPath(); x.arc(cx + Math.cos(a) * s * .2, cy + Math.sin(a) * s * .2, 2.5, 0, Math.PI * 2); x.fill(); }
    if (o.pts !== false) pts(x, X, Y, s, -3);
  }
  if (kind === "knot") {
    body(x, X, Y, s, sides, py);
    const p = PY[py]; x.strokeStyle = "#fff"; x.lineWidth = s * .2 + 6; x.beginPath(); x.arc(X + s / 2, Y + s / 2, s * .2, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = p.c; x.lineWidth = s * .2; x.beginPath(); x.arc(X + s / 2, Y + s / 2, s * .2, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = p.d; x.lineWidth = 3; x.beginPath(); x.arc(X + s / 2, Y + s / 2, s * .2, 0.4, 2.6); x.stroke();
    if (o.pts !== false) pts(x, X, Y, s, -2);
  }
  if (kind === "head") {
    x.save(); x.beginPath(); x.rect(X + 2, Y + 2, s - 4, s - 4); x.clip(); body(x, X, Y + s * .35, s, ["N", "S"], py, { w: .34 }); x.restore();
    const p = PY[py];
    x.fillStyle = p.c; x.beginPath(); x.ellipse(X + s / 2, Y + s * .46, s * .27, s * .23, 0, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 3; x.stroke();
    x.fillStyle = "#fff"; x.beginPath(); x.ellipse(X + s / 2, Y + s * .4, s * .2, s * .13, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = INK; for (const k of [-1, 1]) { x.beginPath(); x.ellipse(X + s / 2 + k * s * .08, Y + s * .4, s * .035, s * .06, 0, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = "#E8607A"; x.fillRect(X + s / 2 - 2, Y + s * .66, 4, s * .08);
    if (o.pts !== false) pts(x, X, Y, s, 10);
  }
  if (kind === "hat") {
    x.fillStyle = "#2D2350"; roundRect(x, X + s * .3, Y + s * .22, s * .4, s * .42, s * .04); x.fill();
    x.fillRect(X + s * .18, Y + s * .62, s * .64, s * .08);
    x.fillStyle = "#8D6BD0"; x.fillRect(X + s * .3, Y + s * .52, s * .4, s * .08);
    if (o.pts !== false) pts(x, X, Y, s, o.v || 6);
  }
  if (kind === "mosquito" || kind === "firefly") {
    const n = o.n || 3;
    for (let i = 0; i < n; i++) {
      const a = i * 2.1 + .5, cx = X + s / 2 + Math.cos(a) * s * .2, cy = Y + s * .55 + Math.sin(a) * s * .17;
      if (kind === "firefly") { x.fillStyle = "rgba(255,240,120,.45)"; x.beginPath(); x.arc(cx, cy, s * .09, 0, Math.PI * 2); x.fill(); x.fillStyle = "#F7D84A"; x.beginPath(); x.arc(cx, cy, s * .05, 0, Math.PI * 2); x.fill(); }
      else { x.fillStyle = "rgba(255,255,255,.75)"; for (const k of [-1, 1]) { x.beginPath(); x.ellipse(cx + k * s * .04, cy - s * .04, s * .04, s * .02, k * .6, 0, Math.PI * 2); x.fill(); } x.fillStyle = "#B8322A"; x.beginPath(); x.ellipse(cx, cy, s * .035, s * .02, 0, 0, Math.PI * 2); x.fill(); x.strokeStyle = INK; x.lineWidth = 1.5; x.beginPath(); x.moveTo(cx - s * .03, cy); x.lineTo(cx - s * .08, cy + s * .02); x.stroke(); }
    }
    if (o.pts !== false) pts(x, X, Y, s, o.v);
  }
  if (kind === "friend" || kind === "hedgehog" || kind === "traveler") {
    const cx = X + s / 2, cy = Y + s / 2, r = s * .2;
    if (kind === "friend") { x.fillStyle = "#8B5E3C"; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); x.fillStyle = "#F2DDC3"; x.beginPath(); x.ellipse(cx, cy + r * .15, r * .7, r * .55, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = INK; for (const k of [-1, 1]) { x.beginPath(); x.arc(cx + k * r * .3, cy, r * .1, 0, Math.PI * 2); x.fill(); } x.strokeStyle = INK; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy + r * .25, r * .25, .2, Math.PI - .2); x.stroke(); }
    if (kind === "hedgehog") {
      x.fillStyle = "#5C6F96"; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; x.beginPath(); x.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.lineTo(cx + Math.cos(a + .17) * r * 1.45, cy + Math.sin(a + .17) * r * 1.45); x.lineTo(cx + Math.cos(a + .35) * r, cy + Math.sin(a + .35) * r); x.fill(); }
      x.fillStyle = "#8EA3C9"; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); x.fillStyle = INK; for (const k of [-1, 1]) { x.beginPath(); x.arc(cx + k * r * .3, cy - r * .1, r * .1, 0, Math.PI * 2); x.fill(); } x.beginPath(); x.arc(cx, cy + r * .3, r * .12, 0, Math.PI * 2); x.fill();
    }
    if (kind === "traveler") bunny(x, cx, cy, r * 1.1);
    const lab = o.labels || (kind === "friend" ? { N: "+2", E: "+2", S: "+2", W: "+2" } : kind === "hedgehog" ? { N: "−2", E: "−2", S: "−2", W: "−2" } : { N: "+2", W: "+1", E: "+3", S: "carrot" });
    for (const [side, l] of Object.entries(lab)) l === "carrot" ? carrot(x, X, Y, s, side) : sideBadge(x, X, Y, s, side, l, l === "0" ? "#9A9A8E" : l.startsWith("−") ? BAD : GOOD);
  }
  if (kind === "coconut") {
    const cx = X + s / 2, cy = Y + s / 2, r = s * .32;
    x.fillStyle = "#6B4226"; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#4A2C17"; x.lineWidth = 3; x.stroke();
    x.fillStyle = "#3A2210"; for (const [a, b] of [[-.25, -.15], [.25, -.15], [0, .2]]) { x.beginPath(); x.arc(cx + a * r, cy + b * r, r * .12, 0, Math.PI * 2); x.fill(); }
  }
  if (kind === "egg") {
    for (const [side, py] of Object.entries(o.tails || {})) {
      const [a, b] = MID[side]; const p = PY[py], w = s * .3;
      x.strokeStyle = "#fff"; x.lineWidth = w + 6; x.lineCap = "butt"; x.beginPath(); x.moveTo(X + s / 2, Y + s / 2); x.lineTo(X + a * s, Y + b * s); x.stroke();
      x.strokeStyle = p.c; x.lineWidth = w; x.beginPath(); x.moveTo(X + s / 2, Y + s / 2); x.lineTo(X + a * s, Y + b * s); x.stroke();
      x.strokeStyle = p.d; x.lineWidth = w * .8; x.setLineDash([w * .22, w * .32]); x.beginPath(); x.moveTo(X + s / 2, Y + s / 2); x.lineTo(X + a * s, Y + b * s); x.stroke(); x.setLineDash([]);
    }
    x.fillStyle = "#FBFBF6"; x.beginPath(); x.ellipse(X + s / 2, Y + s / 2, s * .26, s * .3, 0, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#C9C9BC"; x.lineWidth = 2; x.stroke();
    x.fillStyle = "#D8D8CC"; for (const [a, b] of [[-.1, -.12], [.08, .05], [-.05, .15]]) { x.beginPath(); x.arc(X + s / 2 + a * s, Y + s / 2 + b * s, s * .03, 0, Math.PI * 2); x.fill(); }
  }
  if (o.cross) { x.strokeStyle = BAD; x.lineWidth = 6; x.beginPath(); x.moveTo(X + 10, Y + 10); x.lineTo(X + s - 10, Y + s - 10); x.moveTo(X + s - 10, Y + 10); x.lineTo(X + 10, Y + s - 10); x.stroke(); }
}
// a player's seat: a coloured label
function seat(x, s, X, Y, color) {
  x.font = UIB(16); const w = x.measureText(s).width + 26;
  x.fillStyle = color || INK; roundRect(x, X - w / 2, Y - 15, w, 30, 15); x.fill();
  x.fillStyle = "#fff"; x.textAlign = "center"; x.fillText(s, X, Y + 6);
}
const mark = (x, X, Y, ok) => {
  x.fillStyle = ok ? GOOD : BAD; x.beginPath(); x.arc(X, Y, 15, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "#fff"; x.lineWidth = 4; x.beginPath();
  if (ok) { x.moveTo(X - 7, Y); x.lineTo(X - 2, Y + 6); x.lineTo(X + 8, Y - 6); } else { x.moveTo(X - 6, Y - 6); x.lineTo(X + 6, Y + 6); x.moveTo(X + 6, Y - 6); x.lineTo(X - 6, Y + 6); }
  x.stroke();
};

const H = (key, h, draw) => () => save(key, sheet(W, h, BG, draw), 80);
const jobs = {
  async cover() {
    const img = await loadImage(fs.readFileSync(src("dl-fourtails/pages-base/page-01.png")));
    const k = img.width / 1280, c = createCanvas(512, 512);
    c.getContext("2d").drawImage(img, 40 * k, 330 * k, 1200 * k, 1200 * k, 0, 0, 512, 512);
    fs.writeFileSync(path.join(root, "app", "games", "covers", "fourtails.webp"), c.toBuffer("image/webp", 80)); console.log("covers/fourtails 512x512");
  },
  egg: H("egg", 420, x => {
    title(x, "Яйцо: у каждого свой хвост");
    const s = 130, X = W / 2 - s / 2, Y = 150;
    card(x, X, Y, s, "egg", { tails: { N: "jose", E: "giraffe", S: "lionel", W: "hugh" } });
    seat(x, "Игрок 1: Хосе", W / 2, 110, PY.jose.c); seat(x, "Игрок 2: Жираф", X + s + 110, Y + s / 2, PY.giraffe.d);
    seat(x, "Игрок 3: Лионель", W / 2, Y + s + 40, PY.lionel.d); seat(x, "Игрок 4: Хью", X - 110, Y + s / 2, PY.hugh.d);
    note(x, "Яйцо кладут рубашкой вверх, раскручивают и переворачивают. Оно лежит так до конца игры.", W / 2, 392, { size: 15 });
  }),
  egg2: H("egg2", 420, x => {
    title(x, "Вдвоём с базой: у каждого два питона");
    const s = 130, X = W / 2 - s / 2, Y = 140;
    card(x, X, Y, s, "egg", { tails: { N: "jose", E: "giraffe", S: "lionel", W: "hugh" } });
    seat(x, "Игрок 1: Хосе и Жираф", W / 2, 100, INK); seat(x, "Игрок 2: Лионель и Хью", W / 2, Y + s + 40, "#7A4B1E");
    note(x, "Каждому — хвост, который смотрит на него, и хвост по его левую руку.", W / 2, 384, { size: 15 });
  }),
  duel: H("duel", 420, x => {
    title(x, "«Гремучая пара»: два хвоста, два игрока");
    const s = 130, X = W / 2 - s / 2, Y = 140;
    card(x, X, Y, s, "egg", { tails: { N: "black", S: "pinky" } });
    seat(x, "Игрок 1: Блэк Бэк", W / 2, 104, "#6B5510"); seat(x, "Игрок 2: Пинки", W / 2, Y + s + 40, PY.pinky.d);
    note(x, "Яйцо «Гремучей пары» тоже раскручивают и переворачивают. Каждый растит питона, чей хвост смотрит на него.", W / 2, 380, { size: 15 });
  }),
  turn: H("turn", 420, x => {
    title(x, "Ход: карта к концу хвоста своего цвета");
    const s = 104, X = 80, Y = 110;
    card(x, X, Y, s, "egg", { tails: { E: "hugh" } });
    card(x, X + s, Y, s, "plain", { sides: ["W", "E"] });
    card(x, X + 2 * s, Y, s, "plain", { sides: ["W", "S"] });
    card(x, X + 2 * s, Y + s, s, "plain", { sides: ["N", "E"] });
    card(x, X + 3 * s, Y + s, s, "plain", { sides: ["W", "E"], ghost: true });
    arrow(x, X + 4 * s + 80, Y + s * 1.5, X + 4 * s + 10, Y + s * 1.5, INK);
    note(x, "новая карта", X + 4 * s + 90, Y + s * 1.5 - 24, { size: 15, color: INK, align: "left", maxW: 140 });
    note(x, "Прямая продолжает хвост, угловая поворачивает. Карту можно положить и к чужому хвосту, если она его цвета.", W / 2, 370, { size: 15 });
  }),
  cards: H("cards", 460, x => {
    title(x, "Очки карт питона");
    const s = 104, gap = 28, rows = [
      [["plain", "Прямая", { sides: ["W", "E"] }], ["plain", "Угловая", { sides: ["W", "S"] }], ["rabbit", "Кролик", { sides: ["N", "S"] }], ["bandage", "Бинт", { sides: ["W", "E"] }]],
      [["head", "Голова", {}], ["thorns", "Колючки", { sides: ["W", "E"], py: "lionel" }], ["knot", "Узел", { sides: ["N", "S"], py: "lionel" }], ["cross", "Перекрёсток", {}]],
    ];
    rows.forEach((r, i) => r.forEach(([k, label, o], j) => {
      const X = 60 + j * (s + gap + 30), Y = 70 + i * (s + 82);
      card(x, X, Y, s, k, o);
      text(x, label, X + s / 2, Y + s + 26, { font: UIB(16), color: INK });
    }));
    note(x, "Перекрёсток: +2 за каждое направление, до 4.", W / 2, 448, { size: 15 });
  }),
  friend: H("friend", 420, x => {
    title(x, "Друг: +2 за каждую сторону");
    const s = 96, X = 110, Y = 70;
    card(x, X, Y, s, "plain", { sides: ["W", "E"], pts: false });
    card(x, X + s, Y, s, "plain", { sides: ["W", "S"], pts: false });
    card(x, X + s, Y + s, s, "plain", { sides: ["N", "S"], pts: false });
    card(x, X, Y + s, s, "friend");
    for (let i = 0; i < 3; i++) card(x, X + i * s, Y + 2 * s, s, "plain", { sides: ["W", "E"], py: "lionel", pts: false });
    note(x, "Хью касается друга сверху и справа: +4.", 560, 140, { size: 15, color: INK, maxW: 250 });
    note(x, "Лионель касается друга снизу: +2.", 560, 250, { size: 15, color: INK, maxW: 250 });
    note(x, "Кладут рядом с питоном. Перекрывать другом конец хвоста нельзя.", W / 2, 400, { size: 15 });
  }),
  hedgehog: H("hedgehog", 420, x => {
    title(x, "Ёж: −2 за каждую сторону, бинт защищает");
    const s = 104, X = 200, Y = 90;
    card(x, X, Y, s, "bandage", { sides: ["W", "E"] });
    card(x, X + s, Y, s, "plain", { sides: ["W", "S"] });
    card(x, X + s, Y + s, s, "plain", { sides: ["N", "S"] });
    card(x, X, Y + s, s, "hedgehog", { labels: { N: "0", E: "−2", S: "−2", W: "−2" } });
    note(x, "Сверху ежа касается бинт: 0. Справа обычная карта: −2.", 560, 170, { size: 15, color: INK, maxW: 250 });
    note(x, "Ежа кладут рядом с питоном, как друга. Минус получает любой питон, который его касается.", W / 2, 390, { size: 15 });
  }),
  traveler: H("traveler", 420, x => {
    title(x, "Кролик-путешественник: очки со сторон");
    const s = 90, X = 200, Y = 64;
    card(x, X, Y + s, s, "traveler", { labels: { N: "+2", W: "+1", E: "+3", S: "carrot" } });
    card(x, X, Y, s, "plain", { sides: ["W", "E"], pts: false });
    card(x, X + s, Y + s, s, "plain", { sides: ["N", "S"], py: "lionel", pts: false });
    card(x, X - s, Y + s, s, "plain", { sides: ["N", "S"], py: "jose", pts: false });
    card(x, X, Y + 2 * s, s, "plain", { sides: ["W", "E"], py: "giraffe", pts: false });
    note(x, "Хью касается +2, Лионель +3, Хосе +1. Жираф проползает у морковки — 0.", 560, 170, { size: 15, color: INK, maxW: 250 });
    note(x, "Путешественника кладут на поле рядом с питоном, как друга.", W / 2, 400, { size: 15 });
  }),
  bandage: H("bandage", 420, x => {
    title(x, "Бинт: вместо карты той же формы");
    const s = 84, X = 40, Y = 90;
    const before = [["plain", ["W", "E"]], ["knot", ["W", "E"]], ["thorns", ["W", "E"]], ["rabbit", ["W", "E"]]];
    before.forEach(([k, sd], i) => card(x, X + i * s, Y, s, k, { sides: sd }));
    note(x, "было", X + 2 * s, Y - 14, { size: 15, color: INK });
    [["plain", ["W", "E"]], ["bandage", ["W", "E"]], ["bandage", ["W", "E"]], ["bandage", ["W", "E"]]].forEach(([k, sd], i) => card(x, X + i * s, Y + s + 60, s, k, { sides: sd }));
    note(x, "стало", X + 2 * s, Y + s + 46, { size: 15, color: INK });
    text(x, "сброс", 560, Y - 14, { font: UIB(17), color: BAD });
    [["knot", ["W", "E"]], ["thorns", ["W", "E"]], ["rabbit", ["W", "E"]]].forEach(([k, sd], i) => card(x, 440 + (i % 2) * (s + 10) + (i === 2 ? 50 : 0), Y + (i > 1 ? s + 10 : 0), s, k, { sides: sd }));
    note(x, "Заменённые карты уходят в сброс. Бинт можно забрать обратно, положив карту того же цвета и формы.", W / 2, 396, { size: 15 });
  }),
  deadend: H("deadend", 420, x => {
    title(x, "Тупик: бинтом поворачивают хвост");
    const s = 84;
    const draw = (X, Y, fix) => {
      for (let i = 0; i < 3; i++) card(x, X + i * s, Y, s, "plain", { sides: ["W", "E"], py: "lionel", pts: false });
      card(x, X, Y + s, s, "plain", { sides: ["W", "E"], pts: false });
      card(x, X + s, Y + s, s, fix ? "bandage" : "plain", { sides: fix ? ["W", "S"] : ["W", "N"], pts: false });
      if (fix) card(x, X + s, Y + 2 * s, s, "plain", { sides: ["N", "S"], ghost: true, pts: false });
      else mark(x, X + 1.5 * s, Y + s, false);
    };
    draw(60, 90, false); draw(400, 90, true);
    note(x, "Хвост Хью упёрся в Лионеля.", 186, 380, { size: 15, color: INK, maxW: 280 });
    note(x, "Угловой бинт вместо последней карты: хвост поворачивает, карта уходит в сброс.", 526, 370, { size: 15, color: INK, maxW: 300 });
  }),
  cross: H("cross", 420, x => {
    title(x, "Бинт-перекрёсток: проход под хвостом");
    const s = 88, X = 228, Y = 66;
    card(x, X + s, Y, s, "plain", { sides: ["N", "S"], py: "lionel", pts: false });
    card(x, X + s, Y + s, s, "cross");
    card(x, X + s, Y + 2 * s, s, "plain", { sides: ["N", "S"], py: "lionel", pts: false });
    card(x, X, Y + s, s, "plain", { sides: ["W", "E"], pts: false });
    card(x, X + 2 * s, Y + s, s, "plain", { sides: ["W", "E"], pts: false, ghost: true });
    note(x, "Перекрёсток лёг вместо прямой карты Лионеля. Хью проходит поперёк. Лишних ответвлений быть не должно. Забрать перекрёсток нельзя.", W / 2, 382, { size: 15 });
  }),
  head: H("head", 420, x => {
    title(x, "Голова, шляпа и щёки");
    const s = 94, X = W / 2 - s / 2, Y = 62;
    card(x, X, Y, s, "hat", { v: 6 });
    card(x, X, Y + s, s, "head", { py: "hugh" });
    card(x, X, Y + 2 * s, s, "plain", { sides: ["N", "S"], pts: false });
    card(x, X - s, Y + s, s, "mosquito", { n: 3, v: -3 });
    card(x, X + s, Y + s, s, "firefly", { n: 5, v: 5 });
    note(x, "москиты", X - s / 2, Y + 2 * s + 26, { size: 15, color: INK });
    note(x, "светлячки", X + 1.5 * s, Y + 2 * s + 26, { size: 15, color: INK });
    note(x, "Шляпа одна, на голову. Москиты и светлячки — только у щёк, справа или слева.", W / 2, 400, { size: 15 });
  }),
  coconut: H("coconut", 420, x => {
    title(x, "Кокос: хвост проходит под ним");
    const s = 96, X = 60, Y = 100;
    card(x, X, Y, s, "plain", { sides: ["W", "E"], pts: false }); card(x, X + s, Y, s, "hedgehog");
    arrow(x, X + 2 * s + 14, Y + s / 2, X + 2 * s + 64, Y + s / 2, INK);
    const X2 = 340; card(x, X2, Y, s, "plain", { sides: ["W", "E"], pts: false }); card(x, X2 + s, Y, s, "coconut");
    for (const [dx, dy] of [[1, 0], [0, -1], [0, 1]]) arrow(x, X2 + 1.5 * s + dx * s * .45, Y + s / 2 + dy * s * .45, X2 + 1.5 * s + dx * s * .9, Y + s / 2 + dy * s * .9, GOOD);
    note(x, "ёж уходит в сброс", X2 + 1.5 * s, Y + s + 80, { size: 15, color: BAD });
    note(x, "Кокос кладут перед питоном или на любую карту, кроме головы. Он лежит до конца игры, очков у него нет.", W / 2, 370, { size: 15 });
  }),
  // inline icons, 96 × 96 on transparent
  "ic-egg": () => { const c = createCanvas(96, 96), x = c.getContext("2d"); card(x, 4, 4, 88, "egg", { tails: { N: "jose", E: "giraffe", S: "lionel", W: "hugh" }, plain: true }); save("ic-egg", c, 90); },
  "ic-bandage": () => { const c = createCanvas(96, 96), x = c.getContext("2d"); card(x, 4, 4, 88, "bandage", { sides: ["W", "S"], pts: false, plain: true }); save("ic-bandage", c, 90); },
  "ic-head": () => { const c = createCanvas(96, 96), x = c.getContext("2d"); card(x, 4, 4, 88, "head", { pts: false, plain: true }); save("ic-head", c, 90); },
};
const only = process.argv.slice(2);
for (const [name, job] of Object.entries(jobs)) if (!only.length || only.includes(name)) await job();
