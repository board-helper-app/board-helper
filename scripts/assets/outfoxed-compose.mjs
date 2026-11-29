// Our own schemes for «Коварный Лис» (Outfoxed) in the colours of the game: a forest board with the fox path, the fox in a
// top hat, suspect cards (white backs «ПОДОЗРЕВАЕМЫЙ», coloured faces with a fox and its things), the orange clue decoder,
// clue tokens and the dice with paws and eyes. Nothing is copied from the book: the shapes are drawn here.
// Run: node scripts/assets/outfoxed-compose.mjs [name…] → app/games/outfoxed-art/<name>.webp (768 × 480).
import path from "node:path";
import { createCanvas, root, UI, UIB, INK, text, tag, arrow, saver } from "./compose-kit.mjs";

const W = 768, H = 480;
const PAPER = "#F6F1E3", MUTED = "#5E6B55";
const ORANGE = "#F07A2A", ORANGE_D = "#B9541A", GRASS = "#8CC152", GRASS_D = "#5E9A2E", PATH = "#C9C4B8", PATH_D = "#8F8A7E";
const GREEN = "#43A047", RED = "#D8342C", TEAL = "#2B9BA8", HAT = "#2B2B2E";
const CARD_COL = { orange: "#F5A623", blue: "#2FA7C9", green: "#7DBE3C", red: "#D8442F" };
const save = saver(path.join(root, "app", "games", "outfoxed-art"));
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
const line = (x, color, w = 3) => { x.strokeStyle = color; x.lineWidth = w; x.lineCap = "round"; x.lineJoin = "round"; };

// a thing a fox may carry or wear — the pictures of the clue tokens; s — its size
function item(x, name, X, Y, s) {
  x.save();
  if (name === "зонтик") {
    x.fillStyle = "#6A4FB3"; x.beginPath(); x.moveTo(X - s * 0.45, Y - s * 0.05); x.quadraticCurveTo(X, Y - s * 0.65, X + s * 0.45, Y - s * 0.05); x.closePath(); x.fill();
    line(x, "#3A2A22", s * 0.06); x.beginPath(); x.moveTo(X, Y - s * 0.3); x.lineTo(X, Y + s * 0.38); x.arc(X - s * 0.09, Y + s * 0.38, s * 0.09, 0, Math.PI); x.stroke();
  } else if (name === "очки") {
    line(x, "#3A2A22", s * 0.07); disc(x, X - s * 0.22, Y, s * 0.17, "#DDF1F7", "#3A2A22", s * 0.07); disc(x, X + s * 0.22, Y, s * 0.17, "#DDF1F7", "#3A2A22", s * 0.07);
    x.beginPath(); x.moveTo(X - s * 0.06, Y - s * 0.02); x.quadraticCurveTo(X, Y - s * 0.1, X + s * 0.06, Y - s * 0.02); x.stroke();
  } else if (name === "цветок") {
    line(x, GRASS_D, s * 0.06); x.beginPath(); x.moveTo(X, Y); x.lineTo(X, Y + s * 0.45); x.stroke();
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; disc(x, X + Math.cos(a) * s * 0.17, Y - s * 0.12 + Math.sin(a) * s * 0.17, s * 0.12, "#F7C21C"); }
    disc(x, X, Y - s * 0.12, s * 0.1, "#E08A12");
  } else if (name === "портфель") {
    rr(x, X - s * 0.4, Y - s * 0.2, s * 0.8, s * 0.5, s * 0.06, "#B07A3C", "#6E4A1E", s * 0.05);
    line(x, "#6E4A1E", s * 0.06); x.beginPath(); x.roundRect(X - s * 0.13, Y - s * 0.34, s * 0.26, s * 0.16, s * 0.05); x.stroke();
    rr(x, X - s * 0.06, Y - s * 0.04, s * 0.12, s * 0.1, 2, "#F2C230");
  } else if (name === "трость") {
    line(x, "#3A2A22", s * 0.09); x.beginPath(); x.moveTo(X + s * 0.05, Y + s * 0.45); x.lineTo(X + s * 0.05, Y - s * 0.2); x.arc(X - s * 0.1, Y - s * 0.2, s * 0.15, 0, Math.PI, true); x.stroke();
  } else if (name === "шарф") {
    line(x, "#2E7DD1", s * 0.16); x.beginPath(); x.moveTo(X - s * 0.32, Y - s * 0.22); x.quadraticCurveTo(X, Y - s * 0.02, X + s * 0.32, Y - s * 0.22); x.stroke();
    x.beginPath(); x.moveTo(X + s * 0.16, Y - s * 0.12); x.lineTo(X + s * 0.22, Y + s * 0.38); x.stroke();
  }
  x.restore();
}

