// Our own schemes for «Мой магазин игрушек» in the colours of the game: cards of 2 × 2 squares (light blue — plush animals,
// purple — dolls, red — cars, green — sports goods), simple drawn toys with their names, the cash register card, the coin
// counter, money tokens and award tokens. The coin examples repeat examples 1 and 2 of the book (p. 4) on a shop of our own.
// Run: node scripts/assets/toyshop-compose.mjs [name…] → app/games/toyshop-art/<name>.webp (768 × 480).
import path from "node:path";
import { createCanvas, root, UI, UIB, DISP, INK, text, tag, arrow, saver } from "./compose-kit.mjs";

const W = 768, H = 480;
const PAPER = "#FBF3E6", MUTED = "#6E5A4B";
const COL = { blue: "#45B7E6", purple: "#9A5BC4", red: "#E0473C", green: "#8DC63F" };
const DEEP = { blue: "#2C86B3", purple: "#6E3896", red: "#A82A22", green: "#5E8F21" };
const TYPE = { blue: "plush", purple: "doll", red: "car", green: "sport" };
const save = saver(path.join(root, "app", "games", "toyshop-art"));
const only = process.argv.slice(2);

function sheet(draw) {
  const c = createCanvas(W, H), x = c.getContext("2d");
  x.fillStyle = PAPER; x.fillRect(0, 0, W, H); x.textBaseline = "alphabetic";
  draw(x); return c;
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
const label = (x, s, X, Y, o = {}) => text(x, s, X, Y, Object.assign({ size: 22, color: INK, font: UIB(o.size || 22) }, o));

// a toy drawn simply, each of the 20 toys of the book by its own shape (so that «5 different» look different); s — its size
const NAME_TYPE = { "мишка": "plush", "единорог": "plush", "кот": "plush", "зайчик": "plush", "щенок": "plush",
  "принцесса": "doll", "кукла-врач": "doll", "балерина": "doll", "малыш": "doll", "русалочка": "doll",
  "паровоз": "car", "спорт. машинка": "car", "кран": "car", "пожарная": "car", "ракета": "car",
  "мяч": "sport", "ролики": "sport", "ракетки": "sport", "велосипед": "sport", "надувной круг": "sport" };
function toy(x, name, X, Y, s) {
  const ink = "#3A2A22", line = (w = 2) => { x.strokeStyle = ink; x.lineWidth = w; x.lineCap = "round"; x.lineJoin = "round"; };
  const eyes = (dy = -0.06, gap = 0.13) => { disc(x, X - s * gap, Y + s * dy, s * 0.04, ink); disc(x, X + s * gap, Y + s * dy, s * 0.04, ink); };
  const poly = (pts, fill) => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(X + a * s, Y + b * s) : x.moveTo(X + a * s, Y + b * s))); x.closePath(); x.fillStyle = fill; x.fill(); line(); x.stroke(); };
  const wheel = (a, b, r) => disc(x, X + a * s, Y + b * s, r * s, "#333", "#111", 2);
  const doll = (dress, hair = "#E9B23A") => {
    if (dress) poly([[-0.3, 0.45], [0, 0.02], [0.3, 0.45]], dress);
    disc(x, X, Y - s * 0.18, s * 0.24, hair, ink, 2); disc(x, X, Y - s * 0.12, s * 0.17, "#F6D9BF");
    disc(x, X - s * 0.06, Y - s * 0.14, s * 0.025, ink); disc(x, X + s * 0.06, Y - s * 0.14, s * 0.025, ink);
  };
  switch (name) {
    case "мишка":
      for (const d of [-1, 1]) disc(x, X + d * s * 0.32, Y - s * 0.3, s * 0.16, "#C98B4E", ink, 2);
      disc(x, X, Y, s * 0.38, "#D99A5B", ink, 2.5); disc(x, X, Y + s * 0.1, s * 0.15, "#F2D3AE"); eyes(); disc(x, X, Y + s * 0.06, s * 0.045, ink); break;
    case "щенок":
      disc(x, X, Y, s * 0.36, "#F1E4D0", ink, 2.5);
      for (const d of [-1, 1]) { x.fillStyle = "#B5702F"; x.beginPath(); x.ellipse(X + d * s * 0.36, Y + s * 0.05, s * 0.12, s * 0.26, d * 0.25, 0, Math.PI * 2); x.fill(); line(); x.stroke(); }
      eyes(); disc(x, X, Y + s * 0.1, s * 0.06, ink); break;
    case "кот":
      for (const d of [-1, 1]) poly([[d * 0.34, -0.12], [d * 0.3, -0.46], [d * 0.08, -0.3]], "#9AA3AD");
      disc(x, X, Y, s * 0.36, "#AEB6BF", ink, 2.5); eyes(-0.04);
      line(1.5); for (const d of [-1, 1]) { x.beginPath(); x.moveTo(X + d * s * 0.1, Y + s * 0.1); x.lineTo(X + d * s * 0.42, Y + s * 0.05); x.moveTo(X + d * s * 0.1, Y + s * 0.14); x.lineTo(X + d * s * 0.42, Y + s * 0.18); x.stroke(); } break;
    case "зайчик":
      for (const d of [-1, 1]) { x.fillStyle = "#FFFFFF"; x.beginPath(); x.ellipse(X + d * s * 0.14, Y - s * 0.42, s * 0.08, s * 0.24, d * 0.15, 0, Math.PI * 2); x.fill(); line(); x.stroke(); }
      disc(x, X, Y + s * 0.02, s * 0.32, "#FFFFFF", ink, 2.5); eyes(-0.02, 0.11); disc(x, X, Y + s * 0.1, s * 0.05, "#F07AB0"); break;
    case "единорог":
      poly([[-0.07, -0.3], [0, -0.62], [0.07, -0.3]], "#F2C230");
      disc(x, X, Y, s * 0.34, "#FFFFFF", ink, 2.5); x.fillStyle = "#F07AB0"; x.beginPath(); x.ellipse(X - s * 0.3, Y - s * 0.12, s * 0.1, s * 0.22, 0.3, 0, Math.PI * 2); x.fill(); eyes(-0.02, 0.11); break;
    case "принцесса": doll("#F07AB0"); poly([[-0.16, -0.4], [-0.16, -0.54], [-0.08, -0.46], [0, -0.58], [0.08, -0.46], [0.16, -0.54], [0.16, -0.4]], "#F2C230"); break;
    case "кукла-врач": doll("#FFFFFF", "#8A5A3A"); rr(x, X - s * 0.16, Y - s * 0.48, s * 0.32, s * 0.12, 3, "#FFFFFF", ink, 2); x.fillStyle = "#E0473C"; x.fillRect(X - s * 0.02, Y - s * 0.46, s * 0.04, s * 0.08); x.fillRect(X - s * 0.05, Y - s * 0.43, s * 0.1, s * 0.03); break;
    case "балерина": doll(null, "#3A2A22"); x.fillStyle = "#F9B8D6"; x.beginPath(); x.ellipse(X, Y + s * 0.2, s * 0.36, s * 0.1, 0, 0, Math.PI * 2); x.fill(); line(); x.stroke(); line(3); x.beginPath(); x.moveTo(X - s * 0.06, Y + s * 0.28); x.lineTo(X - s * 0.08, Y + s * 0.48); x.moveTo(X + s * 0.06, Y + s * 0.28); x.lineTo(X + s * 0.08, Y + s * 0.48); x.stroke(); break;
    case "малыш": disc(x, X, Y - s * 0.02, s * 0.3, "#9ED3F0", ink, 2); disc(x, X, Y + s * 0.02, s * 0.22, "#F6D9BF"); eyes(0, 0.08); disc(x, X, Y + s * 0.14, s * 0.04, "#F07AB0"); rr(x, X - s * 0.2, Y + s * 0.28, s * 0.4, s * 0.18, 8, "#FFFFFF", ink, 2); break;
    case "русалочка": doll(null, "#E0473C"); poly([[-0.14, 0.04], [0.14, 0.04], [0.06, 0.34], [0.2, 0.46], [-0.2, 0.46], [-0.06, 0.34]], "#33B48E"); break;
    case "паровоз":
      rr(x, X - s * 0.42, Y - s * 0.08, s * 0.5, s * 0.26, 6, "#2F7D4A", ink, 2); rr(x, X + s * 0.08, Y - s * 0.3, s * 0.32, s * 0.48, 4, "#C0392B", ink, 2);
      rr(x, X - s * 0.34, Y - s * 0.3, s * 0.1, s * 0.22, 2, "#333", ink, 2); wheel(-0.28, 0.24, 0.1); wheel(0, 0.24, 0.1); wheel(0.26, 0.24, 0.1); break;
    case "спорт. машинка":
      poly([[-0.46, 0.14], [-0.4, -0.02], [-0.14, -0.06], [0.04, -0.22], [0.28, -0.22], [0.46, -0.02], [0.46, 0.14]], "#2C86B3"); wheel(-0.26, 0.17, 0.1); wheel(0.28, 0.17, 0.1); break;
    case "кран":
      rr(x, X - s * 0.42, Y + s * 0.02, s * 0.7, s * 0.2, 4, "#F2C230", ink, 2); rr(x, X + s * 0.1, Y - s * 0.16, s * 0.2, s * 0.18, 3, "#F2C230", ink, 2);
      line(4); x.beginPath(); x.moveTo(X - s * 0.1, Y + s * 0.02); x.lineTo(X - s * 0.3, Y - s * 0.44); x.stroke(); line(2); x.beginPath(); x.moveTo(X - s * 0.3, Y - s * 0.44); x.lineTo(X - s * 0.3, Y - s * 0.16); x.stroke();
      wheel(-0.26, 0.26, 0.09); wheel(0.12, 0.26, 0.09); break;
    case "пожарная":
      rr(x, X - s * 0.44, Y - s * 0.1, s * 0.88, s * 0.3, 5, "#E0473C", ink, 2); rr(x, X + s * 0.14, Y - s * 0.28, s * 0.3, s * 0.2, 4, "#E0473C", ink, 2);
      line(2); x.beginPath(); x.moveTo(X - s * 0.4, Y - s * 0.2); x.lineTo(X + s * 0.1, Y - s * 0.2); for (let k = 0; k < 5; k++) { x.moveTo(X - s * 0.36 + k * s * 0.11, Y - s * 0.24); x.lineTo(X - s * 0.36 + k * s * 0.11, Y - s * 0.16); } x.stroke();
      wheel(-0.26, 0.24, 0.1); wheel(0.26, 0.24, 0.1); break;
    case "ракета":
      poly([[0, -0.5], [0.16, -0.2], [0.16, 0.28], [-0.16, 0.28], [-0.16, -0.2]], "#ECEFF3"); poly([[-0.16, 0.08], [-0.32, 0.36], [-0.16, 0.28]], "#E0473C"); poly([[0.16, 0.08], [0.32, 0.36], [0.16, 0.28]], "#E0473C");
      disc(x, X, Y - s * 0.08, s * 0.08, "#9ED3F0", ink, 2); poly([[-0.1, 0.28], [0, 0.48], [0.1, 0.28]], "#F2C230"); break;
    case "мяч":
      disc(x, X, Y, s * 0.36, "#FFF7E6", ink, 2.5); x.strokeStyle = "#E0473C"; x.lineWidth = s * 0.08; x.beginPath(); x.arc(X, Y, s * 0.26, -0.9, 0.9); x.stroke();
      x.strokeStyle = "#2C86B3"; x.beginPath(); x.arc(X, Y, s * 0.26, Math.PI - 0.9, Math.PI + 0.9); x.stroke(); break;
    case "ролики":
      poly([[-0.2, -0.4], [0.04, -0.4], [0.06, 0], [0.36, 0.06], [0.36, 0.22], [-0.24, 0.22]], "#F07AB0"); wheel(-0.16, 0.32, 0.08); wheel(0.06, 0.32, 0.08); wheel(0.28, 0.32, 0.08); break;
    case "ракетки":
      for (const d of [-1, 1]) { x.save(); x.translate(X + d * s * 0.1, Y); x.rotate(d * 0.45); x.fillStyle = "#FFF7E6"; x.beginPath(); x.ellipse(0, -s * 0.16, s * 0.15, s * 0.21, 0, 0, Math.PI * 2); x.fill(); x.strokeStyle = d < 0 ? "#2C86B3" : "#E0473C"; x.lineWidth = s * 0.05; x.stroke(); x.fillStyle = ink; x.fillRect(-s * 0.025, s * 0.05, s * 0.05, s * 0.32); x.restore(); } break;
    case "велосипед":
      for (const d of [-1, 1]) disc(x, X + d * s * 0.26, Y + s * 0.16, s * 0.17, null, ink, 3);
      line(3); x.strokeStyle = "#9A5BC4"; x.beginPath(); x.moveTo(X - s * 0.26, Y + s * 0.16); x.lineTo(X - s * 0.04, Y - s * 0.12); x.lineTo(X + s * 0.18, Y - s * 0.12); x.lineTo(X + s * 0.26, Y + s * 0.16); x.moveTo(X - s * 0.04, Y - s * 0.12); x.lineTo(X + s * 0.02, Y + s * 0.16); x.lineTo(X + s * 0.18, Y - s * 0.12); x.moveTo(X + s * 0.18, Y - s * 0.12); x.lineTo(X + s * 0.14, Y - s * 0.26); x.stroke(); break;
    case "надувной круг":
      disc(x, X, Y, s * 0.38, "#F07AB0", ink, 2.5); for (let k = 0; k < 4; k++) { x.strokeStyle = "#FFFFFF"; x.lineWidth = s * 0.1; x.beginPath(); x.arc(X, Y, s * 0.28, k * Math.PI / 2, k * Math.PI / 2 + 0.5); x.stroke(); }
      disc(x, X, Y, s * 0.17, COL.green, ink, 2); break;
    default: disc(x, X, Y, s * 0.3, "#FFFFFF", ink, 2);
  }
}
// a card of 2 × 2 squares: q = [TL, TR, BL, BR], each [colour, toy name | null]; a square without a toy is part of the area
function card(x, X, Y, s, q, o = {}) {
  const h = s / 2;
  q.forEach(([c, name], i) => {
    const cx = X + (i % 2) * h, cy = Y + Math.floor(i / 2) * h;
    x.fillStyle = COL[c]; x.fillRect(cx, cy, h, h);
    // a fine diamond pattern, as on the cards
    x.save(); x.beginPath(); x.rect(cx, cy, h, h); x.clip(); x.strokeStyle = "rgba(255,255,255,0.16)"; x.lineWidth = 1.5;
    for (let k = -h; k < h * 2; k += 12) { x.beginPath(); x.moveTo(cx + k, cy); x.lineTo(cx + k + h, cy + h); x.moveTo(cx + k + h, cy); x.lineTo(cx + k, cy + h); x.stroke(); }
    x.restore();
    if (name) {
      toy(x, name, cx + h / 2, cy + h * (o.names === false ? 0.5 : 0.42), h * (o.names === false ? 0.78 : 0.64));
      if (o.names !== false) {
        // the name under the toy, in two lines when it is too wide
        x.font = UIB(Math.max(11, h * 0.16)); x.fillStyle = "#fff"; x.textAlign = "center";
        const words = name.split(" "), two = words.length > 1 && x.measureText(name).width > h * 0.94;
        if (two) { x.fillText(words[0], cx + h / 2, cy + h - h * 0.22); x.fillText(words.slice(1).join(" "), cx + h / 2, cy + h - h * 0.05); }
        else x.fillText(name, cx + h / 2, cy + h - h * 0.06);
      }
    }
  });
  rr(x, X, Y, s, s, 6, null, o.edge || "rgba(60,40,30,0.55)", o.edge ? 6 : 2);
}
// the start card: four colours and a cash register in the middle
function register(x, X, Y, s, q = ["red", "green", "blue", "purple"], o = {}) {
  card(x, X, Y, s, q.map(c => [c, null]), o);
  const m = s / 2;
  rr(x, X + m - s * 0.28, Y + m - s * 0.12, s * 0.56, s * 0.3, 6, "#F1ECE2", "#6B5A4A", 2.5);
  rr(x, X + m - s * 0.2, Y + m - s * 0.3, s * 0.4, s * 0.2, 5, "#E3DACB", "#6B5A4A", 2.5);
  rr(x, X + m - s * 0.12, Y + m - s * 0.26, s * 0.24, s * 0.08, 3, "#7FC6A4");
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) rr(x, X + m - s * 0.2 + i * s * 0.14, Y + m - s * 0.06 + j * s * 0.09, s * 0.1, s * 0.06, 2, "#B7AA98");
}
function bill(x, X, Y, w = 70) { rr(x, X, Y, w, w * 0.45, 5, "#7DBB5A", "#3F7A2A", 2); x.font = UIB(w * 0.26); x.fillStyle = "#fff"; x.textAlign = "center"; x.fillText("10", X + w / 2, Y + w * 0.32); }
function award(x, X, Y, r, c) {
  disc(x, X, Y, r, COL[c] || "#F3E9D6", "#7A5B2F", 3);
  x.fillStyle = "#F2C230"; x.strokeStyle = "#8A6516"; x.lineWidth = 2;
  x.beginPath(); x.moveTo(X - r * 0.36, Y - r * 0.4); x.lineTo(X + r * 0.36, Y - r * 0.4); x.lineTo(X + r * 0.22, Y + r * 0.05); x.lineTo(X - r * 0.22, Y + r * 0.05); x.closePath(); x.fill(); x.stroke();
  rr(x, X - r * 0.07, Y + r * 0.05, r * 0.14, r * 0.2, 2, "#F2C230"); rr(x, X - r * 0.26, Y + r * 0.25, r * 0.52, r * 0.14, 3, "#F2C230", "#8A6516", 2);
}
function pawn(x, X, Y, c) { disc(x, X, Y - 16, 9, c, "#333", 2); rr(x, X - 9, Y - 8, 18, 22, 6, c, "#333", 2); }
function track(x, X, Y, cell, from, to) {
  for (let i = 0; i <= 10; i++) {
    rr(x, X + i * (cell + 4), Y, cell, cell, 8, i === 10 ? "#F2C230" : "#FFFFFF", "#9C7B5C", 2);
    const cx = X + i * (cell + 4) + cell / 2;
    if (i === 0) { x.strokeStyle = INK; x.fillStyle = INK; x.lineWidth = Math.max(2, cell * 0.08); x.beginPath(); x.moveTo(cx - cell * 0.25, Y + cell / 2); x.lineTo(cx + cell * 0.12, Y + cell / 2); x.stroke();
      x.beginPath(); x.moveTo(cx + cell * 0.28, Y + cell / 2); x.lineTo(cx + cell * 0.06, Y + cell * 0.33); x.lineTo(cx + cell * 0.06, Y + cell * 0.67); x.closePath(); x.fill(); }
    else { x.font = UIB(cell * 0.42); x.fillStyle = INK; x.textAlign = "center"; x.fillText(String(i), cx, Y + cell * 0.65); }
  }
}
const cross = (x, X, Y, r) => { disc(x, X, Y, r, "#D8342C", "#fff", 3); x.strokeStyle = "#fff"; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.moveTo(X - r * 0.4, Y - r * 0.4); x.lineTo(X + r * 0.4, Y + r * 0.4); x.moveTo(X + r * 0.4, Y - r * 0.4); x.lineTo(X - r * 0.4, Y + r * 0.4); x.stroke(); };
const check = (x, X, Y, r) => { disc(x, X, Y, r, "#3DA34A", "#fff", 3); x.strokeStyle = "#fff"; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.moveTo(X - r * 0.45, Y); x.lineTo(X - r * 0.1, Y + r * 0.35); x.lineTo(X + r * 0.45, Y - r * 0.35); x.stroke(); };

