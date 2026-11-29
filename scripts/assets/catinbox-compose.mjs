// Our own schemes for «Кот в коробке» in the colours of the game: black cat cards with white numbers, the research board of
// four colour rows (red, blue, yellow, green — top to bottom, as in the book), the player board with four colour cells and
// the numbers of a hypothesis, cream tokens of «our» player, purple tokens of another, grey tokens of the unused kind (two
// players), black observation tokens. Every picture repeats a figure or a sentence of the Russian book (Choo Choo Games).
// Run: node scripts/assets/catinbox-compose.mjs [name…] → app/games/catinbox-art/<name>.webp (768 × 480).
import path from "node:path";
import { createCanvas, root, UIB, DISP, INK, text, tag, arrow, saver } from "./compose-kit.mjs";

const W = 768, H = 480;
const PAPER = "#F3EBDD", KRAFT = "#E3D3B8", DARK = "#1C1B20", MUTED = "#6B5E50";
const COL = { red: "#D9383A", blue: "#2E8FD6", yellow: "#F0BE22", green: "#33A160" };
const LIGHT = { red: "#F6C9C6", blue: "#C5E1F6", yellow: "#FBEAB4", green: "#C6E8D2" };
const ROWS = ["red", "blue", "yellow", "green"];
const TOKEN = { me: ["#FFF4DC", "#C47A1E"], other: ["#B48BE0", "#6A3FA0"], neutral: ["#C5CBD2", "#6E7883"] };

const save = saver(path.join(root, "app", "games", "catinbox-art"));
const only = process.argv.slice(2);

function sheet(draw) {
  const c = createCanvas(W, H), x = c.getContext("2d");
  x.fillStyle = PAPER; x.fillRect(0, 0, W, H);
  x.textBaseline = "alphabetic";
  draw(x);
  return c;
}
function rr(x, X, Y, w, h, r, fill, stroke, lw = 2) {
  x.beginPath(); x.roundRect(X, Y, w, h, r);
  if (fill) { x.fillStyle = fill; x.fill(); }
  if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); }
}
function disc(x, X, Y, r, fill, stroke, lw = 2) {
  x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2);
  if (fill) { x.fillStyle = fill; x.fill(); }
  if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); }
}
const num = (x, s, X, Y, size, color, font = DISP) => { x.font = font(size); x.fillStyle = color; x.textAlign = "center"; x.fillText(String(s), X, Y + size * 0.36); };