// the fox standing in its top hat, with the things it carries (o.with); s — the height of the figure
function fox(x, X, Y, s, o = {}) {
  const k = s / 100, w = o.with || [];
  x.save(); x.translate(X, Y); x.scale(k, k);
  // tail
  x.fillStyle = ORANGE; x.beginPath(); x.moveTo(14, 70); x.quadraticCurveTo(46, 64, 40, 30); x.quadraticCurveTo(30, 52, 10, 58); x.closePath(); x.fill();
  x.fillStyle = "#fff"; x.beginPath(); x.moveTo(40, 30); x.quadraticCurveTo(44, 40, 38, 46); x.quadraticCurveTo(36, 38, 40, 30); x.fill();
  // legs and body (a dark coat)
  rr(x, -10, 78, 7, 22, 3, ORANGE_D); rr(x, 3, 78, 7, 22, 3, ORANGE_D);
  rr(x, -17, 34, 34, 48, 10, o.coat || "#3F4A3C");
  x.fillStyle = "#fff"; x.beginPath(); x.moveTo(-6, 34); x.lineTo(6, 34); x.lineTo(0, 56); x.closePath(); x.fill();
  // head: a long orange muzzle with a white chin
  x.fillStyle = ORANGE; x.beginPath(); x.moveTo(-15, 14); x.lineTo(15, 14); x.lineTo(30, 30); x.lineTo(0, 38); x.lineTo(-15, 28); x.closePath(); x.fill();
  x.fillStyle = "#fff"; x.beginPath(); x.moveTo(0, 38); x.lineTo(30, 30); x.lineTo(8, 30); x.closePath(); x.fill();
  disc(x, 30, 30, 3, HAT);
  disc(x, 4, 22, 2.6, HAT);
  // ears and the top hat
  x.fillStyle = ORANGE; x.beginPath(); x.moveTo(-14, 16); x.lineTo(-12, 2); x.lineTo(-4, 14); x.fill();
  if (!o.noHat) { rr(x, -16, 10, 32, 5, 2, HAT); rr(x, -10, -12, 20, 24, 3, HAT); rr(x, -10, 4, 20, 4, 0, "#8B2A22"); }
  x.restore();
  // the things, in the units of the figure
  if (w.includes("очки")) item(x, "очки", X + 6 * k, Y + 22 * k, 22 * k);
  if (w.includes("шарф")) item(x, "шарф", X, Y + 40 * k, 30 * k);
  if (w.includes("цветок")) item(x, "цветок", X - 9 * k, Y + 46 * k, 18 * k);
  if (w.includes("зонтик")) item(x, "зонтик", X - 26 * k, Y + 62 * k, 36 * k);
  if (w.includes("трость")) item(x, "трость", X + 24 * k, Y + 74 * k, 40 * k);
  if (w.includes("портфель")) item(x, "портфель", X - 26 * k, Y + 80 * k, 26 * k);
}