// the shop of the coin examples: [col, row] → a card; S — the card size, O — the top left corner
const S = 168, O = [14, 30];
const at = (c, r) => [O[0] + c * S, O[1] + r * S];
const BEAR = [["blue", "мишка"], ["blue", null], ["blue", null], ["blue", null]];
const NEW1 = [["blue", "зайчик"], ["blue", null], ["red", "ракета"], ["green", "велосипед"]];
const A = [["red", "пожарная"], ["green", "ракетки"], ["blue", "кот"], ["blue", null]];
const B = [["green", "надувной круг"], ["purple", "принцесса"], ["blue", "мишка"], ["blue", null]];
const NEW2 = [["green", "велосипед"], ["purple", "малыш"], ["red", "паровоз"], ["red", null]];
function shop(x, withNew2) {
  const [rx, ry] = at(1, 1); register(x, rx, ry, S);
  card(x, ...at(0, 1), S, A); card(x, ...at(2, 1), S, B); card(x, ...at(2, 0), S, BEAR);
  card(x, ...at(1, 0), S, NEW1, { edge: withNew2 ? null : "#2E9E44" });
  if (withNew2) card(x, ...at(0, 0), S, NEW2, { edge: "#2E9E44" });
}

const plates = {
  start: () => sheet(x => {
    label(x, "Счётчик монет", 384, 70, { size: 28 });
    track(x, 70, 120, 52, 0, 0);
    pawn(x, 82, 250, "#E0473C"); pawn(x, 108, 250, "#2C86B3"); pawn(x, 134, 250, "#5E8F21");
    label(x, "Фишки — у деления со стрелочкой", 384, 330, { size: 24 });
    label(x, "Остальные фишки — в коробку", 384, 380, { size: 20, color: MUTED });
  }),
  // the shop of 4 × 4 around the register, which may stand anywhere inside it
  shop: () => sheet(x => {
    const s = 86, X0 = 60, Y0 = 50;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) rr(x, X0 + c * s, Y0 + r * s, s - 4, s - 4, 6, null, "#C9B69B", 2);
    register(x, X0 + 2 * s, Y0 + s, s - 4);
    card(x, X0 + 2 * s, Y0, s - 4, [["blue", "мишка"], ["blue", null], ["blue", null], ["blue", null]], { names: false });
    card(x, X0 + 3 * s, Y0 + s, s - 4, [["green", "мяч"], ["purple", "малыш"], ["red", "кран"], ["red", null]], { names: false });
    label(x, "Магазин —", 585, 120, { size: 30 }); label(x, "4 на 4 карточки", 585, 158, { size: 30 });
    label(x, "Касса может стоять", 585, 250, { size: 26, color: MUTED }); label(x, "где угодно внутри", 585, 284, { size: 26, color: MUTED });
    label(x, "У каждого своя касса", 585, 380, { size: 26, color: MUTED });
  }),
  // the deck and the 4 open cards in the middle of the table
  deck: () => sheet(x => {
    for (let i = 0; i < 4; i++) rr(x, 70 + i * 5, 140 - i * 5, 170, 170, 10, i === 3 ? "#D98446" : "#C4703A", "#7A3E18", 3);
    label(x, "Стопка рубашкой вверх", 165, 360, { size: 20 });
    const q = [[["red", "кран"], ["green", "мяч"], ["blue", "единорог"], ["blue", null]], [["green", "ролики"], ["green", null], ["blue", "щенок"], ["red", "ракета"]],
      [["purple", "балерина"], ["blue", "кот"], ["red", "ракета"], ["red", null]], [["blue", "мишка"], ["blue", null], ["purple", "малыш"], ["green", "ракетки"]]];
    q.forEach((c, i) => card(x, 360 + (i % 2) * 180, 50 + Math.floor(i / 2) * 180, 165, c));
    label(x, "4 открытые карточки", 538, 440, { size: 20 });
  }),
  setup: () => sheet(x => {
    // the coin counter with the pawns at the arrow
    rr(x, 24, 24, 330, 150, 14, "#F3E2C3", "#9C7B5C", 2); label(x, "Счётчик монет", 189, 56);
    track(x, 38, 80, 24, 0, 0); pawn(x, 50, 150, "#E0473C"); pawn(x, 74, 150, "#2C86B3"); pawn(x, 98, 150, "#5E8F21");
    for (let i = 0; i < 4; i++) bill(x, 380 + i * 26, 40 + i * 10, 74);
    label(x, "Жетоны денег", 455, 150);
    const cs = ["blue", "purple", "red", "green"]; cs.forEach((c, i) => award(x, 580 + (i % 2) * 64, 60 + Math.floor(i / 2) * 64, 28, c));
    award(x, 720, 92, 28, null); label(x, "Награды", 660, 175);
    // the register cards and the open cards
    [["red", "green", "blue", "purple"], ["blue", "red", "purple", "green"], ["green", "purple", "red", "blue"]].forEach((q, i) => register(x, 40 + i * 130, 220, 110, q));
    label(x, "Каждому — касса", 200, 360);
    rr(x, 470, 210, 110, 110, 8, "#C4703A", "#7A3E18", 3); rr(x, 476, 216, 110, 110, 8, "#D98446", "#7A3E18", 3);
    const open = [[["red", "кран"], ["green", "мяч"], ["blue", "единорог"], ["blue", null]], [["green", "ролики"], ["green", null], ["blue", "щенок"], ["red", "ракета"]]];
    const open2 = [[["purple", "балерина"], ["blue", "кот"], ["red", "ракета"], ["red", null]], [["blue", "мишка"], ["blue", null], ["purple", "малыш"], ["green", "ракетки"]]];
    [...open, ...open2].forEach((q, i) => card(x, 600 + (i % 2) * 84, 210 + Math.floor(i / 2) * 84, 78, q, { names: false }));
    label(x, "Стопка и 4 открытые", 540, 440);
  }),
  types: () => sheet(x => {
    const cols = [["blue", "Плюшевые животные", ["мишка", "единорог", "кот", "зайчик", "щенок"]], ["purple", "Куклы", ["принцесса", "кукла-врач", "балерина", "малыш", "русалочка"]],
      ["red", "Современные машинки", ["паровоз", "спорт. машинка", "кран", "пожарная", "ракета"]], ["green", "Спортивные товары", ["мяч", "ролики", "ракетки", "велосипед", "надувной круг"]]];
    cols.forEach(([c, name, toys], i) => {
      const X = 18 + i * 186;
      rr(x, X, 24, 174, 174, 10, COL[c], DEEP[c], 3); toy(x, toys[0], X + 87, 104, 120);
      label(x, name, X + 87, 236, { size: 19, maxW: 172, lh: 22 });
      toys.forEach((t, k) => { x.font = UI(18); x.fillStyle = MUTED; x.textAlign = "center"; x.fillText(t === "пожарная" ? "пожарная машина" : t === "спорт. машинка" ? "спортивная машинка" : t, X + 87, 300 + k * 30); });
    });
  }),
  place: () => sheet(x => {
    const s = 92, X0 = 290, Y0 = 130;
    register(x, X0 + s, Y0 + s, s);
    card(x, X0 + s, Y0, s, [["blue", "мишка"], ["blue", null], ["blue", null], ["blue", null]], { names: false });
    card(x, X0 + 2 * s, Y0 + s, s, [["green", "мяч"], ["purple", "малыш"], ["red", "кран"], ["red", null]], { names: false });
    card(x, X0 + 2 * s, Y0, s, [["purple", "балерина"], ["green", "ролики"], ["blue", "кот"], ["blue", null]], { names: false, edge: "#2E9E44" });
    check(x, X0 + 3 * s - 6, Y0 + 6, 20);
    // wrong: shifted half a card, only a corner, turned
    x.globalAlpha = 0.9;
    card(x, X0, Y0 + s + s / 2, s, [["red", "паровоз"], ["green", "мяч"], ["purple", "малыш"], ["purple", null]], { names: false, edge: "#D8342C" }); cross(x, X0 + 12, Y0 + s + s / 2 + 12, 18);
    card(x, X0, Y0 - s, s, [["green", "ролики"], ["green", null], ["purple", "принцесса"], ["blue", "единорог"]], { names: false, edge: "#D8342C" }); cross(x, X0 + 12, Y0 - s + 12, 18);
    x.save(); x.translate(X0 + 2 * s + s / 2, Y0 + 2 * s + s / 2); x.rotate(Math.PI / 2); card(x, -s / 2, -s / 2, s, [["blue", "зайчик"], ["green", "мяч"], ["red", "ракета"], ["red", null]], { names: false, edge: "#D8342C" }); x.restore();
    cross(x, X0 + 2 * s + 12, Y0 + 2 * s + 12, 18);
    x.globalAlpha = 1;
    label(x, "Со сдвигом", X0 - 70, Y0 + 2 * s + 10, { size: 20 }); label(x, "Углом", X0 - 70, Y0 - s / 2, { size: 20 }); label(x, "Повёрнута", X0 + 3 * s + 70, Y0 + 2.5 * s, { size: 20 });
    label(x, "Целой стороной", X0 + 3 * s + 90, Y0 + s / 2, { size: 20, color: "#2E7D32" });
  }),
  coins: () => sheet(x => {
    shop(x, false);
    tag(x, "голубая: 2", 660, 70, { bg: DEEP.blue }); tag(x, "красная: 1", 660, 130, { bg: DEEP.red }); tag(x, "зелёная: 2", 660, 190, { bg: DEEP.green });
    tag(x, "Всего 5", 660, 270, { bg: "#2E9E44", size: 26 });
    label(x, "Новая карточка — в зелёной рамке", 660, 430, { size: 18, maxW: 200, lh: 22 });
  }),
  nocoins: () => sheet(x => {
    shop(x, true);
    tag(x, "велосипед: 0", 660, 70, { bg: "#8A7A6A" }); tag(x, "малыш: 0", 660, 130, { bg: "#8A7A6A" }); tag(x, "красная: 3", 660, 190, { bg: DEEP.red });
    tag(x, "Всего 3", 660, 270, { bg: "#2E9E44", size: 26 });
    label(x, "Паровоз, ракета и пожарная — одна область", 660, 410, { size: 18, maxW: 200, lh: 22 });
  }),
  counter: () => sheet(x => {
    label(x, "Фишка была на 8, получено 5 монет", 384, 60);
    track(x, 70, 110, 52, 0, 0);
    x.globalAlpha = 0.35; pawn(x, 70 + 8 * 56 + 26, 210, "#E0473C"); x.globalAlpha = 1;
    pawn(x, 70 + 3 * 56 + 26, 210, "#E0473C");
    label(x, "8 + 5 = 13: прошла деление 10 — жетон денег, фишка встаёт на 3", 384, 290, { size: 20, maxW: 700 });
    bill(x, 330, 340, 110); label(x, "= 10 монет", 520, 380);
  }),
  collection: () => sheet(x => {
    const cars = ["паровоз", "спорт. машинка", "кран", "пожарная", "ракета"];
    cars.forEach((n, i) => { const X = 30 + i * 146; rr(x, X, 70, 130, 130, 8, COL.red, DEEP.red, 3); toy(x, n, X + 65, 125, 90); x.font = UIB(16); x.fillStyle = "#fff"; x.textAlign = "center"; x.fillText(n, X + 65, 188); });
    label(x, "5 разных машинок", 384, 50);
    arrow(x, 384, 230, 384, 280);
    award(x, 384, 350, 56, "red");
    label(x, "«Самые современные машинки» — тому, кто собрал первым", 384, 450, { size: 20 });
  }),
  majority: () => sheet(x => {
    const rows = [["Маша", "мишка", 5], ["Женя", "щенок", 7]];
    rows.forEach(([who, t, n], j) => {
      const Y = 60 + j * 170;
      label(x, who, 70, Y + 70, { size: 24 });
      for (let i = 0; i < n; i++) { rr(x, 130 + i * 70, Y + 20, 62, 62, 6, COL.blue, DEEP.blue, 2); toy(x, t, 130 + i * 70 + 31, Y + 51, 46); }
      label(x, `${n} × ${t}`, 290, Y + 120, { size: 20, color: MUTED });
    });
    award(x, 690, 290, 48, "blue");
    label(x, "Награда — Жене", 640, 380); label(x, "Поровну — всем", 640, 420, { size: 20, color: MUTED });
  }),
  final: () => sheet(x => {
    for (let i = 0; i < 3; i++) bill(x, 40 + i * 24, 70 + i * 12, 120);
    label(x, "3 × 10", 130, 230); label(x, "30", 130, 280, { size: 34, font: DISP(34) });
    label(x, "+", 250, 160, { size: 40 });
    track(x, 290, 110, 22, 0, 0); pawn(x, 290 + 7 * 26 + 11, 190, "#2C86B3");
    label(x, "счётчик", 430, 230); label(x, "7", 430, 280, { size: 34, font: DISP(34) });
    label(x, "+", 580, 160, { size: 40 });
    award(x, 640, 150, 34, "red"); award(x, 715, 150, 34, null);
    label(x, "2 × 5", 678, 230); label(x, "10", 678, 280, { size: 34, font: DISP(34) });
    tag(x, "= 47 монет", 384, 380, { bg: "#2E9E44", size: 30 });
  }),
};

for (const [name, make] of Object.entries(plates)) if (!only.length || only.includes(name)) save(name, make(), 80);