// a cat head: a round head with two ears
function catHead(x, X, Y, r, fill) {
  x.fillStyle = fill; x.beginPath(); x.arc(X, Y + r * 0.12, r, 0, Math.PI * 2); x.fill();
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(X + s * r * 0.95, Y - r * 0.05); x.lineTo(X + s * r * 0.75, Y - r * 1.05); x.lineTo(X + s * r * 0.2, Y - r * 0.72); x.closePath(); x.fill(); }
}
// a cat card (black, the number in two corners, a white cloud with a cat); edge — the colour declared for it
function card(x, X, Y, w, n, o = {}) {
  const h = w * 1.4;
  if (o.edge) rr(x, X - 6, Y - 6, w + 12, h + 12, 12, COL[o.edge]);
  if (o.back) { rr(x, X, Y, w, h, 8, "#1F4E79", "#0F2C47"); for (let i = 1; i < 4; i++) rr(x, X + w * 0.15, Y + h * i / 4 - 2, w * 0.7, 4, 2, "#2E6AA0"); return h; }
  rr(x, X, Y, w, h, 8, DARK, o.dim ? "#888" : "#000");
  disc(x, X + w / 2, Y + h / 2, w * 0.32, "#F4F1EA");
  catHead(x, X + w / 2, Y + h / 2 + w * 0.02, w * 0.15, DARK);
  num(x, n, X + w * 0.2, Y + w * 0.2, w * 0.26, "#fff", UIB);
  num(x, n, X + w * 0.8, Y + h - w * 0.2, w * 0.26, "#fff", UIB);
  if (o.dim) { x.fillStyle = "rgba(243,235,221,0.62)"; x.fillRect(X - 1, Y - 1, w + 2, h + 2); }
  return h;
}
// a player token: a disc with a small mark; an observation token: a black cat head
function token(x, X, Y, r, kind) {
  if (kind === "obs") { disc(x, X, Y, r, "#2A2A2E"); catHead(x, X, Y + r * 0.05, r * 0.55, "#55555C"); return; }
  const [f, s] = TOKEN[kind || "me"];
  disc(x, X + 1.5, Y + 2.5, r, "rgba(0,0,0,0.25)");
  disc(x, X, Y, r, f, s, Math.max(2, r * 0.14));
  disc(x, X, Y, r * 0.32, s);
}
function cross(x, X, Y, r, color = "#fff") {
  x.strokeStyle = color; x.lineWidth = Math.max(3, r * 0.3); x.lineCap = "round";
  x.beginPath(); x.moveTo(X - r, Y - r); x.lineTo(X + r, Y + r); x.moveTo(X + r, Y - r); x.lineTo(X - r, Y + r); x.stroke();
}
// the research board: rows of colours, cols numbers from 1; tokens { "red-5": "me" }; obs — numbers covered by observation
// tokens; mark — cells to outline; rows — which rows to draw
function grid(x, X, Y, cols, cell, o = {}) {
  const gap = Math.round(cell * 0.14), rows = o.rows || ROWS, w = cols * cell + (cols + 1) * gap, h = rows.length * cell + (rows.length + 1) * gap;
  rr(x, X, Y, w, h, 10, "#24232A");
  rows.forEach((row, j) => {
    for (let i = 1; i <= cols; i++) {
      const cx = X + gap + (i - 1) * (cell + gap), cy = Y + gap + j * (cell + gap);
      rr(x, cx, cy, cell, cell, 6, COL[row]);
      rr(x, cx + 4, cy + 4, cell - 8, cell - 8, 4, LIGHT[row]);
      num(x, i, cx + cell / 2, cy + cell / 2, cell * 0.36, "#3A3440", UIB);
      const k = (o.tokens || {})[row + "-" + i];
      if ((o.obs || []).includes(i)) token(x, cx + cell / 2, cy + cell / 2, cell * 0.4, "obs");
      else if (k) token(x, cx + cell / 2, cy + cell / 2, cell * 0.38, k);
      if ((o.mark || []).includes(row + "-" + i)) rr(x, cx - 3, cy - 3, cell + 6, cell + 6, 8, null, o.markColor || "#E0603B", 5);
    }
  });
  return { w, h, at: (row, i) => [X + gap + (i - 1) * (cell + gap) + cell / 2, Y + gap + rows.indexOf(row) * (cell + gap) + cell / 2] };
}
// the player board: red on top, blue on the right, green below, yellow on the left, the hypothesis numbers in the middle;
// open — colours whose cell shows its cross (the token removed); bid — the number with a token; bids — the numbers shown
function board(x, X, Y, s, o = {}) {
  const open = o.open || [], bids = o.bids === undefined ? [1, 2, 3] : o.bids;
  rr(x, X, Y, s, s * 1.18, 16, "#2A2930");
  const cx = X + s / 2, H2 = s * 1.18, cy = Y + H2 / 2, r = s * 0.12;
  const lobe = { red: [cx, Y + s * 0.13], green: [cx, Y + H2 - s * 0.13], yellow: [X + s * 0.13, cy], blue: [X + s - s * 0.13, cy] };
  // the four colour fields
  x.save(); x.beginPath(); x.roundRect(X, Y, s, H2, 16); x.clip();
  x.fillStyle = COL.red; x.fillRect(X, Y, s, H2 * 0.3);
  x.fillStyle = COL.green; x.fillRect(X, Y + H2 * 0.7, s, H2 * 0.3);
  x.fillStyle = COL.yellow; x.beginPath(); x.ellipse(X, cy, s * 0.32, H2 * 0.3, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = COL.blue; x.beginPath(); x.ellipse(X + s, cy, s * 0.32, H2 * 0.3, 0, 0, Math.PI * 2); x.fill();
  x.restore();
  for (const [c, [lx, ly]] of Object.entries(lobe)) {
    disc(x, lx, ly, r * 1.05, "rgba(0,0,0,0.28)");
    if (open.includes(c)) cross(x, lx, ly, r * 0.55, "#fff"); else token(x, lx, ly, r, o.kind || "me");
  }
  // the hypothesis numbers
  bids.forEach((b, i) => {
    const by = cy + (i - (bids.length - 1) / 2) * s * 0.2;
    x.fillStyle = "#F6F2EA"; x.beginPath(); x.ellipse(cx, by, s * 0.17, s * 0.085, 0, 0, Math.PI * 2); x.fill();
    if (o.bid === b) token(x, cx, by, s * 0.075, o.kind || "me"); else num(x, b, cx, by, s * 0.1, DARK, UIB);
  });
  return { lobe, h: H2 };
}
const label = (x, s, X, Y, o = {}) => text(x, s, X, Y, Object.assign({ size: 24, color: INK, font: UIB(o.size || 24) }, o));
const verdict = (x, s, X, Y, ok) => tag(x, s, X, Y, { bg: ok ? "#2F8A4E" : "#C2362F", size: 24 });

const plates = {
  first: () => sheet(x => {
    // the first player card: a black cat peeking with two round eyes, on red
    rr(x, 60, 80, 220, 300, 18, "#C8323A", "#7E1B22", 4);
    x.fillStyle = DARK; x.beginPath(); x.moveTo(70, 380); x.quadraticCurveTo(80, 170, 170, 150); x.quadraticCurveTo(250, 140, 270, 230); x.lineTo(270, 380); x.closePath(); x.fill();
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(170 + s * 70, 175); x.lineTo(170 + s * 92, 108); x.lineTo(170 + s * 20, 152); x.closePath(); x.fill(); }
    for (const ex of [135, 205]) { disc(x, ex, 260, 26, "#F4F1EA"); disc(x, ex, 260, 15, DARK); }
    label(x, "Карта первого игрока", 170, 430, { size: 22 });
    // a table of four seen from above: the card passes clockwise each round
    disc(x, 560, 230, 120, KRAFT, "#B9A47F", 3);
    const seats = [[560, 70], [720, 230], [560, 390], [400, 230]], cols = ["#E0603B", "#2E8FD6", "#33A160", "#8E5BC9"];
    seats.forEach(([sx, sy], i) => disc(x, sx, sy, 26, cols[i], "#fff", 4));
    rr(x, 540, 108, 40, 54, 6, "#C8323A", "#7E1B22", 2);
    x.strokeStyle = "#E0603B"; x.lineWidth = 6; x.lineCap = "round"; x.beginPath(); x.arc(560, 230, 150, -Math.PI / 2 + 0.35, -0.3); x.stroke();
    arrow(x, 560 + 150 * Math.cos(-0.45), 230 + 150 * Math.sin(-0.45), 560 + 150 * Math.cos(-0.25), 230 + 150 * Math.sin(-0.25));
    label(x, "Новый раунд — следующему", 560, 448, { size: 20 }); label(x, "по часовой стрелке", 560, 472, { size: 20 });
  }),
  deck: () => sheet(x => {
    for (let n = 1; n <= 9; n++) card(x, 34 + (n - 1) * 80, 40, 70, n);
    const rows = [[5, 9, "5 игроков"], [4, 8, "4 игрока"], [3, 6, "3 игрока"], [2, 5, "2 игрока"]];
    rows.forEach(([, top, name], i) => {
      const y = 196 + i * 66;
      rr(x, 28, y, (top - 1) * 80 + 82, 44, 22, ["#E0603B", "#D88A2B", "#2E8FD6", "#33A160"][i]);
      label(x, `${name}: карты 1–${top}`, 28 + ((top - 1) * 80 + 82) / 2, y + 30, { color: "#fff", size: 22 });
    });
  }),
  board: () => sheet(x => {
    board(x, 70, 40, 340);
    label(x, "Сторона «4 5»", 590, 70, { color: MUTED });
    label(x, "Фишки накрывают", 590, 130); label(x, "все крестики", 590, 160);
    label(x, "Гипотеза:", 590, 240); label(x, "1, 2 или 3 взятки", 590, 270);
    for (let i = 0; i < 6; i++) token(x, 500 + (i % 3) * 52 + (i > 2 ? 26 : 0), 360 + (i > 2 ? 44 : 0), 22, "me");
    label(x, "12 фишек", 580, 450, { size: 22, color: MUTED });
  }),
  // the side «2 3» for two and three: the numbers 1, 3, 4 (p. 4: for three only 1, 3 or 4)
  board23: () => sheet(x => {
    board(x, 70, 40, 340, { bids: [1, 3, 4] });
    label(x, "Сторона «2 3»", 590, 70, { color: MUTED });
    label(x, "Втроём гипотеза:", 590, 140); label(x, "1, 3 или 4 взятки", 590, 170);
    label(x, "Вдвоём гипотез", 590, 250); label(x, "не выдвигают", 590, 280);
    for (let i = 0; i < 6; i++) token(x, 500 + (i % 3) * 52 + (i > 2 ? 26 : 0), 360 + (i > 2 ? 44 : 0), 22, "me");
    label(x, "12 фишек", 580, 450, { size: 22, color: MUTED });
  }),
  research: () => sheet(x => {
    const g = grid(x, 48, 76, 9, 64);
    label(x, "Числа по возрастанию с 1", 48 + g.w / 2, 46);
  }),
  observe: () => sheet(x => {
    label(x, "Вчетвером: закрыто 9", 384, 36);
    grid(x, 154, 48, 9, 44, { obs: [9] });
    label(x, "Вдвоём: закрыто 6", 384, 290);
    grid(x, 274, 302, 6, 32, { obs: [6] });
  }),
  hypothesis: () => sheet(x => {
    board(x, 40, 40, 300, { bid: 2 });
    for (let i = 0; i < 5; i++) card(x, 400 + i * 52, 70, 62, [2, 3, 5, 6, 8][i]);
    card(x, 560, 270, 62, 0, { back: true });
    arrow(x, 520, 200, 560, 262);
    label(x, "1 карта — в сброс", 600, 410);
    label(x, "Гипотеза: 2 взятки", 190, 450);
  }),
  hypothesis3: () => sheet(x => {
    board(x, 40, 40, 300, { bid: 3, bids: [1, 3, 4] });
    for (let i = 0; i < 5; i++) card(x, 400 + i * 52, 70, 62, [1, 3, 4, 5, 6][i]);
    card(x, 560, 270, 62, 0, { back: true });
    arrow(x, 520, 200, 560, 262);
    label(x, "1 карта — в сброс", 600, 410);
    label(x, "Втроём: 1, 3 или 4. Гипотеза: 3", 190, 450, { size: 22 });
  }),
  declare: () => sheet(x => {
    const b = board(x, 30, 60, 220);
    card(x, 268, 160, 62, 5, { edge: "blue" });
    const g = grid(x, 380, 120, 6, 52, { tokens: { "blue-5": "me" }, mark: ["blue-5"] });
    arrow(x, 340, 200, g.at("blue", 5)[0] - 30, g.at("blue", 5)[1]);
    label(x, "Карта 5 — «синяя»", 384, 44);
  }),
  red: () => sheet(x => {
    for (const [i, ok] of [[0, false], [1, true]]) {
      const X = 30 + i * 384;
      grid(x, X + 6, 70, 8, 38, { rows: ["red"], tokens: ok ? { "red-3": "other" } : {} });
      card(x, X + 120, 160, 70, 8, { edge: "red" });
      verdict(x, ok ? "Можно" : "Нельзя", X + 155, 380, ok);
      label(x, ok ? "В красном ряду есть фишка игрока" : "В красном ряду нет фишек игроков", X + 155, 430, { size: 20, maxW: 340 });
    }
    x.fillStyle = "#CDBFA8"; x.fillRect(383, 40, 2, 400);
  }),
  offcolor: () => sheet(x => {
    const b = board(x, 40, 50, 260, { open: ["blue"] });
    token(x, b.lobe.blue[0] + 70, b.lobe.blue[1] - 80, 30, "me");
    arrow(x, b.lobe.blue[0] + 10, b.lobe.blue[1] - 20, b.lobe.blue[0] + 50, b.lobe.blue[1] - 62);
    card(x, 390, 90, 80, 7, { edge: "blue" }); label(x, "ведущий цвет", 430, 260, { size: 20, maxW: 140 });
    card(x, 580, 90, 80, 3, { edge: "red" }); label(x, "объявлен красный", 620, 260, { size: 20, maxW: 140 });
    label(x, "Синий цвет — до конца раунда нельзя", 520, 410, { maxW: 380 });
  }),
  trick: () => sheet(x => {
    const cards = [[7, "yellow", "ведущий"], [9, "green", ""], [3, "red", ""], [6, "red", "берёт"]];
    cards.forEach(([n, c, l], i) => {
      const X = 60 + i * 170;
      card(x, X, 80, 100, n, { edge: c, dim: i < 3 && i !== 2 });
      if (l) tag(x, l, X + 50, 330, { bg: l === "берёт" ? "#2F8A4E" : "#6B5E50", size: 22 });
    });
    label(x, "Красный — козырь: старшая красная берёт взятку", 384, 420, { size: 22 });
  }),
  paradox: () => sheet(x => {
    board(x, 30, 60, 220, { open: ["blue", "yellow"] });
    card(x, 278, 80, 60, 4); card(x, 278, 190, 60, 6);
    grid(x, 370, 90, 6, 52, { rows: ["red", "green"], tokens: { "red-4": "other", "red-6": "other", "green-4": "other", "green-6": "other" }, mark: ["red-4", "red-6", "green-4", "green-6"], markColor: "#C2362F" });
    verdict(x, "Парадокс!", 384, 400, false);
  }),
  bonus: () => sheet(x => {
    const t = { "blue-2": "me", "yellow-2": "me", "yellow-3": "me", "green-2": "me", "green-3": "me", "red-6": "me", "yellow-5": "other", "red-2": "other", "blue-3": "other", "green-6": "other" };
    grid(x, 60, 50, 8, 60, { tokens: t, mark: ["blue-2", "yellow-2", "yellow-3", "green-2", "green-3"], markColor: "#2F8A4E" });
    tag(x, "Группа из 5 фишек — 5 бонусных очков", 384, 410, { bg: "#2F8A4E", size: 24 });
  }),
  two: () => sheet(x => {
    card(x, 40, 60, 60, 2); card(x, 110, 60, 60, 2); card(x, 180, 60, 60, 4);
    card(x, 70, 170, 50, 0, { back: true }); card(x, 140, 170, 50, 0, { back: true });
    label(x, "5 карт в центре", 140, 330, { size: 22 });
    grid(x, 300, 60, 6, 56, { tokens: { "green-2": "neutral", "yellow-2": "neutral", "green-4": "neutral" }, obs: [6], mark: ["green-2", "yellow-2", "green-4"], markColor: "#6B5E50" });
    label(x, "Повтор числа — жёлтый ряд", 500, 400, { size: 22 });
  }),
};

for (const [name, make] of Object.entries(plates)) if (!only.length || only.includes(name)) save(name, make(), 80);