// a suspect card: the back is white with «ПОДОЗРЕВАЕМЫЙ» and a top hat; the face — a fox on its colour (no names: the book gives none)
function suspect(x, X, Y, w, h, o = {}) {
  if (!o.open) {
    rr(x, X, Y, w, h, w * 0.08, "#fff", "#B9B2A2", 2);
    rr(x, X + w * 0.1, Y + h * 0.12, w * 0.8, h * 0.2, 3, RED);
    if (w >= 50) { x.font = UIB(Math.max(7, w * 0.075)); x.fillStyle = "#fff"; x.textAlign = "center"; x.fillText("ПОДОЗРЕВАЕМЫЙ", X + w / 2, Y + h * 0.25); }
    rr(x, X + w * 0.3, Y + h * 0.5, w * 0.4, h * 0.05, 2, HAT); rr(x, X + w * 0.38, Y + h * 0.36, w * 0.24, h * 0.16, 2, HAT);
    return;
  }
  rr(x, X, Y, w, h, w * 0.08, CARD_COL[o.color || "orange"], o.out ? "#7A1E16" : "#fff", o.out ? 4 : 3);
  fox(x, X + w / 2, Y + h * 0.1, h * 0.66, { with: o.with || [] });
  if (o.out) { line(x, "#7A1E16", 6); x.beginPath(); x.moveTo(X + 6, Y + 6); x.lineTo(X + w - 6, Y + h - 6); x.moveTo(X + w - 6, Y + 6); x.lineTo(X + 6, Y + h - 6); x.stroke(); }
}
// a fox card of the decoder: red, «Коварный Лис» on its back
function foxCard(x, X, Y, w, h) {
  rr(x, X, Y, w, h, 6, RED, "#7A1E16", 2);
  x.save(); x.translate(X + w / 2, Y + h / 2); x.rotate(-0.15); x.font = UIB(Math.max(10, w * 0.14)); x.fillStyle = "#FBE7B5"; x.textAlign = "center"; x.fillText("Коварный Лис", 0, 4); x.restore();
}

// the clue decoder: an orange case with a round window and a slide on the right; o.show — what the window shows
// ("green" / "red" through a token, "token" — a token in the window, the slide closed), o.card — the red card on top
function decoder(x, X, Y, s, o = {}) {
  const w = s, h = s * 0.74;
  if (o.card) foxCard(x, X + w * 0.14, Y - h * 0.42, w * 0.6, h * 0.62);
  if (o.open) rr(x, X + w * 0.9, Y + h * 0.18, w * 0.36, h * 0.6, 6, ORANGE, ORANGE_D, 2);
  rr(x, X, Y, w, h, s * 0.08, ORANGE, ORANGE_D, 3);
  rr(x, X + w * 0.95, Y + h * 0.24, w * 0.08, h * 0.5, 3, ORANGE_D);
  const cx = X + w * 0.47, cy = Y + h * 0.52, r = s * 0.24;
  if (o.down) { line(x, ORANGE_D, 3); for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(X + w * 0.15, Y + h * (0.3 + i * 0.13)); x.lineTo(X + w * 0.78, Y + h * (0.3 + i * 0.13)); x.stroke(); } return; }
  disc(x, cx, cy, r, "#FFF8EC", ORANGE_D, 3);
  if (o.item) {
    item(x, o.item, cx, cy, r * 1.3);
    if (o.show) { disc(x, cx + r * 0.62, cy + r * 0.62, r * 0.22, o.show === "green" ? GREEN : RED, "#fff", 3); }
  }
}
// a clue token: face down a white disc with paws; face up — the thing on it
function token(x, X, Y, r, thing) {
  disc(x, X, Y, r, "#fff", "#9AA59A", 2);
  if (thing) { item(x, thing, X, Y + r * 0.06, r * 1.25); return; }
  for (const [dx, dy, c] of [[-0.4, -0.3, "#3E8ED0"], [0.35, -0.35, GRASS_D], [0, 0.1, "#3E8ED0"], [-0.35, 0.45, GRASS_D], [0.4, 0.4, "#3E8ED0"]]) paw(x, X + dx * r, Y + dy * r, r * 0.32, c);
}
function paw(x, X, Y, s, c) {
  disc(x, X, Y + s * 0.15, s * 0.38, c);
  for (const [dx, dy] of [[-0.42, -0.3], [-0.14, -0.52], [0.16, -0.52], [0.43, -0.3]]) disc(x, X + dx * s, Y + dy * s, s * 0.15, c);
}
function eye(x, X, Y, s) {
  line(x, TEAL, s * 0.09); x.beginPath(); x.ellipse(X, Y, s * 0.4, s * 0.27, 0, 0, Math.PI * 2); x.stroke();
  disc(x, X + s * 0.06, Y, s * 0.13, TEAL);
}
// a die: «paw» (one paw), «paw2» (two paws), «eye»; o.kept — set aside (a green ring)
function die(x, X, Y, s, face, o = {}) {
  rr(x, X, Y, s, s, s * 0.18, "#fff", o.kept ? GREEN : "#9AA59A", o.kept ? 4 : 2);
  if (face === "eye") eye(x, X + s / 2, Y + s / 2, s * 0.9);
  else if (face === "paw2") { paw(x, X + s * 0.32, Y + s * 0.38, s * 0.34, GREEN); paw(x, X + s * 0.68, Y + s * 0.68, s * 0.34, GREEN); }
  else paw(x, X + s / 2, Y + s / 2, s * 0.5, GREEN);
}
// a player's pawn — a detective's cap
function pawn(x, X, Y, s, c) {
  x.fillStyle = c; x.beginPath(); x.arc(X, Y, s * 0.5, Math.PI, 0); x.closePath(); x.fill();
  x.beginPath(); x.ellipse(X + s * 0.3, Y, s * 0.4, s * 0.12, 0, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 2; x.beginPath(); x.arc(X, Y, s * 0.5, Math.PI, 0); x.stroke();
}
const PAWNS = ["#E5413A", "#2F9BD6", "#5DB431", "#F2B71C"];

// the board: a grid of grass with the grey fox path on the top and the right; the den at its end
const PATH_CELLS = (() => { const p = []; for (let c = 0; c < 9; c++) p.push([0, c]); for (let r = 1; r < 9; r++) p.push([r, 8]); return p; })();
function board(x, X, Y, S, o = {}) {
  const n = 9, c = S / n;
  rr(x, X - 4, Y - 4, S + 8, S + 8, 8, GRASS_D);
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) { x.fillStyle = (r + k) % 2 ? GRASS : "#97C95E"; x.fillRect(X + k * c, Y + r * c, c, c); }
  // a stream and a few trees for the forest
  line(x, "#5BB6E6", c * 0.35); x.beginPath(); x.moveTo(X + c * 0.5, Y + S); x.quadraticCurveTo(X + c * 3, Y + c * 5, X + c * 1.2, Y + c * 2.5); x.stroke();
  for (const [r, k] of [[2, 5], [6, 2], [7, 6], [4, 6]]) { disc(x, X + (k + 0.5) * c, Y + (r + 0.45) * c, c * 0.34, "#3F8E3A"); }
  for (const [r, k] of PATH_CELLS) { x.fillStyle = PATH; x.fillRect(X + k * c + 1, Y + r * c + 1, c - 2, c - 2); }
  // the den at the end of the path
  disc(x, X + 8.5 * c, Y + 8.5 * c, c * 0.42, "#4A3424", "#2A1D14", 2);
  // the clue spots: paws on the grass
  const spots = o.spots || [[2, 2], [2, 6], [4, 1], [5, 5], [6, 3], [6, 6], [3, 7], [7, 1], [1, 4], [5, 7], [7, 4], [3, 3]];
  if (o.tokens !== false) spots.forEach(([r, k]) => token(x, X + (k + 0.5) * c, Y + (r + 0.5) * c, c * 0.4, null));
  if (o.fox !== false) fox(x, X + (o.foxAt ? o.foxAt[1] + 0.5 : 0.5) * c, Y + (o.foxAt ? o.foxAt[0] : 0) * c - c * 0.25, c * 1.1);
  if (o.pawns) o.pawns.forEach((p, i) => pawn(x, X + (4.3 + (i % 2) * 0.45) * c, Y + (4.55 + Math.floor(i / 2) * 0.35) * c, c * 0.42, p));
  return c;
}

const plates = {
  // the goal: the fox runs with the pie to its den; find it first
  goal: () => sheet(x => {
    const c = board(x, 40, 70, 330, { pawns: PAWNS, foxAt: [0, 3] });
    // the pie
    x.fillStyle = "#E3A24A"; x.beginPath(); x.ellipse(40 + 3.15 * c, 70 + 0.55 * c, c * 0.34, c * 0.16, 0, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#9A5F1C"; x.lineWidth = 2; x.stroke();
    tag(x, "пирог", 40 + 2.2 * c, 70 + 1.6 * c, { bg: "#9A5F1C", size: 15 });
    tag(x, "нора", 40 + 8.5 * c, 70 + 9.6 * c, { bg: "#4A3424", size: 18 });
    arrow(x, 40 + 5 * c, 70 + 0.5 * c, 40 + 7.6 * c, 70 + 0.5 * c, ORANGE_D);
    label(x, "Лис уносит пирог в нору", 580, 90, { size: 22, maxW: 330 });
    const names = [["Вера", "blue", ["очки"]], ["Тед", "orange", ["зонтик"]], ["Клер", "green", ["цветок"]], ["Нил", "red", ["портфель"]]];
    names.forEach(([n, col, w], i) => suspect(x, 420 + i * 82, 140, 72, 104, { open: true, name: n, color: col, with: w }));
    label(x, "Кто из них Коварный Лис?", 580, 300, { size: 22 });
    label(x, "Узнайте вместе, пока он", 580, 360, { size: 20, color: MUTED, font: UI(20) });
    label(x, "не добрался до норы", 580, 388, { size: 20, color: MUTED, font: UI(20) });
  }),
  // setup 1: the board, the fox at the start, the pawns in the centre, the tokens on the paws
  board: () => sheet(x => {
    const c = board(x, 40, 70, 340, { pawns: PAWNS, tokens: false });
    tag(x, "старт Лиса", 40 + 1.6 * c, 50, { bg: ORANGE_D, size: 18 });
    tag(x, "нора", 40 + 8.5 * c, 70 + 9.6 * c, { bg: "#4A3424", size: 18 });
    label(x, "Фигурка Лиса — на клетку старта", 580, 110, { size: 20, maxW: 330 });
    label(x, "Фишки игроков —", 580, 190, { size: 20 }); label(x, "в центральную клетку", 580, 216, { size: 20 });
    tag(x, "центр", 40 + 4.5 * c, 70 + 5.6 * c, { bg: INK, size: 16 });
    label(x, "Серая лисья тропа", 580, 300, { size: 20 }); label(x, "ведёт от старта к норе", 580, 326, { size: 20 });
  }),
  // setup 4: the clue tokens face down on the paws, the dice at hand
  tokens: () => sheet(x => {
    const c = board(x, 40, 70, 340, { pawns: PAWNS });
    label(x, "12 жетонов-подсказок", 580, 110, { size: 22 }); label(x, "перемешать и разложить", 580, 146, { size: 19, color: MUTED, font: UI(19) }); label(x, "рубашкой вверх", 580, 172, { size: 19, color: MUTED, font: UI(19) });
    token(x, 520, 240, 30, null); arrow(x, 560, 240, 610, 240, INK); paw(x, 650, 240, 44, "#6FAF3A");
    label(x, "по одному на символ следа", 580, 310, { size: 19 });
    for (let i = 0; i < 3; i++) die(x, 490 + i * 62, 360, 50, ["paw", "eye", "paw2"][i]);
    label(x, "3 кубика — рядом", 580, 450, { size: 19, color: MUTED, font: UI(19) });
  }),
  // setup 2: the suspects round the board, 4 a side, two of them open
  suspects: () => sheet(x => {
    const S = 220, X = 150, Y = 120;
    board(x, X, Y, S, { tokens: false, fox: false });
    const cw = 40, ch = 56, gap = (S - 4 * cw) / 5;
    const at = [];
    for (let i = 0; i < 4; i++) { at.push([X + gap + i * (cw + gap), Y - ch - 14]); at.push([X + gap + i * (cw + gap), Y + S + 14]); }
    for (let i = 0; i < 4; i++) { at.push([X - cw - 14, Y + gap * 0.6 + i * (ch + 2)]); at.push([X + S + 14, Y + gap * 0.6 + i * (ch + 2)]); }
    at.forEach(([a, b], i) => suspect(x, a, b, cw, ch, i === 0 ? { open: true, color: "blue", with: ["очки"] } : i === 5 ? { open: true, color: "orange", with: ["зонтик"] } : {}));
    label(x, "16 карт подозреваемых", 590, 130, { size: 22 });
    label(x, "рубашкой вверх,", 590, 170, { size: 20, color: MUTED, font: UI(20) });
    label(x, "по 4 с каждой стороны", 590, 198, { size: 20, color: MUTED, font: UI(20) });
    tag(x, "Откройте любые 2", 590, 270, { bg: GREEN, size: 22 });
    suspect(x, 530, 320, 56, 80, { open: true, color: "blue", with: ["очки"], name: "Вера" }); suspect(x, 600, 320, 56, 80, { open: true, color: "orange", with: ["зонтик"], name: "Тед" });
  }),
  // setup 3: a fox card into the decoder, unseen; the others to the box
  decoder: () => sheet(x => {
    label(x, "1. Задвижка закрыта,", 190, 70, { size: 20 }); label(x, "окошко — вниз", 190, 96, { size: 20 });
    decoder(x, 90, 150, 200, { down: true });
    arrow(x, 330, 230, 420, 230, ORANGE_D);
    label(x, "2. Карта лиса — в щель,", 590, 70, { size: 20 }); label(x, "никто не смотрит!", 590, 96, { size: 20, color: RED });
    decoder(x, 480, 190, 200, { down: true, card: true });
    arrow(x, 660, 120, 640, 168, "#7A1E16");
    label(x, "3. Переверните окошком вверх и положите рядом с полем.", 384, 400, { size: 20, maxW: 700 });
    label(x, "Остальные карты лис — в коробку, не глядя.", 384, 440, { size: 18, color: MUTED, font: UI(18), maxW: 700 });
  }),
  // step 1: say what you go for, then up to 3 throws, setting aside the dice that fit
  dice: () => sheet(x => {
    label(x, "Перед броском скажите, что нужно:", 384, 50, { size: 22 });
    rr(x, 40, 66, 330, 128, 14, "#E8F4DD", GREEN, 2); for (let i = 0; i < 3; i++) die(x, 110 + i * 66, 76, 54, i === 1 ? "paw2" : "paw");
    label(x, "За подсказками — 3 следа", 205, 176, { size: 19, color: GREEN });
    rr(x, 398, 66, 330, 128, 14, "#E1F2F4", TEAL, 2); for (let i = 0; i < 3; i++) die(x, 468 + i * 66, 76, 54, "eye");
    label(x, "К подозреваемым — 3 глаза", 563, 176, { size: 19, color: TEAL });
    label(x, "До 3 бросков, подходящие кубики — в сторону:", 384, 230, { size: 20, maxW: 720 });
    const rows = [["1-й", ["paw", "eye", "eye"], [0]], ["2-й", ["paw", "paw2", "eye"], [0, 1]], ["3-й", ["paw", "paw2", "paw"], [0, 1, 2]]];
    rows.forEach(([n, faces, kept], i) => {
      const X0 = 60 + i * 240; label(x, n + " бросок", X0 + 90, 280, { size: 18, color: MUTED, font: UI(18) });
      faces.forEach((f, k) => die(x, X0 + k * 62, 300, 54, f, { kept: kept.includes(k) && (i === 0 ? k === 0 : true) }));
    });
    tag(x, "3 следа — получилось!", 384, 420, { bg: GREEN, size: 22 });
  }),
  // a failed throw: the fox goes 3 steps along its path
  fail: () => sheet(x => {
    for (let i = 0; i < 3; i++) die(x, 60 + i * 66, 90, 56, ["paw", "eye", "paw2"][i]);
    label(x, "Нет трёх нужных символов", 160, 190, { size: 20, maxW: 260 });
    // the path in a row of cells
    const X0 = 300, Y0 = 200, c = 56;
    for (let i = 0; i < 7; i++) rr(x, X0 + i * c, Y0, c - 4, c - 4, 6, PATH, PATH_D, 2);
    disc(x, X0 + 7 * c + 24, Y0 + 28, 26, "#4A3424", "#2A1D14", 2);
    fox(x, X0 + c * 0.5 - 2, Y0 - 66, 110);
    fox(x, X0 + c * 3.5 - 2, Y0 - 66, 110);
    x.globalAlpha = 1;
    for (let i = 1; i <= 3; i++) badge(x, i, X0 + c * i + c / 2 - 2, Y0 + c + 22);
    arrow(x, X0 + 40, Y0 - 80, X0 + c * 3, Y0 - 80, ORANGE_D);
    tag(x, "Лис — на 3 клетки к норе", 384, 400, { bg: ORANGE_D, size: 22 });
    label(x, "В варианте посложнее — на 4 или 5 клеток", 384, 450, { size: 18, color: MUTED, font: UI(18) });
  }),
  // paws: move as many squares as the paws on the dice, never diagonally
  move: () => sheet(x => {
    die(x, 40, 80, 60, "paw"); die(x, 110, 80, 60, "paw2"); die(x, 180, 80, 60, "paw");
    label(x, "1 + 2 + 1 = 4 клетки", 145, 180, { size: 22 });
    label(x, "Прямо или вбок,", 145, 240, { size: 20, color: MUTED, font: UI(20) });
    label(x, "не по диагонали", 145, 268, { size: 20, color: MUTED, font: UI(20) });
    const X0 = 330, Y0 = 40, n = 6, c = 62;
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) { x.fillStyle = (r + k) % 2 ? GRASS : "#97C95E"; x.fillRect(X0 + k * c, Y0 + r * c, c, c); }
    // the way: right 1, up 3
    const way = [[4, 1], [4, 2], [3, 2], [2, 2], [1, 2]];
    line(x, "#fff", 6); x.setLineDash([10, 8]); x.beginPath(); way.forEach(([r, k], i) => { const px = X0 + (k + 0.5) * c, py = Y0 + (r + 0.5) * c; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); x.setLineDash([]);
    way.slice(1, -1).forEach(([r, k], i) => badge(x, i + 1, X0 + (k + 0.5) * c, Y0 + (r + 0.5) * c, 15));
    { const [r, k] = way[way.length - 1]; badge(x, way.length - 1, X0 + (k + 0.9) * c, Y0 + (r + 0.15) * c, 15); }
    token(x, X0 + 2.5 * c, Y0 + 1.5 * c, c * 0.38, null);
    pawn(x, X0 + 1.5 * c, Y0 + 4.62 * c, c * 0.5, PAWNS[1]);
    // a diagonal is crossed out
    line(x, RED, 5); x.beginPath(); x.moveTo(X0 + 1.5 * c, Y0 + 4.5 * c); x.lineTo(X0 + 0.55 * c, Y0 + 3.55 * c); x.stroke();
    cross(x, X0 + 0.5 * c, Y0 + 3.5 * c, 22);
    label(x, "Встали на жетон —", 145, 360, { size: 20 }); label(x, "проверьте его", 145, 388, { size: 20 });
  }),
  // a clue in the decoder: green — the fox has not got it, red — it has
  clue: () => sheet(x => {
    label(x, "Жетон — в окошко, задвижку — открыть", 384, 50, { size: 22, maxW: 720 });
    decoder(x, 70, 110, 240, { item: "зонтик", show: "green", open: true });
    decoder(x, 430, 110, 240, { item: "очки", show: "red", open: true });
    tag(x, "Зелёный", 190, 340, { bg: GREEN, size: 22 }); label(x, "у Лиса зонтика нет", 190, 390, { size: 20 });
    tag(x, "Красный", 550, 340, { bg: RED, size: 22 }); label(x, "Лис носит очки", 550, 390, { size: 20 });
    label(x, "Задвижку закройте, жетон верните на место лицом вверх", 384, 450, { size: 18, color: MUTED, font: UI(18), maxW: 720 });
  }),
  // eyes: open any two suspects
  eyes: () => sheet(x => {
    for (let i = 0; i < 3; i++) die(x, 50 + i * 66, 80, 56, "eye", { kept: true });
    label(x, "3 глаза", 148, 180, { size: 22, color: TEAL });
    label(x, "Откройте любые", 148, 230, { size: 20 }); label(x, "2 закрытые карты", 148, 258, { size: 20 });
    const X0 = 320;
    suspect(x, X0, 80, 90, 130, {}); suspect(x, X0 + 104, 80, 90, 130, {});
    arrow(x, X0 + 92, 230, X0 + 92, 262, INK);
    suspect(x, X0, 270, 90, 130, { open: true, color: "green", name: "Клер", with: ["цветок"] });
    suspect(x, X0 + 104, 270, 90, 130, { open: true, color: "red", name: "Нил", with: ["портфель", "очки"] });
    suspect(x, X0 + 230, 80, 90, 130, {}); suspect(x, X0 + 334, 80, 90, 130, {});
    label(x, "остальные — закрыты", X0 + 322, 250, { size: 18, color: MUTED, font: UI(18) });
  }),
  // step 3: think — green things clear the open suspects who wear them, red things clear those who do not
  think: () => sheet(x => {
    token(x, 70, 90, 34, "зонтик"); disc(x, 98, 116, 10, GREEN, "#fff", 2);
    label(x, "Зелёный: у Лиса зонтика нет —", 330, 85, { size: 20, maxW: 420 }); label(x, "кто с зонтиком, тот невиновен", 330, 112, { size: 18, color: MUTED, font: UI(18), maxW: 420 });
    const A = [["Тед", "orange", ["зонтик"], true], ["Ева", "blue", ["очки", "зонтик"], true], ["Вера", "blue", ["очки"], false]];
    A.forEach(([n, col, w, out], i) => suspect(x, 560 + i * 68, 40, 62, 92, { open: true, name: n, color: col, with: w, out }));
    token(x, 70, 300, 34, "очки"); disc(x, 98, 326, 10, RED, "#fff", 2);
    label(x, "Красный: Лис носит очки —", 330, 295, { size: 20, maxW: 420 }); label(x, "кто без очков, тот невиновен", 330, 322, { size: 18, color: MUTED, font: UI(18), maxW: 420 });
    const B = [["Клер", "green", ["цветок"], true], ["Нил", "red", ["портфель", "очки"], false], ["Вера", "blue", ["очки"], false]];
    B.forEach(([n, col, w, out], i) => suspect(x, 560 + i * 68, 250, 62, 92, { open: true, name: n, color: col, with: w, out }));
    tag(x, "Зачёркнутые невиновны — их карты в коробку", 384, 440, { bg: "#7A1E16", size: 20 });
  }),
  // the end: three ways
  end: () => sheet(x => {
    const box = (X, title, sub, col) => { rr(x, X, 40, 220, 360, 16, "#fff", col, 3); label(x, title, X + 110, 285, { size: 20, maxW: 200, lh: 24 }); label(x, sub, X + 110, 352, { size: 17, color: col, maxW: 200, font: UIB(17) }); };
    box(24, "Назвали Лиса вслух", "Проверьте карту в Дешифровщике", GREEN);
    decoder(x, 64, 130, 140, { card: true });
    label(x, "?", 130, 222, { size: 44, color: ORANGE_D });
    box(274, "Осталась одна карта", "Сверьте её с картой в Дешифровщике", GREEN);
    suspect(x, 339, 80, 92, 134, { open: true, name: "Нил", color: "red", with: ["портфель", "очки"] });
    box(524, "Лис дошёл до норы", "Лис сбежал — поражение", RED);
    disc(x, 660, 190, 46, "#4A3424", "#2A1D14", 3); fox(x, 600, 110, 110);
    label(x, "Угадали — победа всей команды, ошиблись — поражение", 384, 445, { size: 20, maxW: 740 });
  }),
};
function cross(x, X, Y, s, c = RED) { line(x, c, s * 0.22); x.beginPath(); x.moveTo(X - s / 2, Y - s / 2); x.lineTo(X + s / 2, Y + s / 2); x.moveTo(X + s / 2, Y - s / 2); x.lineTo(X - s / 2, Y + s / 2); x.stroke(); }
function badge(x, n, X, Y, r = 18) {
  disc(x, X, Y, r, "#F2C230", INK, 2); x.fillStyle = INK; x.font = UIB(r * 1.1); x.textAlign = "center"; x.fillText(String(n), X, Y + r * 0.4);
}

for (const [name, make] of Object.entries(plates)) if (!only.length || only.includes(name)) save(name, make(), 80);
