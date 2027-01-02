// Checks the game engine and the Flip 7 data without a browser.  Run: npm test
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");

const store = {};
const ctx = {
  console, setTimeout, clearTimeout, Date, Math, JSON, Set, Map, Array, Object, String, Number, Promise,
  localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } },
  addEventListener() {}, document: { addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] },
};
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["js/util.js", "js/store.js", "js/games.js", "js/chances.js", "js/charts.js", "js/art.js", "games/flip7.js", "games/flip7v.js", "games/faraway.js", "games/thegang.js", "games/crokinole.js", "games/coconuts.js", "games/goldfever.js", "games/zoo.js", "games/toybattle.js", "games/dobble.js", "games/ribbit.js", "games/jackal.js", "games/bigwalk.js", "games/cheese.js", "games/dragons.js", "games/quoridor.js", "games/hotstreak.js", "games/taco.js", "games/fastrack.js", "games/iki.js", "games/splendorduel.js", "games/catinbox.js", "games/toyshop.js", "games/outfoxed.js", "games/thunderroad.js", "games/cerberus.js", "games/doodledash.js", "games/korova.js", "games/sixes.js", "games/sagrada.js", "games/zoollywood.js", "games/ttreurope.js", "games/slywolf.js", "games/carcassonne.js", "games/coffeerush.js", "games/marrakech.js", "games/azul.js", "games/readysetbet.js", "games/tiwanaku.js", "games/fourtails.js", "games/industryduel.js", "games/kingof12.js", "games/dixit.js"])
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", f), "utf8"), ctx, { filename: f });
const BH = ctx.BH, g = BH.game("flip7");
let passed = 0;
const t = (name, fn) => { try { fn(); passed++; } catch (e) { console.error("FAIL " + name + "\n  " + e.message); process.exitCode = 1; } };
const sel = (num, mult, mod, bust) => ({ picks: { num: num || [], mult: mult || [], mod: mod || [] }, flags: bust ? { bust: true } : {} });
const score = s => BH.calcScore(g, s, { players: 4 }).score;

t("annual highlights use local dates and complete history", () => {
  const day = (year, month, date, hour) => new Date(year, month - 1, date, hour).getTime();
  const play = (gameId, when, players, winners, mins = 0) => ({
    gameId, created: when, startedAt: mins ? when : 0, finishedAt: when + mins * 60000,
    players, winners, status: "finished"
  });
  const sessions = [
    play("flip7", day(2025, 12, 31, 23), ["a"], ["a"], 90),
    play("flip7", day(2026, 1, 1, 18), ["a", "b"], ["a", "b"], 40),
    play("dobble", day(2026, 1, 1, 20), ["c"], ["c"], 30),
    play("flip7", day(2026, 2, 1, 18), ["a", "b"], ["a"]),
    { ...play("dobble", day(2026, 2, 2, 18), ["b"], ["b"]), created: 0 },
    { ...play("ribbit", day(2026, 3, 1, 18), ["b"], ["b"]), status: "playing" }
  ];
  const st = BH.yearReview(sessions.reverse(), 2026);
  assert.strictEqual(st.plays, 4);
  assert.strictEqual(st.evenings, 3);
  assert.deepStrictEqual([...st.debuts], ["dobble"]);
  assert.deepStrictEqual([...st.favorites.ids].sort(), ["dobble", "flip7"]);
  assert.deepStrictEqual([...st.champions.ids].sort(), ["a", "b"]);
  assert.deepStrictEqual([...st.streak.ids], ["a"]);
  assert.strictEqual(st.streak.value, 2);
  assert.strictEqual(st.longest.value, 70 * 60000);
  assert.strictEqual(BH.yearReview(sessions, 2024).plays, 0);
});

t("numbers add up", () => assert.strictEqual(score(sel([3, 5, 12])), 20));
t("x2 doubles only the numbers", () => assert.strictEqual(score(sel([3, 5], ["x2"], [10])), 26));
t("modifiers alone score", () => assert.strictEqual(score(sel([], [], [4, 6])), 10));
t("x2 alone with no numbers is 0", () => assert.strictEqual(score(sel([], ["x2"])), 0));
t("flip 7 bonus after x2, not doubled", () => {
  const r = BH.calcScore(g, sel([0, 1, 2, 3, 4, 5, 6], ["x2"], [2]), {});
  assert.strictEqual(r.score, 21 * 2 + 2 + 15); assert.strictEqual(r.flip7, true);
});
t("bust is zero whatever the cards", () => assert.strictEqual(score(sel([12, 11], ["x2"], [10], true)), 0));
t("two flip 7s warn", () => assert.strictEqual(g.calc.roundWarnings([{ flip7: true }, { flip7: true }]).length, 1));
t("deck is 94 cards", () => assert.ok(g.rules.find(r => r.id === "deck").body.includes("79")));

const mk = (n, first) => ({ gameId: "flip7", players: Array.from({ length: n }, (_, i) => "p" + i), exp: [], rounds: [], first: first || "p0", setupDone: {} });
t("dealer passes left each round", () => {
  const s = mk(4, "p2");
  assert.deepStrictEqual([0, 1, 2, 3, 4].map(r => BH.leaderAt(s, r)), ["p2", "p3", "p0", "p1", "p2"]);
});
t("second deck step only for 19+", () => {
  assert.ok(!BH.setupSteps(mk(6)).some(x => x.id === "second-deck"));
  assert.ok(BH.setupSteps(mk(19)).some(x => x.id === "second-deck"));
});
t("setup text sees the player count", () => assert.ok(BH.setupSteps(mk(5)).find(x => x.id === "space").text.includes("5")));
t("not over below 200", () => {
  const s = mk(3); s.rounds.push({ scores: { p0: 150, p1: 199, p2: 10 } });
  assert.strictEqual(BH.checkEnd(s).over, false);
});
t("over at 200, highest wins", () => {
  const s = mk(3); s.rounds.push({ scores: { p0: 150, p1: 120, p2: 10 } }, { scores: { p0: 30, p1: 95, p2: 0 } });
  const e = BH.checkEnd(s); assert.strictEqual(e.over, true); assert.deepStrictEqual(Array.from(e.winners), ["p1"]);
});
t("tie at the top is reported", () => {
  const s = mk(3); s.rounds.push({ scores: { p0: 205, p1: 205, p2: 210 } });
  assert.strictEqual(BH.checkEnd(s).tie, false);
  s.rounds.push({ scores: { p0: 5, p1: 5, p2: 0 } });
  const e = BH.checkEnd(s); assert.strictEqual(e.tie, true); assert.strictEqual(e.winners.length, 3);
});
t("standings share places", () => {
  const s = mk(3); s.rounds.push({ scores: { p0: 10, p1: 30, p2: 10 } });
  assert.deepStrictEqual(BH.standings(s).map(x => x.place), [1, 2, 2]);
});
t("search: x2", () => assert.ok(BH.searchRules(g, "удваивает ли x2 модификаторы")[0].title.includes("×2")));
t("search: freeze on myself", () => assert.ok(BH.searchRules(g, "можно ли freeze на себя").slice(0, 3).some(h => /Freeze/.test(h.title))));
t("search: running out of cards", () => assert.ok(BH.searchRules(g, "закончилась колода").slice(0, 3).some(h => /Колода закончилась|Колода закончилась посреди/.test(h.title))));
t("search: dealer next round", () => assert.ok(BH.searchRules(g, "кто сдаёт следующим").length > 0));
const withOpt = (n, on) => Object.assign(mk(n), { opts: { challenge: on } });
t("the 5-round challenge is an option for 1-2 players", () => {
  assert.strictEqual(BH.gameOptions(g, BH.ctxOf(mk(2))).length, 1);
  assert.strictEqual(BH.gameOptions(g, BH.ctxOf(mk(3))).length, 0);
  assert.ok(BH.setupSteps(withOpt(2, true)).some(x => x.id === "challenge"));
  assert.ok(!BH.setupSteps(withOpt(2, true)).some(x => x.id === "goal"));
  assert.ok(!BH.setupSteps(withOpt(2, false)).some(x => x.id === "challenge"));
  assert.ok(BH.setupSteps(withOpt(2, false)).some(x => x.id === "goal"));
  const s = withOpt(1, true); s.rounds = [1, 2, 3, 4].map(() => ({ scores: { p0: 50 } }));
  assert.ok(g.finishNote(s).text.startsWith("Вызов выполнен") && g.finishNote(s).ok);
  s.rounds.push({ scores: { p0: 1 } });
  assert.ok(g.finishNote(s).text.startsWith("Вызов не выполнен") && !g.finishNote(s).ok);
  assert.strictEqual(g.finishNote(Object.assign(withOpt(1, false), { rounds: s.rounds })), "");
  assert.strictEqual(g.finishNote(mk(3)), "");
});
t("a game recorded afterwards counts its final scores", () => {
  const s = Object.assign(mk(3), { final: { p0: 120, p1: 205, p2: 90 } });
  assert.strictEqual(BH.totals(s).p1, 205);
  assert.strictEqual(BH.standings(s)[0].id, "p1");
});
t("answers and game options survive normalize", () => {
  const n = BH._normalize({ players: [{ id: "a1", name: "Аня" }], answers: [{ id: "abc", game: "flip7", q: "?", answer: "Да.", page: 6 }, { id: "bad id", game: "flip7", answer: "x" }],
    sessions: [{ id: "s1", gameId: "flip7", players: ["a1"], opts: { challenge: 1 }, final: { a1: "150", ghost: 3 } }] });
  assert.strictEqual(n.answers.length, 1);
  assert.strictEqual(n.sessions[0].opts.challenge, true);
  assert.strictEqual(JSON.stringify(n.sessions[0].final), '{"a1":150}');
});
t("search by the rulebook's words", () => {
  assert.ok(BH.searchRules(g, "что такое хит").slice(0, 2).some(h => /Хит/.test(h.title)));
  assert.ok(BH.searchRules(g, "заморозь").slice(0, 3).some(h => /Заморозь/.test(h.title)));
  assert.ok(BH.searchRules(g, "вторая попытка").slice(0, 3).some(h => /Вторая попытка/.test(h.title)));
});
t("every rule from the book has a page, except our own tie note", () => { for (const r of g.rules) if (r.id !== "tie") assert.ok(r.page > 0, r.id); });
// app.js reads endScore.tieSay[decidedBy] and tieSay.shared when a tie row decides: every game with tieRows must have them
t("every game with tie rows says why the tie was broken", () => {
  for (const game of BH.games) {
    const e = game.endScore; if (!e || !e.tieRows) continue;
    assert.ok(e.tieSay && typeof e.tieSay.shared === "function", game.id + ": tieSay.shared");
    for (const r of e.tieRows) assert.ok(typeof e.tieSay[r] === "string", game.id + ": tieSay." + r);
  }
});
// docs/ui.md «Помогать, а не нагружать»: what is read during play is short — a setup step in up to 30 words,
// a line of the round (a phase step, a reminder, «После раунда») in up to 16; the details live in the rules
t("in-game texts of every game are short", () => {
  const words = s => String(s).replace(/\*/g, "").split(/\s+/).filter(Boolean).length;
  const c = { players: 4, opt: () => true, has: () => true, exp: new Set() };
  for (const game of BH.games) {
    for (const st of game.setup || []) { const t = typeof st.text === "function" ? st.text(c) : st.text; assert.ok(words(t) <= 30, `${game.id} setup ${st.id}: ${words(t)} слов`); }
    const R = game.rounds || {}, last = R.count || 8, rem = typeof R.reminder === "function" ? R.reminder(c) : R.reminder;
    const lines = [...(rem || []), ...(game.cards || []).flatMap(k => k.does.split("\n"))];
    for (let r = 1; r <= last; r++) {
      for (const p of BH.stagesOf(game, c, r, last)) lines.push(...(p.steps || [p.text]));
      lines.push(...((typeof R.after === "function" ? R.after(c, r, last) : R.after) || []));
    }
    // a heist of a cooperative game: its steps with every card in play, and what each card says
    if (game.heist) {
      const all = [...Object.keys(game.heist.cards.ch).map(n => ({ kind: "ch", n: +n })), ...Object.keys(game.heist.cards.sp).map(n => ({ kind: "sp", n: +n }))];
      for (const p of game.heist.steps(c, all)) lines.push(...p.steps);
      for (const k of ["ch", "sp"]) for (const d of Object.values(game.heist.cards[k])) lines.push(...d.steps, ...(d.line ? [d.line] : []));
    }
    for (const l of lines) assert.ok(words(l) <= 16, `${game.id}: «${l}» — ${words(l)} слов`);
  }
});
// docs/ui.md «Игровые слова» (the user, 29.11.2026: «чтобы не пришлось лезть в физические правила»): a word marked
// [words|id] in any text of a game opens its term — the term exists, has a name and a text, and every term is used
t("words of the game to tap lead to their terms", () => {
  const cs = [{ players: 4, opt: () => true, has: () => true, exp: new Set() }, { players: 2, opt: () => false, has: () => false, exp: new Set() },
    { players: 2, opt: () => true, has: () => true, exp: new Set() }, null];
  const val = (v, c) => (typeof v === "function" ? v(c) : v);
  // a game for one too (Саграда alone: the Old Master) has words of its own
  const one = { players: 1, opt: () => false, has: () => false, exp: new Set() };
  for (const game of BH.games) {
    const texts = [], terms = game.terms || {}, R = game.rounds || {}, last = R.count || 8;
    for (const c of cs.slice(0, 3).concat(game.players && game.players.min === 1 ? [one] : [])) {
      for (const st of game.setup || []) texts.push(val(st.text, c));
      texts.push(...(val(R.reminder, c) || []));
      for (let r = 1; r <= last; r++) {
        for (const p of BH.stagesOf(game, c, r, last)) {
          texts.push(...(p.steps || [p.text]));
          if (p.brief) texts.push(p.brief);
          if (p.or) for (const o of p.or) texts.push(o.title, o.text);
        }
        const ev = BH.roundEventOf(game, c, r, last);
        if (ev && ev.text) texts.push(ev.text);
        texts.push(...((typeof R.after === "function" ? R.after(c, r, last) : R.after) || []));
      }
      if (game.endScore && game.endScore.steps) texts.push(...val(game.endScore.steps, c));
      for (const t of Object.values(terms)) texts.push(val(t.text, c));
    }
    texts.push(...(game.cards || []).map(k => k.does));
    for (const t of Object.values(terms)) texts.push(val(t.text, null));
    const used = new Set(texts.flatMap(BH.termsIn));
    for (const id of used) assert.ok(BH.termOf(game.id, id), `${game.id}: [${id}] — нет такого слова`);
    for (const [id, t] of Object.entries(terms)) {
      assert.ok(used.has(id), `${game.id}: слово ${id} нигде не отмечено`);
      for (const c of cs) { assert.ok(val(t.name, c) && val(t.text, c), `${game.id}: ${id} без имени или текста`); }
    }
    for (const t of texts) assert.doesNotMatch(BH.plainText(t), /[[\]|]/, `${game.id}: разметка не разобрана — «${t}»`);
  }
  assert.strictEqual(BH.plainText("Возьмите [*«30/60»*|t3060] и {clue|подсказку}."), "Возьмите «30/60» и подсказку.");
  assert.strictEqual(BH.termsIn("[Чайную лодку|teaboat] — кроме [места|shopboat]").join(), "teaboat,shopboat");
  assert.strictEqual(BH.termOf("iki", "toString"), null, "not a word of the game");
});
// docs/ui.md «Ход или раунд — по этапам» (the user, 28.11.2026: «опять портянка текста в раунде»): the turn or the round is
// a strip of stages, one open at a time, at most 4 lines each, with a short name that fits a chip on a phone
t("every turn is split into stages of at most 4 lines", () => {
  for (const game of BH.games) {
    if (game.heist) continue;   // The Gang: the heist has its own steps
    const R = game.rounds || {}, last = R.count || 3, opts = (game.options || []).map(o => o.id), exps = (game.expansions || []).map(e => e.id);
    const combos = [[], opts, ...opts.map(o => [o])];
    for (let n = game.players.min; n <= Math.min(game.players.max, 10); n++) for (const on of combos) for (const ex of [[], exps]) {
      const c = { players: n, opt: id => on.includes(id), has: id => ex.includes(id), exp: new Set(ex), firstName: () => null };
      for (let r = 1; r <= last; r++) {
        const st = BH.stagesOf(game, c, r, last);
        assert.ok(st.length <= 4, `${game.id}: ${st.length} этапов`);
        for (const p of st) {
          assert.ok(p.steps.length <= 4, `${game.id} (${n} игроков, ${on.join(",") || "без вариантов"}, раунд ${r}) «${p.title}»: ${p.steps.length} строк`);
          if (st.length > 1) assert.ok((p.short || p.title).length <= (st.length > 3 ? 9 : 12), `${game.id}: «${p.short || p.title}» не помещается на полоске`);
        }
      }
    }
  }
});
t("normalize keeps a default place", () => assert.strictEqual(BH._normalize({}).places[0].name, "Дома"));
t("'this is me' is one record of its own; the old flag on a player is moved into it", () => {
  const old = BH._normalize({ players: [{ id: "a1", name: "Аня", me: true }, { id: "b2", name: "Боря", me: true }] });
  assert.strictEqual(JSON.stringify(old.profile), '[{"id":"me","player":"a1"}]');
  assert.ok(old.players.every(p => !("me" in p)), "players carry no flag any more");
  const n = BH._normalize({ players: [{ id: "a1", name: "Аня" }], profile: [{ id: "me", player: "a1" }, { id: "x", player: "a1" }] });
  assert.strictEqual(JSON.stringify(n.profile), '[{"id":"me","player":"a1"}]');
  assert.strictEqual(JSON.stringify(BH._normalize(JSON.parse(JSON.stringify(n)))), JSON.stringify(n), "stable");
  assert.strictEqual(JSON.stringify(BH._normalize({}).profile), "[]");
  const gone = BH._normalize({ players: [{ id: "a1", name: "Аня" }], profile: [{ id: "me", player: "zz" }] });
  assert.strictEqual(JSON.stringify(gone.profile), "[]", "'me' never points at a player that is gone");
});
t("a game belongs to the day it was started (a game past midnight stays on its day)", () => {
  const s = { created: new Date(2025, 11, 31, 23, 30).getTime(), finishedAt: new Date(2026, 0, 1, 0, 40).getTime() };
  assert.strictEqual(new Date(BH.sessionDate(s)).getFullYear(), 2025);
});
t("reading answers aloud is on by default and can be turned off", () => {
  assert.strictEqual(BH._normalize({}).settings.speakAnswers, true);
  assert.strictEqual(BH._normalize({ settings: { speakAnswers: false } }).settings.speakAnswers, false);
  assert.strictEqual(BH._normalize({ settings: { speakAnswers: "мусор" } }).settings.speakAnswers, true);
});
t("faq refs point at real sections", () => { for (const f of g.faq) if (f.ref) assert.ok(g.rules.some(r => r.id === f.ref), f.ref); });
t("every faq topic points at real sections", () => { for (const grp of g.faqGroups || []) for (const r of grp.refs) assert.ok(g.rules.some(x => x.id === r), r); });
t("every rule is in exactly one topic", () => {
  const ids = (g.ruleGroups || []).flatMap(grp => grp.ids);
  for (const r of g.rules) assert.strictEqual(ids.filter(x => x === r.id).length, 1, r.id);
  assert.strictEqual(ids.length, g.rules.length);
});
t("faq sources are known and questions are not repeated", () => {
  for (const f of g.faq) if (f.src) assert.ok(BH.FAQ_SRC[f.src], f.src);
  assert.strictEqual(new Set(g.faq.map(f => f.q)).size, g.faq.length);
});
t("players' questions are found: 200 mid-round, tie", () => {
  assert.ok(BH.searchRules(g, "набрал 200 посреди раунда").slice(0, 3).some(h => /посреди раунда/.test(h.title)));
  assert.ok(BH.searchRules(g, "ничья").slice(0, 3).some(h => /Ничья/.test(h.title)));
});

t("player stats: games, wins, streaks, H-index, rivals, place, time", () => {
  const H = 3600000, day = d => Date.UTC(2026, 9, d, 18);
  const mk = (id, d, gameId, players, winners, final, place, minutes) => ({ id, gameId, players, winners, status: "finished", rounds: [], final,
    created: day(d), startedAt: day(d), finishedAt: day(d) + (minutes || 0) * 60000, placeId: place || null });
  const ss = [
    mk("s1", 1, "flip7", ["a", "b"], ["a"], { a: 210, b: 100 }, "home", 30),
    mk("s2", 2, "flip7", ["a", "b"], ["b"], { a: 150, b: 205 }, "home", 30),
    mk("s3", 3, "flip7", ["a", "c"], ["a"], { a: 230, c: 90 }, "dacha", 0),
    mk("s4", 4, "flip7", ["a", "b", "c"], ["a"], { a: 201, b: 1, c: 2 }, "home", 60),
    mk("s5", 5, "other", ["b", "c"], ["b"], { b: 1, c: 0 }),
    Object.assign(mk("s6", 6, "flip7", ["a", "b"], [], {}), { status: "playing" }),
  ];
  const st = BH.playerStats("a", ss);
  assert.strictEqual(st.played, 4); assert.strictEqual(st.wins, 3); assert.strictEqual(st.rate, 0.75);
  assert.strictEqual(st.longestStreak, 2); assert.strictEqual(st.currentStreak, 2);
  assert.strictEqual(st.time, 2 * H);
  assert.strictEqual(st.hIndex, 1, "one game played 4 times: h = 1");
  const f = st.games.find(x => x.gameId === "flip7");
  assert.strictEqual(f.n, 4); assert.strictEqual(f.wins, 3); assert.strictEqual(f.best, 230); assert.strictEqual(f.avg, Math.round((210 + 150 + 230 + 201) / 4));
  assert.strictEqual(st.opponents[0].id, "b"); assert.strictEqual(st.opponents[0].n, 3); assert.strictEqual(st.opponents[0].myWins, 2); assert.strictEqual(st.opponents[0].theirWins, 1);
  assert.strictEqual(st.favPlace.id, "home"); assert.strictEqual(st.favPlace.n, 3);
  assert.strictEqual(st.sessions[0].id, "s4", "newest first");
  assert.strictEqual(BH.playerStats("zz", ss).played, 0);
  assert.strictEqual(BH.playerStats("zz", ss).hIndex, 0);
});
t("game stats: players, records, average win, rounds, time, table size", () => {
  const day = d => Date.UTC(2026, 9, d, 18);
  const rnd = (a, b) => ({ scores: { a, b }, flags: {} });
  const ss = [
    { id: "s1", gameId: "flip7", players: ["a", "b"], winners: ["a"], status: "finished", rounds: [rnd(50, 10), rnd(160, 95)], created: day(1), startedAt: day(1), finishedAt: day(1) + 3600000 },
    { id: "s2", gameId: "flip7", players: ["a", "b"], winners: ["b"], status: "finished", rounds: [rnd(20, 205)], created: day(2), startedAt: day(2), finishedAt: day(2) + 1800000, placeId: "home" },
    { id: "s3", gameId: "flip7", players: ["a", "b", "c"], winners: ["a"], status: "finished", rounds: [], final: { a: 230, b: 10, c: 5 }, created: day(3), startedAt: day(3), finishedAt: day(3), placeId: "home" },
    { id: "s4", gameId: "other", players: ["a", "b"], winners: ["a"], status: "finished", rounds: [], final: { a: 1, b: 0 }, created: day(4) },
    { id: "s5", gameId: "flip7", players: ["a", "b"], winners: [], status: "playing", rounds: [rnd(300, 0)], created: day(5) },
  ];
  const st = BH.gameStats("flip7", ss);
  assert.strictEqual(st.played, 3);
  assert.strictEqual(st.players[0].id, "a"); assert.strictEqual(st.players[0].wins, 2); assert.strictEqual(st.players[0].n, 3);
  assert.strictEqual(st.bestScore.id, "a"); assert.strictEqual(st.bestScore.v, 230);
  assert.strictEqual(st.bestRound.id, "b"); assert.strictEqual(st.bestRound.v, 205);
  assert.strictEqual(st.avgWin, Math.round((210 + 205 + 230) / 3));
  assert.strictEqual(st.avgRounds, 1.5); assert.strictEqual(st.avgTable, 2.3);
  assert.strictEqual(st.time, 5400000); assert.strictEqual(st.avgTime, 2700000);
  assert.strictEqual(st.favPlace.id, "home"); assert.strictEqual(st.sessions[0].id, "s3");
  assert.strictEqual(BH.gameStats("nope", ss).played, 0);
});
t("a game recorded without scores does not count as zero points; a tie counts once", () => {
  const day = d => Date.UTC(2026, 9, d, 18);
  const ss = [
    { id: "s1", gameId: "flip7", players: ["a", "b"], winners: ["a"], status: "finished", rounds: [], final: { a: 230, b: 100 }, created: day(1) },
    { id: "s2", gameId: "flip7", players: ["a", "b"], winners: ["a"], status: "finished", rounds: [], created: day(2) },
    { id: "s3", gameId: "flip7", players: ["a", "b"], winners: ["a", "b"], status: "finished", rounds: [], final: { a: 200, b: 200 }, created: day(3) },
  ];
  const st = BH.gameStats("flip7", ss);
  assert.strictEqual(st.avgWin, 215, "(230 + 200) / 2 — the unscored game and the tie's second winner do not count");
  const a = st.players.find(x => x.id === "a");
  assert.strictEqual(a.n, 3); assert.strictEqual(a.avg, 215); assert.strictEqual(a.best, 230);
  assert.strictEqual(BH.playerStats("a", ss).games[0].avg, 215);
  assert.strictEqual(BH.gameStats("flip7", [ss[1]]).bestScore, null);
});
t("place stats: games by plays, players by wins, time, only that place", () => {
  const day = d => Date.UTC(2026, 9, d, 18);
  const mk = (id, d, gameId, place, players, winners, min) => ({ id, gameId, placeId: place, players, winners, status: "finished", rounds: [], created: day(d), startedAt: day(d), finishedAt: day(d) + (min || 0) * 60000 });
  const ss = [mk("s1", 1, "flip7", "dacha", ["a", "b"], ["a"], 30), mk("s2", 2, "other", "dacha", ["a", "b", "c"], ["b"], 20), mk("s3", 3, "flip7", "dacha", ["a", "c"], ["a"]), mk("s4", 4, "flip7", "home", ["a", "b"], ["b"], 60)];
  const st = BH.placeStats("dacha", ss);
  assert.strictEqual(st.played, 3); assert.strictEqual(st.games[0].gameId, "flip7"); assert.strictEqual(st.games[0].n, 2);
  assert.strictEqual(st.players[0].id, "a"); assert.strictEqual(st.players[0].wins, 2); assert.strictEqual(st.players[0].n, 3);
  assert.strictEqual(st.time, 50 * 60000); assert.strictEqual(st.sessions[0].id, "s3");
  assert.strictEqual(BH.placeStats("nowhere", ss).played, 0);
});
// the user, 30.11.2026: a cooperative game (the table wins or loses together) is not a personal win — it counts in the
// games and the time, not in the wins, the rate, the best and the worst game, the runs, the score against opponents
t("cooperative games are not personal wins: player, place, year", () => {
  const day = d => Date.UTC(2026, 9, d, 18);
  const mk = (id, d, gameId, players, winners) => ({ id, gameId, players, winners, status: "finished", rounds: [], created: day(d), startedAt: day(d), finishedAt: day(d) + 600000, placeId: "home" });
  const ss = [mk("s1", 1, "flip7", ["a", "b"], ["b"]), mk("s2", 2, "thegang", ["a", "b"], ["a", "b"]), mk("s3", 3, "thegang", ["a", "b"], ["a", "b"]),
    mk("s4", 4, "thegang", ["a", "b"], ["a", "b"]), mk("s5", 5, "outfoxed", ["a", "b"], []), mk("s6", 6, "flip7", ["a", "b"], ["a"])];
  const st = BH.playerStats("a", ss);
  assert.strictEqual(st.played, 6, "every game is a game"); assert.strictEqual(st.rated, 2); assert.strictEqual(st.wins, 1); assert.strictEqual(st.rate, 0.5);
  assert.strictEqual(st.team.n, 4); assert.strictEqual(st.team.wins, 3);
  assert.strictEqual(st.longestStreak, 1, "the team's wins do not make a run"); assert.strictEqual(st.currentStreak, 1);
  assert.strictEqual(st.opponents[0].n, 6); assert.strictEqual(st.opponents[0].myWins, 1); assert.strictEqual(st.opponents[0].theirWins, 1);
  const gang = st.games.find(e => e.gameId === "thegang");
  assert.ok(gang.team && gang.wins === 3, "the game's own line keeps the team's result, marked as a team game");
  assert.ok(!st.games.find(e => e.gameId === "flip7").team);
  assert.strictEqual(BH.playerStats("a", ss.slice(1, 4)).rated, 0, "only cooperative games: no rate");
  const pl = BH.placeStats("home", ss).players.find(x => x.id === "a");
  assert.strictEqual(pl.n, 6); assert.strictEqual(pl.wins, 1); assert.strictEqual(pl.rate, 0.5);
  const yr = BH.yearReview(ss, 2026);
  assert.strictEqual(yr.plays, 6); assert.strictEqual(yr.champions.value, 1); assert.strictEqual(yr.streak.value, 1);
});
t("one deck has only one 0 and one 1", () => {
  const w = g.calc.roundWarnings([{}, {}], [sel([0, 1, 5]), sel([0, 2, 5])], { players: 4 });
  assert.strictEqual(w.length, 1); assert.ok(w[0].includes("«0»")); assert.ok(!w[0].includes("«5»"));
});
t("no number warning with two decks", () => assert.strictEqual(g.calc.roundWarnings([{}, {}], [sel([0]), sel([0])], { players: 20 }).length, 0));

const eq = (a, b) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b));
const bad = BH._normalize({
  players: [{ id: "a1", name: "Аня", color: "#D9483B" }, { id: 'x" onmouseover="1', name: "Злой" }, { id: "b2", name: 42 }, { id: "c3", name: "Вера", color: "red;background:url(x)" }],
  places: [{ id: "home", name: "Дома" }, { id: "<p>", name: "x" }],
  sessions: [
    { id: "s1", gameId: "flip7", players: ["a1", "c3", "ghost"], status: "finished", rounds: [null, { scores: { a1: "12", c3: "<b>" } }, "x"], winners: "a1", placeId: "nope" },
    { id: "s2\"", gameId: "flip7", players: ["a1"] },
    { id: "s3", gameId: "flip7", players: [] },
  ],
});
t("normalize drops bad ids and names", () => eq(bad.players.map(p => p.id), ["a1", "c3"]));
t("normalize fixes a bad colour", () => assert.match(bad.players[1].color, /^#[0-9A-Fa-f]{6}$/));
t("normalize drops bad places and sessions", () => { eq(bad.places.map(p => p.id), ["home"]); eq(bad.sessions.map(s => s.id), ["s1"]); });
t("normalize repairs a session", () => {
  const s = bad.sessions[0];
  eq(s.players, ["a1", "c3"]);
  assert.strictEqual(s.rounds.length, 1);
  eq(s.rounds[0].scores, { a1: 12, c3: 0 });
  eq(s.winners, []);
  assert.strictEqual(s.placeId, null);
  assert.strictEqual(BH.totals(s).a1, 12);
});
t("normalize keeps good data intact", () => {
  const good = { players: [{ id: "p1", name: "Аня", color: "#2F74D0" }], places: [{ id: "home", name: "Дома" }], placesTouched: true,
    sessions: [{ id: "s1", gameId: "flip7", players: ["p1"], status: "playing", first: "p1", startedAt: 5, rounds: [{ at: 1, scores: { p1: 7 }, flags: { p1: { bust: false, flip7: false } }, detail: { p1: { sel: { picks: { num: [7], mult: ["x2"] }, flags: {} }, manual: null } } }] }] };
  const n = BH._normalize(JSON.parse(JSON.stringify(good)));
  assert.strictEqual(n.sessions[0].first, "p1");
  eq(n.sessions[0].rounds[0].detail.p1.sel.picks, { num: [7], mult: ["x2"] });
  assert.strictEqual(n.sessions[0].rounds[0].scores.p1, 7);
});

console.log(`${passed} passed${process.exitCode ? ", some FAILED" : ""}`);

/* ---------- Flip 7: With A Vengeance ---------- */
{
  const v = BH.game("flip7v");
  const ctxOf = (n, brutal) => ({ players: n, exp: new Set(), has: () => false, opt: id => id === "brutal" ? !!brutal : false });
  const sel = (picks, flags) => ({ picks: picks || {}, flags: flags || {} });
  const score = (picks, flags, brutal) => BH.calcScore(v, sel(picks, flags), ctxOf(3, brutal));
  t("vengeance: the book's example — 48, ÷2 = 24, −4 = 20, seven numbers +15 = 35", () => {
    const r = score({ num: [3, 11, 5, 7, 10, 8, 4], div: ["d2"], minus: [4] });
    assert.strictEqual(r.score, 35); assert.strictEqual(r.flip7, true);
  });
  t("vengeance: ÷2 rounds down, minus never below zero (normal) but can (brutal)", () => {
    assert.strictEqual(score({ num: [5, 2], div: ["d2"] }).score, 3);
    assert.strictEqual(score({ num: [3], minus: [10] }).score, 0);
    assert.strictEqual(score({ num: [3], minus: [10] }, {}, true).score, -7);
  });
  t("vengeance: the Zero scores nothing without seven numbers, counts toward them with", () => {
    assert.strictEqual(score({ num: [12, 11], special: ["zero"] }).score, 0);
    const r = score({ num: [1, 2, 3, 4, 5, 6], special: ["zero"] });
    assert.strictEqual(r.flip7, true); assert.strictEqual(r.score, 21 + 15);
  });
  t("vengeance: Lucky 13 lets a second 13 count, both toward seven numbers", () => {
    const r = score({ num: [13, 1, 2, 3, 4, 5], special: ["l13"] });
    assert.strictEqual(r.flip7, true); assert.strictEqual(r.score, 13 + 15 + 13 + 15);
  });
  t("vengeance: the special numbers count toward the seven number cards", () => {
    const num = v.calc.groups.find(x => x.id === "num"), sp = v.calc.groups.find(x => x.id === "special"), mods = v.calc.groups.find(x => x.id === "minus");
    const picks = { num: [7, 8, 9, 10, 11, 12], special: ["zero"], minus: [2] };
    assert.deepStrictEqual(JSON.stringify(BH.pickLimit(v, picks, num)), JSON.stringify({ max: 7, count: 7 }));
    assert.deepStrictEqual(JSON.stringify(BH.pickLimit(v, picks, sp)), JSON.stringify({ max: 7, count: 7 }));
    assert.strictEqual(BH.pickLimit(v, picks, mods).max, 0, "the minus cards have no limit");
    const f = BH.game("flip7");
    assert.strictEqual(BH.pickLimit(f, { num: [1, 2] }, f.calc.groups.find(x => x.id === "num")).count, 2);
  });
  t("vengeance: a bust is 0, or minus the modifiers given in the brutal mode; −15 flags", () => {
    const shim = (picks, flags, brutal) => { const c = score(picks, flags, brutal); return flags.bust ? c.bustScore : c.score; };
    assert.strictEqual(shim({ num: [5], minus: [6] }, { bust: true }, false), 0);
    assert.strictEqual(shim({ num: [5], minus: [6] }, { bust: true }, true), -6);
    assert.strictEqual(score({ num: [1, 2, 3, 4, 5, 6, 7] }, { gave15: true }, true).score, 28);
    assert.strictEqual(score({ num: [10] }, { minus15: true }, true).score, -5);
    assert.strictEqual(score({ num: [10] }, { minus15: true }, false).score, 10, "the −15 exists only in the brutal mode");
  });
  t("bust hides the cards in the round sheet; only the minus cards of the brutal mode stay (book p. 7: modifiers go even to a busted player)", () => {
    const kept = (game, brutal) => game.calc.groups.filter(grp => grp.keepOnBust && grp.keepOnBust(ctxOf(3, brutal))).map(grp => grp.id).join(",");
    assert.strictEqual(kept(v, false), "");
    assert.strictEqual(kept(v, true), "minus");
    assert.strictEqual(kept(BH.game("flip7"), false), "");
  });
  t("vengeance: warnings — Unlucky 7 with a 7, too many cards of a number", () => {
    const w = v.calc.roundWarnings([{}, {}], [sel({ num: [7], special: ["u7"] }), sel({ num: [1] })], ctxOf(2));
    assert.ok(w.some(x => x.includes("Несчастливая 7")));
    const two = v.calc.roundWarnings([{}, {}], [sel({ num: [1] }), sel({ num: [1] })], ctxOf(2));
    assert.ok(two.some(x => x.includes("обычных «1» в колоде 1, а отмечено")));
  });
  t("flip 7 cards: the three actions and the modifiers, each with its picture or drawing (rulebook pp. 7–9)", () => {
    const f = BH.game("flip7");
    assert.deepStrictEqual([...f.cards.map(k => k.id)], ["freeze", "flip3", "second", "plus", "x2"]);
    for (const k of f.cards) {
      const sources = [...k.art.matchAll(/src="([^"]+)"/g)].map(m => m[1]);
      assert.ok(sources.length > 0, k.id + ": original card face");
      for (const src of sources) assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), k.id + ": bundled image exists");
    }
    assert.ok(f.cards.filter(k => k.group === "Карты действий").every(k => /активного игрока/.test(k.when)), "actions go to any active player (p. 7)");
    const by = id => f.cards.find(k => k.id === id);
    assert.ok(/сохраняет все набранные очки/.test(by("freeze").does), "Freeze keeps the points (p. 7)");
    assert.ok(/\*3\* карты/.test(by("flip3").does) && /после всех трёх/.test(by("flip3").does), "Flip Three: three cards, actions after them (pp. 7–8)");
    assert.ok(/только одна/.test(by("second").does) && /В конце раунда/.test(by("second").note), "one Second Chance each, all discarded at the round's end (p. 8)");
    assert.ok(/Удвойте/.test(by("x2").does) && /потом добавьте другие модификаторы/.test(by("x2").does), "×2 first, the other modifiers after (p. 9)");
  });
  t("flip 7 round: three stages at the table, each with its picture (rulebook pp. 4–12)", () => {
    const f = BH.game("flip7"), s = { id: "f7", gameId: "flip7", players: ["a", "b", "c"], exp: [], opts: {}, rounds: [] };
    const stages = BH.stagesOf(f, BH.ctxOf(s), 1, 1);
    assert.deepStrictEqual([...stages.map(p => p.short || p.title)], ["Раздача", "Ход", "Итог"]);
    assert.ok(stages.every(p => /flip7-art\//.test(p.art)), "every stage has its picture");
    assert.match(stages[1].steps.join(" "), /перебор/);
    assert.match(stages[2].steps.join(" "), /7 разных чисел/);
  });
  t("vengeance cards: five actions, three special numbers, the modifiers (rulebook pp. 8–12)", () => {
    assert.deepStrictEqual([...v.cards.map(k => k.id)], ["just-one-more", "flip4", "swap", "steal", "discard", "zero", "unlucky7", "lucky13", "minus", "half"]);
    for (const k of v.cards) {
      const sources = [...k.art.matchAll(/src="([^"]+)"/g)].map(m => m[1]);
      assert.ok(sources.length > 0, k.id + ": original card face");
      for (const src of sources) assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), k.id + ": bundled image exists");
    }
    for (const k of v.cards) assert.ok(v.rules.some(r => r.id === k.id) || ["minus", "half"].includes(k.id), k.id + ": the card has its rule");
    const by = id => v.cards.find(k => k.id === id);
    assert.ok(/игрок её разыгрывает/.test(by("just-one-more").does) && /обязан остановиться/.test(by("just-one-more").does), "Just One More: the action is resolved (p. 9: a stayed player must), then stay (p. 10)");
    assert.ok(/он её разыгрывает/.test(v.rules.find(r => r.id === "just-one-more").body), "the rule says the same");
    assert.ok(/\*после\* всех четырёх/.test(by("flip4").does), "Flip Four: actions and modifiers after the four (pp. 10–11)");
    assert.ok(v.cards.filter(k => k.group === "Карты действий").every(k => /не перебрал/.test(k.when)), "actions only on players who did not bust (p. 9)");
    assert.ok(["minus", "half"].every(id => /жестоком режиме/.test(by(id).note)), "the brutal mode gives modifiers even to the busted (p. 7)");
    assert.ok(/округлением вниз/.test(by("half").does), "÷2 rounds down (p. 12)");
  });
  t("vengeance: every faq points at a rule, every rule is in one topic, pages from the book", () => {
    for (const f of v.faq) { assert.ok(v.rules.some(r => r.id === f.ref), f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], f.src); }
    const ids = v.ruleGroups.flatMap(grp => grp.ids);
    for (const r of v.rules) assert.strictEqual(ids.filter(x => x === r.id).length, 1, r.id);
    // a page, a range «11–12» or a list «1, 7»: every number a printed page of the book (1–12)
    for (const r of v.rules) if (r.id !== "tie") assert.ok(String(r.page).split(/[–,\s]+/).filter(Boolean).every(n => /^\d+$/.test(n) && +n >= 1 && +n <= 12), r.id + ": " + r.page);
    for (const grp of v.faqGroups) for (const r of grp.refs) assert.ok(v.rules.some(x => x.id === r), r);
    for (const rule of v.rules) for (const image of (rule.art || "").matchAll(/src="([^"]+)"/g))
      assert.ok(fs.existsSync(path.join(__dirname, "../app", image[1])), "image for " + rule.id);
  });
  t("vengeance: setup — brutal and challenge steps only when chosen", () => {
    const s = { gameId: "flip7v", players: ["a", "b"], exp: [], opts: {} };
    assert.ok(!BH.setupSteps(s).some(x => x.id === "brutal"));
    const both = BH.setupSteps(Object.assign({}, s, { opts: { brutal: true, challenge: true } }));
    assert.ok(both.some(x => x.id === "brutal")); assert.ok(both.some(x => x.id === "challenge")); assert.ok(!both.some(x => x.id === "goal"));
  });
  t("vengeance: the brutal mode keeps the action cards off busted players (book p. 7 changes three things; p. 9 — actions only on who hasn't busted)", () => {
    assert.ok(v.setup.find(x => x.id === "brutal").text.includes("Действия на перебравших — *нельзя*"));
    assert.ok(v.rules.find(r => r.id === "brutal").body.includes("только на тех, кто не перебрал"));
    assert.ok(v.faq.some(f => f.ref === "brutal" && /красть/.test(f.q) && /^Нет\./.test(f.a)), "the faq answers no");
    // the −15 of a Flip 7 may go to any other player, a busted one too
    const r = BH.calcScore(v, sel({ num: [5], minus: [4] }, { bust: true, minus15: true }), ctxOf(3, true));
    assert.strictEqual(r.bustScore, -19);
  });
  t("vengeance: the Zero in the brutal mode scores like a bust (minus the cards given)", () => {
    assert.strictEqual(score({ num: [12, 11], special: ["zero"], minus: [4] }, {}, true).score, -4);
    assert.strictEqual(score({ num: [12, 11], special: ["zero"], minus: [4] }, {}, false).score, 0);
    assert.ok(!Object.is(score({ num: [12], special: ["zero"] }, {}, true).score, -0));
  });
  t("vengeance: −15 flags that do not add up are reported; busted players skip card warnings", () => {
    const res = [{ score: 10 }, { score: 5 }];
    const w = v.calc.roundWarnings(res, [sel({ num: [10] }, { minus15: true }), sel({ num: [5] })], ctxOf(2, true));
    assert.ok(w.some(x => x.includes("никто не отмечен")));
    const w2 = v.calc.roundWarnings([{ flip7: false }, {}], [sel({ num: [10] }, { gave15: true }), sel({ num: [5] }, { minus15: true })], ctxOf(2, true));
    assert.ok(w2.some(x => x.includes("без «Подкидного 7»")));
    const w3 = v.calc.roundWarnings([{}, {}], [sel({ num: [7], special: ["u7"] }, { bust: true }), sel({ num: [1] })], ctxOf(2));
    assert.ok(!w3.some(x => x.includes("Несчастливая 7")), "a busted player is not warned about");
    assert.ok(!v.calc.flags.find(f => f.id === "gave15").when(ctxOf(1, true)), "no −15 when playing alone");
  });
  console.log(`${passed} passed (with Flip 7: With A Vengeance)${process.exitCode ? ", some FAILED" : ""}`);
}

/* ---------- Faraway («Дальние дали»): each test checks one rule of the book (docs/rules-check.md) ---------- */
{
  const F = BH.game("faraway");
  const fpassed0 = passed;
  const ctxN = (n, adv) => ({ players: n, exp: new Set(), has: () => false, opt: id => id === "advanced" ? !!adv : false });
  const sheet = (cards, sanct, tie) => ({ cards: cards.map(String), sanct: sanct === undefined ? "" : String(sanct), tie: tie === undefined ? "" : String(tie) });
  const plain = t => String(t).replace(/\*/g, "").replace(/\{[a-z0-9-]+\|([^}]+)\}/g, "$1");
  t("faraway p.1: 2–6 players, no first player, 8 rounds, scored at the end", () => {
    assert.strictEqual(F.players.min, 2); assert.strictEqual(F.players.max, 6);
    assert.ok(!F.first, "everyone plays at once — no wheel");
    assert.strictEqual(F.rounds.count, 8); assert.strictEqual(F.rounds.leader, false);
    assert.ok(BH.isEndScored(F)); assert.strictEqual(F.endScore.rows, 8);
  });
  t("faraway p.5: deal 3 (advanced: 5, keep 3); reveal players + 1", () => {
    const s = { gameId: "faraway", players: ["a", "b", "c", "d", "e"], exp: [], opts: {} };
    const st = BH.setupSteps(s);
    assert.ok(plain(st.find(x => x.id === "deal").text).includes("по 3"));
    const c = st.find(x => x.id === "center");
    assert.ok(c.title.includes("6"), "5 players reveal 6: " + c.title); assert.ok(c.text.includes("6"));
    const adv = plain(BH.setupSteps(Object.assign({}, s, { opts: { advanced: true } })).find(x => x.id === "deal").text);
    assert.ok(adv.includes("по 5") && adv.includes("выбирает 3") && adv.includes("откладывает") && adv.includes("с колодой"));
  });
  t("faraway p.10–11: round 1 has no sanctuaries; round 8 takes no card; the leftover goes, players + 1 come", () => {
    // the steps of the round and «После раунда», as one line without the bold marks
    const ph = r => plain([...F.rounds.phases(ctxN(4), r, 8).flatMap(p => p.steps), ...F.rounds.after(ctxN(4), r, 8)].join(" "));
    assert.ok(ph(1).includes("В 1-м раунде пропустите"));
    assert.ok(ph(3).includes("больше прошлой") && ph(3).includes("1 карту Святилища и ещё по одной за каждую подсказку на своих Регионах и Святилищах"));
    assert.ok(!plain(F.rounds.phases(ctxN(4), 1, 8)[2].steps.join(" ")).includes("Святилищ"), "round 1 finds no sanctuaries, so phase 3 says nothing of them");
    assert.ok(F.rounds.phases(ctxN(4), 3, 8)[1].steps.join(" ").includes("{clue|"), "the clue is shown as its icon");
    assert.ok(ph(3).includes("Уберите карту, оставшуюся на рынке") && ph(3).includes("новый рынок — 5 карт"), "4 players reveal 5");
    assert.ok(ph(3).includes("номер новой карты меньше всех"), "phase 3 goes from the lowest card up");
    assert.ok(ph(8).includes("Карту с рынка не берут") && !ph(8).includes("новый рынок") && ph(8).includes("подсчёт славы"), "round 8: no card, then the fame");
    assert.ok(ph(8).includes("оставьте 1") && ph(8).includes("под колоду"), "in round 8 a sanctuary may still be added");
    assert.ok(ph(3).includes("Возьмите 1 карту с рынка") && ph(3).includes("оставьте 1") && ph(3).includes("под колоду"), "one card from the market, one sanctuary kept, the rest under the deck");
    assert.ok(ph(1).includes("Все разом") && ph(1).includes("рубашкой вверх") && ph(1).includes("справа"), "phase 1: at once, face down, to the right");
    assert.strictEqual(F.rounds.phases(ctxN(4), 2, 8)[1].title, "Обнаружение Святилищ");
    assert.strictEqual(F.rounds.phases(ctxN(4), 2, 8)[2].title, "Добор карт Регионов", "the official name of phase 3");
    assert.ok(ph(7).includes("Новый рынок не открывайте") && !ph(7).includes("так решают игроки"), "the book (p. 11): no market for round 8");
    assert.ok(ph(3).includes("«Раунд 3 сыгран»"), "after the round: which button to press");
  });
  t("faraway p.12: the fame is the sum of the 8 Region cards and the sanctuaries", () => {
    assert.strictEqual(BH.endTotal(F, sheet([3, 0, 12, 6, 0, 19, 4, 8], 7)), 59);
    assert.strictEqual(BH.endTotal(F, sheet(["", "", "", "", "", "", "", ""])), 0, "empty is zero");
  });
  t("faraway: fame is a whole number from 0; the lowest card number is 1…61 (68 in a game stopped early)", () => {
    assert.strictEqual(BH.endProblems(F, sheet([0, 1, 2, 3, 4, 5, 6, 7], 0, 1)).length, 0);
    assert.strictEqual(BH.endProblems(F, sheet([-1, 0, 0, 0, 0, 0, 0, 0])).length, 1, "no negative fame");
    assert.strictEqual(BH.endProblems(F, sheet([1.5, 0, 0, 0, 0, 0, 0, 0])).length, 1, "whole numbers");
    assert.strictEqual(BH.endProblems(F, sheet([0, 0, 0, 0, 0, 0, 0, 0], -2)).length, 1, "sanctuaries too");
    assert.strictEqual(BH.endProblems(F, sheet([0, 0, 0, 0, 0, 0, 0, 0], 0, 0)).length, 1, "cards are numbered from 1");
    assert.strictEqual(BH.endProblems(F, sheet([0, 0, 0, 0, 0, 0, 0, 0], 0, 61)).length, 0, "61 with 62…68 is the highest lowest card of 8");
    assert.strictEqual(BH.endProblems(F, sheet([0, 0, 0, 0, 0, 0, 0, 0], 0, 62)).length, 1, "8 different cards always hold one of 61 or lower");
    assert.strictEqual(BH.endProblems(F, sheet([0, 0, 0, 0, 0, 0, 0, 0], 0, 250)).length, 1, "a sum typed by habit is caught");
    assert.strictEqual(BH.endProblems(F, sheet([0, 0, 0, 0, 0, 0, 0, 0], 0, 66), { partial: true }).length, 0, "a game stopped early has fewer cards");
    assert.strictEqual(BH.endProblems(F, sheet([0, 0, 0, 0, 0, 0, 0, 0], 0, 69), { partial: true }).length, 1, "there is no card 69");
  });
  t("faraway p.12 (the official Russian and the English rules): equal fame — the lowest card number in the play area wins", () => {
    assert.ok(/наименьш/i.test(F.endScore.tie.label) && !/сумм/i.test(F.endScore.tie.label + F.scoring.tieHint + F.scoring.tieNote), "one card, not a sum");
    assert.ok(!/сумм/i.test(F.rules.find(r => r.id === "tie").body), "the rule speaks of one card");
    const pl = ["a", "b", "c"];
    const one = BH.endWinners(F, pl, { a: sheet([10, 0, 0, 0, 0, 0, 0, 0]), b: sheet([5, 0, 0, 0, 0, 0, 0, 0]), c: sheet([1, 0, 0, 0, 0, 0, 0, 0]) });
    assert.deepStrictEqual([...one.winners], ["a"]); assert.strictEqual(one.tieOpen.length, 0);
    const tied = { a: sheet([10, 0, 0, 0, 0, 0, 0, 0]), b: sheet([4, 6, 0, 0, 0, 0, 0, 0]), c: sheet([1, 0, 0, 0, 0, 0, 0, 0]) };
    const open = BH.endWinners(F, pl, tied);
    assert.deepStrictEqual([...open.tieOpen], ["a", "b"], "the tied players are asked for their lowest card");
    tied.a.tie = "12"; tied.b.tie = "3";
    const decided = BH.endWinners(F, pl, tied);
    assert.deepStrictEqual([...decided.winners], ["b"]); assert.ok(decided.byTie);
    tied.a.tie = "3";
    assert.deepStrictEqual([...BH.endWinners(F, pl, tied).winners], ["a", "b"], "the same number typed twice (a typo) — a shared win, nothing is invented");
  });
  t("faraway: the score sheet survives saving and syncing (normalize keeps it, idempotent)", () => {
    const raw = { players: [{ id: "a", name: "А" }, { id: "b", name: "Б" }], places: [], placesTouched: true, sessions: [{ id: "s1", gameId: "faraway", players: ["a", "b"], status: "finished", rounds: [], final: { a: 59, b: 40 },
      finalDetail: { a: { cards: [3, 0, 12, 6, 0, 19, 4, 8], sanct: 7, tie: 250 }, b: { cards: [5, 5, 5, 5, 5, 5, 5, 5], sanct: 0, tie: null }, x: { cards: [1] } }, winners: ["a"] }] };
    BH.replaceFromSync(raw);
    const fd = BH.state.sessions[0].finalDetail;
    assert.deepStrictEqual(JSON.stringify(fd.a), JSON.stringify({ cards: [3, 0, 12, 6, 0, 19, 4, 8], sanct: 7, tie: 250 }));
    assert.strictEqual(fd.b.tie, null); assert.ok(!fd.x, "a sheet of someone not at the table is dropped");
    const before = JSON.stringify(BH.state.sessions[0]);
    BH.replaceFromSync(JSON.parse(JSON.stringify(BH.state)));
    assert.strictEqual(JSON.stringify(BH.state.sessions[0]), before, "normalize twice — the same");
  });
  t("faraway: a game recorded with fame counts as scored; its rounds alone do not", () => {
    const s = { gameId: "faraway", players: ["a", "b"], rounds: [{ scores: { a: 0, b: 0 } }], final: undefined };
    assert.strictEqual(BH.hasScore(s, "a"), false, "8 counted rounds carry no fame");
    assert.strictEqual(BH.hasScore(Object.assign({}, s, { final: { a: 59, b: 40 } }), "a"), true);
  });
  t("faraway: rules, groups, questions and pictures refer to real sections", () => {
    const ids = new Set(F.rules.map(r => r.id));
    for (const gr of F.ruleGroups) for (const id of gr.ids) assert.ok(ids.has(id), "group " + id);
    for (const gr of F.faqGroups) for (const id of gr.refs) assert.ok(ids.has(id), "faq group " + id);
    for (const f of F.faq) assert.ok(ids.has(f.ref), "faq ref " + f.ref);
    for (const rule of F.rules) for (const image of (rule.art || "").matchAll(/src="([^"]+)"/g))
      assert.ok(fs.existsSync(path.join(__dirname, "../app", image[1])), "image for " + rule.id);
    assert.ok(F.rules.every(r => r.page === undefined || (r.page >= 1 && r.page <= 12)), "pages of the 12-page book");
    const grouped = new Set(F.ruleGroups.flatMap(gr => gr.ids));
    for (const id of ids) assert.ok(grouped.has(id), "rule in a group: " + id);
  });
  console.log(`faraway: ${passed - fpassed0} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  const before = passed;
  t("faraway p.12: places follow the tie-breaker — equal fame, the lower card is first", () => {
    const s = { gameId: "faraway", players: ["a", "b", "c", "d"], rounds: [], final: { a: 59, b: 59, c: 38, d: 38 },
      finalDetail: { a: { cards: [], tie: 12 }, b: { cards: [], tie: 3 }, c: { cards: [], tie: null }, d: { cards: [], tie: null } } };
    const st = BH.standings(s);
    assert.deepStrictEqual(st.map(x => x.id + ":" + x.place).join(" "), "b:1 a:2 c:3 d:3", "b wins on the lower card; c and d stay shared without one");
    s.finalDetail.c.tie = 5; s.finalDetail.d.tie = 9;
    assert.deepStrictEqual(BH.standings(s).filter(x => x.total === 38).map(x => x.place), [3, 3], "the tie-breaker decides the first place only");
    const three = { gameId: "faraway", players: ["a", "b", "c"], rounds: [], final: { a: 50, b: 50, c: 50 }, finalDetail: { a: { cards: [], tie: 2 }, b: { cards: [], tie: 7 }, c: { cards: [], tie: null } } };
    assert.deepStrictEqual(BH.standings(three).map(x => x.place), [1, 1, 1], "a value missing for one of them — a shared place, as the shared win");
    s.finalDetail.a.tie = 3;
    assert.strictEqual(BH.standings(s).filter(x => x.place === 1).length, 2, "the same value — a shared first place");
    const flip = { gameId: "flip7", players: ["a", "b"], rounds: [{ scores: { a: 5, b: 5 } }] };
    assert.deepStrictEqual(BH.standings(flip).map(x => x.place), [1, 1], "games without a tie-breaker share places");
  });
  console.log(`faraway standings: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // The Gang: the English rulebook, pages as printed (docs/rules-check.md)
  const G = BH.game("thegang"), before = passed;
  const ctxM = (n, mode) => ({ players: n, exp: new Set(), has: () => false, opt: id => id === mode });
  const lines = (ctx, act, i) => G.heist.steps(ctx, act)[i].steps.join(" ").replace(/\*/g, "");
  t("the gang p.2–4: 3–6 players, no first player, cooperative, chips 1…players", () => {
    assert.strictEqual(G.players.min, 3); assert.strictEqual(G.players.max, 6);
    assert.ok(!G.first, "no turn order, everyone at once");
    assert.ok(BH.isCoop(G));
    const st = BH.setupSteps({ gameId: "thegang", players: ["a", "b", "c", "d"], exp: [], opts: {} });
    const chips = st.find(x => x.id === "chips");
    assert.ok(chips.title.includes("1–4") && chips.text.replace(/\*/g, "").includes("1–4"), "4 players — the 1- to 4-star chips (book example)");
    assert.ok(!st.some(x => x.id === "modes"), "the basic game leaves the challenge and specialist cards in the box");
    for (const n of [3, 6]) assert.ok(BH.setupSteps({ gameId: "thegang", players: Array.from({ length: n }, (_, i) => "p" + i), exp: [], opts: {} }).find(x => x.id === "chips").title.includes("1–" + n), n + " players");
  });
  t("the gang p.4, p.9, p.15: 3 vaults win; 3 alarms lose, 2 in master thief mode", () => {
    const s = (heists, opts) => ({ gameId: "thegang", players: ["a", "b", "c"], exp: [], opts: opts || {}, rounds: heists.map(h => ({ scores: {}, heist: h })) });
    let x = BH.coopTally(s(["ok", "fail", "ok"])); assert.strictEqual(x.over, false);
    x = BH.coopTally(s(["ok", "fail", "ok", "ok"])); assert.ok(x.over && x.won && !x.lost);
    x = BH.coopTally(s(["fail", "fail", "fail"])); assert.ok(x.over && x.lost && !x.won);
    x = BH.coopTally(s(["fail", "fail"], { master: true })); assert.ok(x.over && x.lost, "master thief: two alarms");
    assert.strictEqual(BH.coopTally(s(["fail", "fail"])).over, false, "otherwise three");
    const vaults = BH.setupSteps({ gameId: "thegang", players: ["a", "b", "c"], exp: [], opts: { master: true } }).find(x => x.id === "vaults").text.replace(/\*/g, "");
    assert.ok(vaults.includes("2 карты тревоги"), "master thief: one alarm card goes back to the box");
  });
  t("the gang p.5–8: four rounds — white, yellow, orange, red; flop 3, turn 1, river 1; the showdown by the red chips", () => {
    const c = ctxM(4), all = G.heist.steps(c, []);
    assert.strictEqual(all.length, 5);
    assert.ok(lines(c, [], 0).includes("2 карманные") && lines(c, [], 0).includes("Белые"));
    assert.ok(lines(c, [], 1).includes("3 общие") && lines(c, [], 1).includes("Жёлтые"));
    assert.ok(lines(c, [], 2).includes("1 общую") && lines(c, [], 2).includes("Оранжевые"));
    assert.ok(lines(c, [], 3).includes("1 общую") && lines(c, [], 3).includes("Красные"));
    assert.ok(lines(c, [], 4).includes("только красные") && lines(c, [], 4).includes("от 1 ★") && lines(c, [], 4).includes("5 из 7"));
  });
  t("the gang p.16–17: Quick Access, Hasty Getaway and Security Cameras change the heist", () => {
    const c = ctxM(4, "advanced");
    assert.ok(lines(c, [{ kind: "ch", n: 1 }], 0).includes("не раздаются"), "Quick Access: no white chips");
    assert.ok(lines(c, [{ kind: "ch", n: 5 }], 2).includes("не раздаются"), "Hasty Getaway: no orange chips");
    assert.ok(lines(c, [{ kind: "ch", n: 10 }], 0).includes("3 карманные") && lines(c, [{ kind: "ch", n: 10 }], 4).includes("5 из 8"), "Security Cameras: 3 pocket cards");
    for (const n of [3, 6, 8, 9]) assert.ok(lines(c, [{ kind: "sp", n }], 0).includes(G.heist.cards.sp[n].line.replace(/\*/g, "")), "specialist " + n + " right after the deal");
    const lt = lines(c, [{ kind: "ch", n: 7 }], 1); assert.ok(lt.indexOf("Откройте") < lt.indexOf("нет"), "Laser Tripwires after the flop is open");
    assert.ok(lines(c, [{ kind: "ch", n: 9 }], 4).includes("комбинацию"), "Fingerprint Scan at the showdown");
    assert.ok(lines(c, [{ kind: "ch", n: 8 }], 1).includes("сбрасывают") && lines(c, [{ kind: "ch", n: 8 }], 3).includes("сбрасывают") && !lines(c, [{ kind: "ch", n: 8 }], 0).includes("сбрасывают"), "Blackout: from round 2 on");
    const r2 = G.heist.steps(c, [{ kind: "ch", n: 3 }, { kind: "ch", n: 8 }])[1].steps.join(" | ");
    assert.ok(r2.indexOf("сбрасывают") < r2.indexOf("Откройте") && r2.indexOf("Откройте") < r2.indexOf("Во флопе"), "Blackout at the start of the round; the detector after the flop is open: " + r2);
    const sd = G.heist.steps(c, [{ kind: "ch", n: 4 }])[4].steps.join(" | ");
    assert.ok(sd.indexOf("Открывайте") < sd.indexOf("угадайте"), "the scan before the highest red chip reveals");
  });
  t("the gang p.14: advanced — after a success a challenge, after a failure a specialist, each for one heist, stacks in order", () => {
    const c = ctxM(4, "advanced"); let st = G.heist.start(c);
    assert.deepStrictEqual(JSON.stringify(G.heist.active(st)), "[]", "the first heist without cards");
    st = G.heist.next(c, st, true); assert.strictEqual(JSON.stringify(G.heist.active(st)), JSON.stringify([{ kind: "ch", n: 1 }]));
    st = G.heist.next(c, st, false); assert.strictEqual(JSON.stringify(G.heist.active(st)), JSON.stringify([{ kind: "sp", n: 1 }]), "the challenge is gone, the specialist 1 comes");
    st = G.heist.next(c, st, true); assert.strictEqual(JSON.stringify(G.heist.active(st)), JSON.stringify([{ kind: "ch", n: 2 }]), "the next challenge of the stack");
  });
  t("the gang p.15: professional — no Quick Access; a challenge for the whole game; master — two challenges, the lower goes", () => {
    const p = ctxM(4, "pro");
    assert.ok(!G.heist.choices(p, "ch").includes(1) && G.heist.choices(p, "sp").includes(1));
    let st = G.heist.start(p); assert.strictEqual(G.heist.asks(p, st).length, 1, "asks for the permanent challenge");
    st.perm = [2]; st = G.heist.next(p, st, true);
    assert.strictEqual(JSON.stringify(G.heist.active(st)), JSON.stringify([{ kind: "ch", n: 2, perm: true }, { kind: "ch", n: 3 }]), "the permanent stays, the next one skips 1 and itself");
    const m = ctxM(4, "master"); let ms = G.heist.start(m);
    assert.strictEqual(G.heist.asks(m, ms).length, 2, "two random challenges at the start");
    ms.ch = [7, 4]; ms.nCh = 2; ms = G.heist.next(m, ms, false);
    assert.strictEqual(JSON.stringify(ms.ch), JSON.stringify([7, 2]), "the lower-numbered (4) goes, the next of the stack comes, also after a failure");
    assert.ok(!ms.sp, "no specialists");
    ms = G.heist.next(m, ms, true);
    assert.strictEqual(JSON.stringify(ms.ch), JSON.stringify([7, 3]), "and after a success the same: 2 goes, 3 comes");
    assert.ok(!ms.sp, "no specialists after a success either");
  });
  t("the gang: a heist is kept with the cards of its time; nobody has a score; the team wins together", () => {
    const raw = { players: [{ id: "a", name: "А" }, { id: "b", name: "Б" }, { id: "c", name: "В" }], places: [], placesTouched: true, sessions: [{ id: "g1", gameId: "thegang", players: ["a", "b", "c"], status: "playing", opts: { advanced: true },
      rounds: [{ scores: {}, heist: "ok", coop: { ch: [], sp: 0, perm: [], nCh: 1, nSp: 1 } }, { scores: {}, heist: "nope", coop: { ch: [99] } }], coop: { ch: [1], sp: 0, perm: [], nCh: 2, nSp: 1 } }] };
    BH.replaceFromSync(raw);
    const s = BH.state.sessions[0];
    assert.strictEqual(s.rounds[0].heist, "ok"); assert.strictEqual(s.rounds[1].heist, undefined, "a heist is ok or fail");
    assert.strictEqual(JSON.stringify(s.rounds[1].coop.ch), "[]", "a card is 1…10");
    assert.strictEqual(JSON.stringify(s.coop.ch), "[1]");
    assert.strictEqual(BH.hasScore(s, "a"), false, "no scores in a cooperative game");
    const won = Object.assign({}, s, { status: "finished", winners: ["a", "b", "c"] });
    const gs = BH.gameStats("thegang", [won]);
    assert.strictEqual(gs.bestRound, null); assert.strictEqual(gs.players.every(p => p.wins === 1), true, "a win for everyone at the table");
  });
  t("the gang: rules, groups, questions and pictures refer to real sections; pages of the printed book 2–19", () => {
    const ids = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(ids.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(ids.has(id), "faq group " + id);
    for (const f of G.faq) assert.ok(ids.has(f.ref), "faq ref " + f.ref);
    for (const cards of Object.values(G.heist.cards)) for (const card of Object.values(cards)) assert.ok(card.art.includes("games/thegang-art/"), "original card artwork");
    assert.ok(G.rules.every(r => r.page >= 2 && r.page <= 19), "pages of the printed book");
    const grouped = new Set(G.ruleGroups.flatMap(gr => gr.ids)); for (const id of ids) assert.ok(grouped.has(id), "rule in a group: " + id);
    assert.strictEqual(G.ranking.length, 10, "ten hand rankings (p. 9)");
    assert.strictEqual(G.ranking[0][0], "Роял-флеш"); assert.strictEqual(G.ranking[9][0], "Старшая карта");
  });
  console.log(`the gang: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  const before = passed;
  t("the gang: a game recorded afterwards keeps its score (vaults, alarms); the heists, when there are any, decide", () => {
    BH.replaceFromSync({ players: [{ id: "a", name: "А" }, { id: "b", name: "Б" }, { id: "c", name: "В" }], places: [], placesTouched: true,
      sessions: [{ id: "r1", gameId: "thegang", players: ["a", "b", "c"], status: "finished", rounds: [], winners: ["a", "b", "c"], tally: { ok: 3, fail: 9 } }] });
    const s = BH.state.sessions[0];
    assert.strictEqual(JSON.stringify(s.tally), JSON.stringify({ ok: 3, fail: 3 }), "kept, within 0…3");
    const t = BH.coopTally(Object.assign({}, s, { tally: { ok: 3, fail: 1 } }));
    assert.ok(t.ok === 3 && t.fail === 1 && t.won, "the score of a recorded game");
    const played = Object.assign({}, s, { tally: { ok: 0, fail: 0 }, rounds: [{ scores: {}, heist: "ok" }] });
    assert.strictEqual(BH.coopTally(played).ok, 1, "heists played win over a written score");
  });
  console.log(`the gang score: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // The Gang: the showdown counted — the best 5 of 7 (8) cards, the ranking and equal hands of pp. 9–12, the scans
  const P = BH.game("thegang").heist.check, before = passed;
  const h = s => s.split(" ");
  const best = cards => P.best(h(cards));
  const stronger = (a, b) => P.compare(best(a), best(b)) > 0;
  t("the gang showdown: the ranking from the royal flush to the high card (p. 9)", () => {
    const order = ["Ts Js Qs Ks As", "5h 6h 7h 8h 9h", "7s 7h 7d 7c 2s", "Ks Kh Kd 7c 7s", "2d 6d 9d Jd Kd", "5s 6h 7d 8c 9s", "Qs Qh Qd 4c 2s", "Ks Kh 4d 4c 9s", "Ks Kh 8d 4c 2s", "As Jh 8d 4c 2s"];
    order.forEach((x, i) => assert.strictEqual(best(x).cat, 9 - i, x));
    for (let i = 1; i < order.length; i++) assert.ok(stronger(order[i - 1], order[i]), order[i - 1] + " > " + order[i]);
    assert.strictEqual(P.name(best("Ks Kh 4d 4c 9s")), "Две пары: K и 4");
    assert.strictEqual(P.name(best("Ts Js Qs Ks As")), "Роял-флеш");
  });
  t("the gang showdown: the ace in a straight — A-2-3-4-5 or 10-J-Q-K-A, never K-A-2-3-4 (p. 10)", () => {
    assert.strictEqual(best("As 2h 3d 4c 5s").cat, 4); assert.strictEqual(P.name(best("As 2h 3d 4c 5s")), "Стрит до 5");
    assert.ok(stronger("2s 3h 4d 5c 6s", "As 2h 3d 4c 5s"), "a straight to 6 beats the wheel");
    assert.strictEqual(best("Ks As 2d 3c 4s").cat, 0, "K-A-2-3-4 is no straight");
  });
  t("the gang showdown: equal combinations by value, then the kickers; full house by the set, two pairs by the higher pair (p. 10)", () => {
    assert.ok(stronger("Ks Kh Ad 7c 2s", "Kd Kc Qd 7h 2h"), "pair of kings: the ace kicker wins");
    assert.ok(stronger("Ks Kh 4d 4c 2s", "Kd Kc 3d 3h As"), "two pairs: the lower pair before the fifth card");
    assert.ok(stronger("3s 3h 3d 2c 2s", "2d 2h 2c As Ad"), "full house: the set first");
    assert.ok(stronger("Ad 9d 7d 4d 2d", "Ah 9h 6h 5h 3h"), "flush: the third card decides");
    assert.ok(stronger("7s 7h 7d 7c 3s", "7s 7h 7d 7c 2s"), "four of a kind: the fifth card");
    assert.strictEqual(P.compare(best("Ks Kh 8d 4c 2s"), best("Kd Kc 8h 4h 2h")), 0, "suits are equal");
  });
  t("the gang showdown: the best 5 of 7, of 8 with three pocket cards; a full tie — any order of their chips (p. 12)", () => {
    assert.strictEqual(best("9h 8h 2c 3d 5h 7h 6h").cat, 8, "a straight flush hidden in 7 cards"); assert.strictEqual(best("9h 8h 2c 3d Kh 7h 6h").cat, 5, "five hearts without a run: a flush");
    assert.strictEqual(best("Ah Ad As 2c 2d 9h Kc 3s").cat, 6, "8 cards: the best five");
    const board = h("2s 2h As Ts 7d"), run = (hands, x) => P.run(Object.assign({ board, hands }, x || {}), { retina: false, finger: false });
    const r = run([{ id: "a", star: 2, cards: h("3c 4d") }, { id: "b", star: 1, cards: h("5c 6d") }]);
    assert.ok(r.ok, "both play 2-2-A-10-7 from the table: the chips 1 and 2 count in any order");
    assert.deepStrictEqual([...r.rows.map(x => x.id)], ["b", "a"], "from the lowest star");
    const bad = run([{ id: "a", star: 1, cards: h("Ad Kc") }, { id: "b", star: 2, cards: h("3c 4d") }, { id: "c", star: 3, cards: h("Tc Td") }]);
    assert.ok(!bad.ok); assert.strictEqual(bad.fails[0].kind, "order"); assert.strictEqual(bad.fails[0].row.id, "b", "a pair of twos from the table after a pair of aces: weaker");
  });
  t("the gang showdown: the scans — the value in the pocket of the highest red chip (4), its combination (9)", () => {
    const board = h("2s 2h As Ts 7d"), hands = [{ id: "a", star: 1, cards: h("3c 4d") }, { id: "b", star: 2, cards: h("Kc Kd") }];
    const run = (x, sc) => P.run(Object.assign({ board, hands }, x), sc);
    assert.ok(run({ retina: "K" }, { retina: true }).ok); assert.ok(!run({ retina: "A" }, { retina: true }).ok, "the ace is on the table, not in the pocket");
    assert.ok(run({ finger: 2 }, { finger: true }).ok, "two pairs, kings and twos"); assert.ok(!run({ finger: 1 }, { finger: true }).ok);
    const act = n => [{ kind: "ch", n }];
    assert.strictEqual(P.pocket(act(10)), 3); assert.strictEqual(P.pocket(act(4)), 2);
    assert.deepStrictEqual({ ...P.scans(act(9)) }, { retina: false, finger: true });
  });
  t("the gang showdown: the cards of the combination are lit, the kickers are not", () => {
    const core = x => [...P.core(best(x))].sort().join(" ");
    assert.strictEqual(core("Ks Kh 8d 4c 2s 3h 9c"), "Kh Ks", "a pair: its two cards");
    assert.strictEqual(core("Ks Kh 4d 4c 2s 3h 9c"), "4c 4d Kh Ks", "two pairs: four cards");
    assert.strictEqual(core("5s 6h 7d 8c 9s Kh 2c"), "5s 6h 7d 8c 9s", "a straight: all five");
    assert.strictEqual(core("As Jh 8d 4c 2s 3h 9c"), "As", "a high card: the top one");
    assert.strictEqual(P.core(best("7s 7h 7d 7c 2s 3h 9c")).length, 4, "four of a kind: four, the fifth is a kicker");
    assert.strictEqual(P.core(best("Jx Js Jh Jd Jc 2s")).length, 4, "five jacks with the Jack: four of a kind and a J kicker (p. 19)");
    assert.deepStrictEqual([...best("Jx Js Jh Jd Jc 2s").tb], [11, 11], "the kicker is the fifth jack, not the 2");
    assert.ok(stronger("Jx Js Jh Jd Jc 2s 3h", "Js Jh Jd Jc Ts 2s 3h") && stronger("Js Jh Jd Jc As 2s 3h", "Jx Js Jh Jd Jc 2s 3h"), "a J kicker: above 10, below A");
  });
  t("the gang showdown: the specialists — «Jack» is a J without a suit, «Muscle» beats the same combination (p. 19)", () => {
    assert.strictEqual(best("Jx 9h 7h 4h 2h 3c Kd").cat, 0, "four hearts and the Jack: no flush");
    assert.strictEqual(best("Jx 9h 7h 4h 2h 5h Kd").cat, 5, "five hearts without it: a flush");
    assert.strictEqual(best("Jx Ts 9h 8d 7c 2s 3h").cat, 4, "the Jack in a straight");
    assert.strictEqual(P.name(best("Jx Js Jh Jd Jc 2s")), "Каре: J");
    // the book's example: Arsène 2-2-J-8-7 with Muscle, Doris 2-2-A-8-7, Trudy 8-8-K-7-3, Danny 7-7-7-8-2 → Doris, Trudy, Arsène, Danny
    const board = h("2s 8h 7d 3c 4s");
    const hands = (stars) => [{ id: "arsene", cards: h("2h Jc") }, { id: "doris", cards: h("2d Ad") }, { id: "trudy", cards: h("8s Kh") }, { id: "danny", cards: h("7h 7c") }].map(x => Object.assign(x, { star: stars[x.id] }));
    const ok = P.run({ board, hands: hands({ doris: 1, trudy: 2, arsene: 3, danny: 4 }), muscle: "arsene" }, { retina: false, finger: false });
    assert.ok(ok.ok, "Muscle: Arsène's pair is the strongest pair, three sevens still beat it");
    const bad = P.run({ board, hands: hands({ arsene: 1, doris: 2, trudy: 3, danny: 4 }), muscle: "arsene" }, { retina: false, finger: false });
    assert.ok(!bad.ok && bad.fails[0].row.id === "doris" && bad.fails[0].muscle, "a pair after the Muscle's pair is weaker, and the reason says so");
    const trips = P.run({ board, hands: hands({ danny: 1, arsene: 2, doris: 3, trudy: 4 }), muscle: "danny" }, { retina: false, finger: false });
    assert.ok(!trips.ok && !trips.fails[0].muscle, "a pair after three of a kind is weaker by the combination, not because of Muscle");
    assert.ok(P.run({ board, hands: hands({ arsene: 1, doris: 2, trudy: 3, danny: 4 }) }, { retina: false, finger: false }).ok, "without Muscle the twos with a jack come first");
    const act = n => [{ kind: "sp", n }];
    assert.ok(P.jack(act(7)) && !P.jack(act(10)) && P.muscle(act(10)));
  });
  console.log(`the gang showdown: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // Crokinole: the Russian rules (Crowd Games), NCA 2026, Crokinole Canada, Crok Shop, the World Championship (docs/rules-check.md)
  const K = BH.game("crokinole"), before = passed;
  const cx = (n, opt) => ({ players: n, exp: new Set(), has: () => false, opt: id => id === opt });
  const sess = (n, opts, rounds) => ({ gameId: "crokinole", players: ["a", "b", "c", "d"].slice(0, n), exp: [], opts: opts || {}, rounds: rounds || [] });
  const rd = sc => ({ scores: sc, flags: {} });
  t("crokinole: two players or two pairs; partners sit opposite (seats 1 and 3, 2 and 4)", () => {
    assert.deepStrictEqual([...K.players.only], [2, 4]);
    assert.strictEqual(JSON.stringify(BH.sidesOf(sess(4))), JSON.stringify([["a", "c"], ["b", "d"]]));
    assert.strictEqual(JSON.stringify(BH.sidesOf(sess(2))), JSON.stringify([["a"], ["b"]]));
    assert.ok(BH.isTeamGame(sess(4)) && !BH.isTeamGame(sess(2)));
  });
  t("crokinole: discs — two at home 12 each (Russian rules, CC), in a tournament and «до 9» 8 each (NCA, WCC); a pair 6 each", () => {
    for (const o of [undefined, "t50", "t200"]) assert.strictEqual(K.sideScore.discs(cx(2, o)), 12, "home: " + o);
    for (const o of ["tour", "race9"]) assert.strictEqual(K.sideScore.discs(cx(2, o)), 8, o);
    for (const o of [undefined, "tour", "race9"]) assert.strictEqual(K.sideScore.discs(cx(4, o)), 12, "a side of two: 6 + 6");
    assert.ok(!K.options.some(o => o.id === "nca8" || o.id === "race11"), "no 8-disc switch, no «до 11» — in no source");
  });
  t("crokinole: zones 20 / 15 / 10 / 5; the round — the difference to the better (Russian rules: 60 against 35 — 25)", () => {
    assert.strictEqual(K.sideScore.zones.map(z => z.z).join(","), "20,15,10,5");
    assert.strictEqual(JSON.stringify(K.sideScore.settle([60, 35], cx(2))), JSON.stringify([25, 0]));
    assert.strictEqual(JSON.stringify(K.sideScore.settle([35, 60], cx(2))), JSON.stringify([0, 25]));
    assert.strictEqual(JSON.stringify(K.sideScore.settle([40, 40], cx(2))), JSON.stringify([0, 0]), "equal — nobody scores");
  });
  t("crokinole: tournament (NCA) and Race to 9 — 2 for the round won, 1 each for a tie", () => {
    for (const o of ["tour", "race9"]) {
      assert.strictEqual(JSON.stringify(K.sideScore.settle([60, 35], cx(2, o))), JSON.stringify([2, 0]), o);
      assert.strictEqual(JSON.stringify(K.sideScore.settle([40, 40], cx(2, o))), JSON.stringify([1, 1]), o);
    }
  });
  t("crokinole: the end — 100 (or 50, 200) points; 4 rounds in a tournament; 9 round points", () => {
    assert.strictEqual(BH.targetOf(K, cx(2)), 100); assert.strictEqual(BH.targetOf(K, cx(2, "t50")), 50); assert.strictEqual(BH.targetOf(K, cx(2, "t200")), 200);
    assert.strictEqual(BH.targetOf(K, cx(2, "race9")), 9);
    assert.strictEqual(BH.targetOf(K, cx(2, "tour")), null); assert.strictEqual(BH.roundsOf(K, cx(2, "tour")), 4);
    let e = BH.checkEnd(sess(2, {}, [rd({ a: 60, b: 0 }), rd({ a: 0, b: 30 })])); assert.strictEqual(e.over, false);
    e = BH.checkEnd(sess(2, {}, [rd({ a: 60, b: 0 }), rd({ a: 40, b: 0 })])); assert.ok(e.over && !e.tie && e.winners.join() === "a", "100 or more wins (Russian rules)");
    const t4 = [rd({ a: 2, b: 0 }), rd({ a: 0, b: 2 }), rd({ a: 1, b: 1 }), rd({ a: 2, b: 0 })];
    assert.strictEqual(BH.checkEnd(sess(2, { tour: true }, t4.slice(0, 3))).over, false, "not before 4 rounds");
    e = BH.checkEnd(sess(2, { tour: true }, t4)); assert.ok(e.over && e.winners.join() === "a");
    e = BH.checkEnd(sess(2, { tour: true }, [rd({ a: 2, b: 0 }), rd({ a: 0, b: 2 }), rd({ a: 1, b: 1 }), rd({ a: 1, b: 1 })])); assert.ok(e.over && e.tie, "equal after 4 — the app asks for another round");
    e = BH.checkEnd(sess(2, { race9: true }, [rd({ a: 2, b: 0 }), rd({ a: 2, b: 0 }), rd({ a: 2, b: 0 }), rd({ a: 2, b: 0 }), rd({ a: 1, b: 1 })])); assert.ok(e.over && e.winners.join() === "a", "9 round points");
    // a tie: NCA — a draw, Crokinole Canada and the WCC — one more round; a race has no rule for it
    assert.ok(/NCA/.test(K.scoring.tieNote(cx(2, "tour"))) && /Crokinole Canada/.test(K.scoring.tieNote(cx(2, "tour"))), "tie note names both rules");
    assert.ok(/нет/.test(K.scoring.tieNote(cx(2, "race9"))) && !/Crokinole Canada/.test(K.scoring.tieNote(cx(2, "race9"))), "race: no rule");
  });
  t("crokinole: a pair wins together — no tie between partners", () => {
    const e = BH.checkEnd(sess(4, {}, [rd({ a: 100, c: 100, b: 0, d: 0 })]));
    assert.ok(e.over && !e.tie && e.winners.sort().join() === "a,c");
  });
  t("crokinole: the discs counted by zones are kept with the round", () => {
    BH.replaceFromSync({ players: [{ id: "a", name: "А" }, { id: "b", name: "Б" }], places: [], placesTouched: true,
      sessions: [{ id: "k1", gameId: "crokinole", players: ["a", "b"], status: "playing", rounds: [{ scores: { a: 25, b: 0 }, detail: { a: { sel: { picks: {}, flags: {}, counts: { 20: 1, 15: 2, x: 3 } }, manual: null } } }] }] });
    assert.strictEqual(JSON.stringify(BH.state.sessions[0].rounds[0].detail.a.sel.counts), JSON.stringify({ 15: 2, 20: 1 }), "zones kept, nonsense dropped");
  });
  t("crokinole: rules, groups, questions refer to real sections; pages of the Russian rules 2–4", () => {
    const ids = new Set(K.rules.map(r => r.id));
    for (const gr of K.ruleGroups) for (const id of gr.ids) assert.ok(ids.has(id), "group " + id);
    for (const gr of K.faqGroups) for (const id of gr.refs) assert.ok(ids.has(id), "faq group " + id);
    for (const f of K.faq) assert.ok(ids.has(f.ref), "faq ref " + f.ref);
    assert.ok(K.rules.every(r => r.page >= 2 && r.page <= 4));
    const grouped = new Set(K.ruleGroups.flatMap(gr => gr.ids)); for (const id of ids) assert.ok(grouped.has(id), "rule in a group: " + id);
  });
  console.log(`crokinole: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // Coconuts («Кокосики»): the Russian rules of Choo Choo Games, the English rules of Mayday Games (docs/rules-check.md)
  const C = BH.game("coconuts"), before = passed;
  const cx = n => ({ players: n, exp: new Set(), has: () => false, opt: () => false });
  const steps = n => BH.setupSteps({ gameId: "coconuts", players: ["a", "b", "c", "d"].slice(0, n), exp: [], opts: {} });
  t("coconuts: 2–4 players; a race without rounds — the order of seats does not matter", () => {
    assert.strictEqual(C.players.min, 2); assert.strictEqual(C.players.max, 4);
    assert.ok(BH.isRace(C) && !BH.isCoop(C) && !BH.isEndScored(C)); assert.strictEqual(C.rounds.leader, false);
    // the rules: the youngest starts — picked by hand on the wheel screen, or the wheel for those who want it
    assert.ok(C.first && /младший/.test(C.first.hint));
  });
  t("coconuts: each takes a launcher, a board, 2 magic cards and 8 coconuts", () => {
    const k = steps(2).find(st => st.id === "kit").text; assert.ok(k.includes("*2* волшебные карты") && k.includes("*8* кокосов"));
  });
  t("coconuts: the cups — a square for 2 or 4 (corners yellow in red, centre yellow in yellow), a triangle for 3", () => {
    for (const n of [2, 4]) { const ids = steps(n).map(st => st.id); assert.ok(ids.includes("cups4") && !ids.includes("cups3"), n); }
    const ids3 = steps(3).map(st => st.id); assert.ok(ids3.includes("cups3") && !ids3.includes("cups4"));
    // all 14 cups (10 yellow, 4 red) are used: the square — 4 corners of 2, the centre of 2, 4 edges of 1; the triangle — 4 places of 2, 6 of 1
    assert.strictEqual(4 * 2 + 2 + 4 * 1, 14); assert.strictEqual(4 * 2 + 6 * 1, 14); assert.strictEqual(1 + 2 + 3 + 4, 10);
    assert.ok(steps(2).find(st => st.id === "cups4").text.includes("*14*") && steps(3).find(st => st.id === "cups3").text.includes("*14*"));
  });
  t("coconuts: the end — a pyramid of 6 wins; otherwise the most coconuts, equal — who shot last", () => {
    assert.strictEqual(C.scoring.goal, 6);
    let r = BH.raceResult(["a", "b", "c"], { a: 5, b: 9, c: 3 }); assert.deepStrictEqual([...r.top], ["b"]); assert.strictEqual(r.best, 9);
    r = BH.raceResult(["a", "b", "c"], { a: 7, b: 7, c: 2 }); assert.deepStrictEqual([...r.top], ["a", "b"], "a tie — the app asks who shot last");
    assert.ok(/последним/.test(C.scoring.tieNote));
    // a game written down afterwards: 6 cups — the pyramid; otherwise the most coconuts; nothing typed — no winner found
    let w = BH.raceWinner(C, ["a", "b", "c"], { a: 6, b: 4, c: 2 }, { a: 8, b: 9, c: 3 }); assert.ok(w.how === "pyramid" && w.winners.join() === "a", "6 cups win over more coconuts");
    w = BH.raceWinner(C, ["a", "b", "c"], { a: 5, b: 4 }, { a: 8, b: 11, c: 3 }); assert.ok(w.how === "coconuts" && w.winners.join() === "b");
    w = BH.raceWinner(C, ["a", "b"], {}, { a: 7, b: 7 }); assert.strictEqual(w.winners.join(), "a,b", "equal and unknown who shot last — both");
    w = BH.raceWinner(C, ["a", "b"], {}, {}); assert.ok(w.how === null && !w.winners.length);
  });
  t("coconuts: the six magic cards, each with when to play it", () => {
    assert.deepStrictEqual([...C.cards.map(k => k.name)], ["Ещё 1 попытка", "Замри!", "Выстрел вслепую", "Призыв ветра", "В яблочко!", "Дальний выстрел"]);
    assert.ok(C.cards.every(k => /перед своим выстрелом|перед выстрелом другого/.test(k.when)));
    assert.strictEqual(C.cards.filter(k => k.when === "перед своим выстрелом").length, 1, "only «Ещё 1 попытка» is your own");
    assert.ok(C.cards.every(k => k.art.includes("games/coconuts-art/mc-" + k.id + ".webp")), "each card has its picture");
  });
  t("coconuts: how a race ended is kept; nonsense dropped", () => {
    BH.replaceFromSync({ players: [{ id: "a", name: "А" }, { id: "b", name: "Б" }], places: [], placesTouched: true,
      sessions: [{ id: "c1", gameId: "coconuts", players: ["a", "b"], status: "finished", rounds: [], winners: ["b"], race: { how: "coconuts", counts: { a: 4, b: 6.4, z: 3 } } },
        { id: "c2", gameId: "coconuts", players: ["a", "b"], status: "finished", rounds: [], winners: ["a"], race: { how: "pyramid", counts: { a: 9, b: 7 }, cups: { a: 6, b: 3.2, z: 1 } } },
        { id: "c3", gameId: "coconuts", players: ["a", "b"], status: "finished", rounds: [], winners: ["a"], race: { how: "banana" } },
        { id: "c4", gameId: "coconuts", players: ["a", "b"], status: "finished", rounds: [], winners: ["b"], race: { cups: { a: 2, b: 5 } } }] });
    const by = id => BH.state.sessions.find(x => x.id === id);
    assert.strictEqual(JSON.stringify(by("c1").race), JSON.stringify({ how: "coconuts", counts: { a: 4, b: 6 } }));
    assert.strictEqual(JSON.stringify(by("c2").race), JSON.stringify({ how: "pyramid", counts: { a: 9, b: 7 }, cups: { a: 6, b: 3 } }), "old data: cups and coconuts of each");
    assert.strictEqual(by("c3").race, undefined);
    assert.strictEqual(JSON.stringify(by("c4").race), JSON.stringify({ cups: { a: 2, b: 5 } }), "how it ended may be unknown");
    assert.ok(!BH.hasScore(by("c1"), "a"), "a race has no score: the statistics count only wins");
  });
  t("coconuts: rules, groups, questions refer to real sections; pages of the Russian rules 2–4", () => {
    const ids = new Set(C.rules.map(r => r.id));
    for (const gr of C.ruleGroups) for (const id of gr.ids) assert.ok(ids.has(id), "group " + id);
    for (const gr of C.faqGroups) for (const id of gr.refs) assert.ok(ids.has(id), "faq group " + id);
    for (const f of C.faq) { assert.ok(ids.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], "faq src " + f.src); }
    assert.ok(C.rules.every(r => r.page >= 2 && r.page <= 4));
    const grouped = new Set(C.ruleGroups.flatMap(gr => gr.ids)); for (const id of ids) assert.ok(grouped.has(id), "rule in a group: " + id);
  });
  t("coconuts: the words of the turn open their terms; the disputed questions stay; the nested cups — only the top one", () => {
    assert.deepStrictEqual(Object.keys(C.terms).sort(), ["magic", "pyramid", "supply"]);
    const turn = BH.stagesOf(C, cx(3), 1, 8).flatMap(p => p.steps).join(" ");
    for (const id of ["magic", "pyramid", "supply"]) assert.ok(BH.termsIn(turn).includes(id), id);
    assert.ok(BH.termsIn(C.scoring.end(6).join(" ")).includes("pyramid"));
    for (const tm of Object.values(C.terms)) assert.match(tm.page, /^[2-4](–[2-4])?$/);
    assert.ok(steps(4).find(st => st.id === "kit").text.includes("*4* кокоса"), "36 − 4 × 8 = 4 left for four players");
    assert.strictEqual(C.faq.filter(f => f.src === "disputed").length, 3);
    const nested = C.faq.find(f => /вложенную/.test(f.q)); assert.ok(nested && nested.ref === "cups" && /верхнюю/.test(nested.a));
  });
  console.log(`coconuts: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // Gold Fever («Жадюги»): the Russian rules of Стиль Жизни, the English rules for checking (docs/rules-check.md)
  const G = BH.game("goldfever"), before = passed;
  const cx = (n, ...opts) => ({ players: n, exp: new Set(), has: () => false, opt: id => opts.includes(id) });
  const sess = (n, opts) => ({ gameId: "goldfever", players: ["a", "b", "c", "d", "e"].slice(0, n), exp: [], opts: opts || {}, rounds: [] });
  t("goldfever: 2–5 players; a race to 5 nuggets (4 in the quick game); the youngest starts", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 5);
    assert.ok(BH.isRace(G) && !G.scoring.count, "no count: the first to the nuggets wins at once");
    assert.strictEqual(BH.raceGoal(G, sess(3)), 5); assert.strictEqual(BH.raceGoal(G, sess(3, { fast: true })), 4);
    assert.ok(G.first && /младший/.test(G.first.hint) && G.rounds.leader === false);
  });
  t("goldfever: each bag — 5 nuggets, 4 grey, 4 black, 4 white, 1 ruby, 1 emerald; the box holds exactly five bags", () => {
    const bag = BH.setupSteps(sess(3)).find(st => st.id === "bag").text;
    assert.ok(bag.includes("*5* самородков") && bag.includes("*4* серых, чёрных и белых") && bag.includes("*1* рубин") && bag.includes("*1* изумруд"));
    // 25 nuggets, 60 gravel (20 of each colour), 5 rubies, 5 emeralds — five bags at most
    assert.strictEqual(5 * 5, 25); assert.strictEqual(5 * 3 * 4, 60); assert.strictEqual(5 * 4, 20);
    const only = BH.setupSteps(sess(3, { goldOnly: true })).find(st => st.id === "bag").text;
    assert.ok(!only.includes("*1* рубин") && /не нужны/.test(only), "«Только золото»: no rubies or emeralds");
  });
  t("goldfever: what each stone means; «Только золото» leaves out the ruby and the emerald", () => {
    assert.deepStrictEqual([...G.cards.map(k => k.id)], ["gold", "white", "gray", "black", "ruby", "emerald"]);
    assert.deepStrictEqual([...BH.raceCards(G, sess(2, { goldOnly: true })).map(k => k.id)], ["gold", "white", "gray", "black"]);
    const by = id => G.cards.find(k => k.id === id).does;
    assert.ok(/Второй белый/.test(by("white")) && /Второй серый/.test(by("gray")) && /Второй чёрный/.test(by("black")), "a bust is the second gravel of one colour");
    assert.ok(/тебе/.test(by("black")), "the second black: the others give you their gravel");
    assert.ok(/\*2\* камня/.test(by("emerald")) && /Золото!/.test(by("ruby")));
    const rem = G.rounds.reminder(cx(3, "goldOnly")).join(" "); assert.ok(!/[Рр]убин|[Ии]зумруд/.test(rem), "no ruby or emerald without them");
    // the turn says nothing about the stones: each is explained once, on its tile
    assert.ok(!/булыжник одного цвета|Второй|чёрный|лихорадк/i.test(G.rounds.reminder(cx(3)).join(" ")), "the stones are on the tiles only");
    assert.ok(/до рубина/.test(by("ruby")) && /за раз/.test(by("ruby")));
  });
  t("goldfever: the end is kept as «the goal reached»", () => {
    BH.replaceFromSync({ players: [{ id: "a", name: "А" }, { id: "b", name: "Б" }], places: [], placesTouched: true,
      sessions: [{ id: "g1", gameId: "goldfever", players: ["a", "b"], status: "finished", rounds: [], winners: ["a"], race: { how: "goal" } }] });
    assert.strictEqual(JSON.stringify(BH.state.sessions[0].race), JSON.stringify({ how: "goal" }));
    assert.ok(/5 самородков/.test(G.scoring.goalDone(5)) && /4 самородка/.test(G.scoring.goalText(4)));
  });
  t("goldfever: rules, groups, questions refer to real sections; pages of the rules 1–4", () => {
    const ids = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(ids.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(ids.has(id), "faq group " + id);
    for (const f of G.faq) assert.ok(ids.has(f.ref), "faq ref " + f.ref);
    assert.ok(G.rules.every(r => r.page >= 1 && r.page <= 4));
    const grouped = new Set(G.ruleGroups.flatMap(gr => gr.ids)); for (const id of ids) assert.ok(grouped.has(id), "rule in a group: " + id);
  });
  t("goldfever p.3: after the fever the next player goes on; the two stones after an emerald follow the usual rules", () => {
    const q = re => G.faq.find(f => re.test(f.q)), fever = q(/после «золотой лихорадки»/), two = q(/после изумруда среди двух камней/);
    assert.ok(fever && fever.ref === "ruby" && /рубин/.test(fever.a));
    assert.ok(two && two.ref === "emerald");
    assert.ok(/включая вынутые вами до рубина/.test(G.rules.find(r => r.id === "ruby").body));
    assert.ok(/[Ии]зумруд/.test(G.rules.find(r => r.id === "success").body), "the emerald may go to another bag after a success");
    for (const c of [cx(3), cx(3, "goldOnly")]) assert.strictEqual(G.rounds.reminder(c).length, 4);
    assert.ok(/лишние мешочки/.test(BH.setupSteps(sess(3, { goldOnly: true })).find(st => st.id === "bag").text), "fewer than five: the spare bags go to the box");
    assert.ok(!/лишние/.test(BH.setupSteps(sess(5)).find(st => st.id === "bag").text), "five players use every bag");
  });
  console.log(`goldfever: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // «Зоопарк» (Team Zoo, Hobby World): the Russian rules 1.0, the English rules for checking (docs/rules-check.md)
  const G = BH.game("zoo"), before = passed;
  const cx = (n, ...opts) => ({ players: n, exp: new Set(), has: () => false, opt: id => opts.includes(id) });
  const sess = (n, opts) => ({ gameId: "zoo", players: ["a", "b", "c", "d"].slice(0, n), exp: [], opts: opts || {}, rounds: [] });
  t("zoo: 2–4 players (four colour sets); a race to 4 animal cards; whoever last petted an animal starts", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 4);
    assert.ok(BH.isRace(G) && !G.scoring.count, "no count: the first to four cards wins at once");
    assert.strictEqual(BH.raceGoal(G, sess(3)), 4);
    assert.ok(G.first && /гладил зверька/.test(G.first.hint) && G.rounds.leader === false);
  });
  t("zoo: setup — 7 food tiles of one colour face down, the 14 fake tiles in the middle, the deck face down; the box is enough", () => {
    const steps = BH.setupSteps(sess(4)), text = id => { const st = steps.find(x => x.id === id); return st && (typeof st.text === "function" ? st.text(cx(4)) : st.text); };
    assert.ok(text("tiles").includes("*7* жетонов корма *одного цвета*") && /лицом вниз/.test(text("tiles")));
    for (const f of ["трава", "фрукты", "зёрна", "ветки", "мясо", "орехи", "овощи"]) assert.ok(text("tiles").includes(f), f);
    assert.ok(text("table").includes("*14*") && /какаду уберите в коробку/.test(text("table")), "the first game without the cockatoo");
    assert.ok(!steps.some(x => x.id === "cockatoo"));
    const withC = BH.setupSteps(sess(4, { cockatoo: true }));
    const tb = withC.find(x => x.id === "table").text;
    assert.ok(withC.some(x => x.id === "cockatoo") && !/в коробку/.test(typeof tb === "function" ? tb(cx(4, "cockatoo")) : tb));
    // 28 food tiles = 4 sets of 7; a game of 4 ends by the 13th round at the latest: 13 cards of 21, and 12 fake tiles of 14
    // (the 13th round's winner takes the 4th card and the game ends)
    const goal = BH.raceGoal(G, sess(4));
    assert.strictEqual(4 * 7, 28); assert.ok(4 * (goal - 1) + 1 <= 21 && 4 * (goal - 1) <= 14);
    assert.ok(/лицом вниз\* и перемешайте/.test(text("tiles")), "face down first, then shuffle (p. 5)");
    assert.ok(/Прочитайте\* требование/.test(withC.find(x => x.id === "cockatoo").text), "the cockatoo requirement is read out (p. 7)");
    const tiles = G.setup.find(x => x.id === "tiles").text;
    assert.ok(/Жетоны других цветов уберите в коробку/.test(tiles(cx(3))) && /других цветов/.test(tiles(cx(2))) && !/в коробку/.test(tiles(cx(4))),
      "fewer than 4 players: the spare colour sets go back to the box");
  });
  t("zoo: the round — two tiles at once, both must match, «Кормлю!», the winner takes a fake tile and opens the next card", () => {
    const rem = G.rounds.reminder(cx(3)).join(" ");
    assert.ok(/обеими руками \*2\* своих жетона/.test(rem) && /закрой оба/.test(rem) && /«Кормлю!»/.test(rem) && /При ничьей раунд начинают заново/.test(rem));
    // the third stage, a line each: 1 fake tile and a shuffle face down; the others do not shuffle; the winner starts the next round
    const won = BH.stagesOf(G, cx(3), 1, 1).find(x => x.title === "Победитель раунда").steps.map(BH.plainText);
    assert.ok(/добавляет к своим жетонам 1 пустышку и перемешивает все свои жетоны лицом вниз/.test(won[0]), won[0]);
    assert.ok(/Остальные игроки свои жетоны не перемешивают/.test(won[1]) && /становится первым игроком/.test(won[2]));
    assert.ok(BH.termsIn(rem).includes("blank"), "the fake tile is a word to tap");
    assert.strictEqual(rem.split("становится первым игроком").length, 2, "who becomes the first player is said once");
    assert.ok(/^Первый игрок открывает/.test(G.rounds.reminder(cx(3))[0]), "the first player opens the card");
    assert.ok(/Победитель раунда кладёт карту какаду/.test(BH.plainText(G.rounds.reminder(cx(3, "cockatoo")).join(" "))));
    assert.strictEqual(BH.stagesOf(G, cx(3, "cockatoo"), 1, 1).find(x => x.title === "Победитель раунда").steps.length, 4, "at most 4 lines with the cockatoo");
    assert.ok(!/какаду/.test(rem) && /какаду/.test(G.rounds.reminder(cx(3, "cockatoo")).join(" ")), "the cockatoo line only with the cockatoo cards");
  });
  t("zoo: the end is kept as «the goal reached»", () => {
    BH.replaceFromSync({ players: [{ id: "a", name: "А" }, { id: "b", name: "Б" }], places: [], placesTouched: true,
      sessions: [{ id: "z1", gameId: "zoo", players: ["a", "b"], status: "finished", rounds: [], winners: ["b"], race: { how: "goal" } }] });
    assert.strictEqual(JSON.stringify(BH.state.sessions[0].race), JSON.stringify({ how: "goal" }));
    assert.ok(/4 карты животных/.test(G.scoring.goalDone(4)) && /4 карты животных/.test(G.scoring.goalText(4)));
  });
  t("zoo: rules, groups, questions refer to real sections; pages of the rules 1, 5–7", () => {
    const ids = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(ids.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(ids.has(id), "faq group " + id);
    for (const f of G.faq) { assert.ok(ids.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], "faq src " + f.src); }
    assert.ok(G.rules.every(r => [1, 5, 6, 7].includes(r.page)));
    const grouped = G.ruleGroups.flatMap(gr => gr.ids); for (const id of ids) assert.strictEqual(grouped.filter(x => x === id).length, 1, "rule in one group: " + id);
    for (const id of ["goal", "foods", "setup", "search", "feed", "after", "end", "cockatoo"]) assert.ok(G.rules.find(r => r.id === id).art.includes("games/zoo-art/"), "illustration for " + id);
  });
  console.log(`zoo: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // the chances to win a game of scored rounds (app/js/chances.js): replayed from the rounds really played
  const before = passed;
  const P = [{ id: "a", name: "А" }, { id: "b", name: "Б" }, { id: "c", name: "В" }, { id: "d", name: "Г" }];
  const rounds = (n, sc) => Array.from({ length: n }, (_, i) => ({ at: i + 1, scores: typeof sc === "function" ? sc(i) : sc, flags: {} }));
  const load = sessions => BH.replaceFromSync({ players: P, places: [], placesTouched: true, sessions });
  const cur = (gameId, players, rs, opts, extra) => Object.assign({ id: "now", gameId, players, status: "playing", rounds: rs || [], opts: opts || {} }, extra || {});
  const past = (id, gameId, players, rs, opts) => ({ id, gameId, players, status: "finished", rounds: rs, winners: [players[0]], opts: opts || {} });
  const even3 = i => ({ a: [5, 25, 40][i % 3], b: [40, 5, 25][i % 3] });
  t("chances: nothing to say without enough rounds, with one player, or when the game is over", () => {
    load([cur("flip7", ["a", "b"])]);
    assert.strictEqual(BH.chances.of(BH.session("now")), null, "no rounds at all");
    load([past("p1", "flip7", ["a", "b"], rounds(7, { a: 20, b: 20 })), cur("flip7", ["a", "b"])]);
    assert.strictEqual(BH.chances.of(BH.session("now")), null, "7 rounds are not enough, whatever the number of players");
    load([past("p1", "flip7", ["a", "b"], rounds(12, { a: 20, b: 20 })), cur("flip7", ["a"])]);
    assert.strictEqual(BH.chances.of(BH.session("now")), null, "one player");
    load([past("p1", "flip7", ["a", "b"], rounds(12, { a: 20, b: 20 })), cur("flip7", ["a", "b"], rounds(1, { a: 210, b: 10 }))]);
    assert.strictEqual(BH.chances.of(BH.session("now")), null, "someone has reached 200: the game is over");
    // a solo challenge is another game: its rounds do not count
    load([past("p1", "flip7", ["a"], rounds(12, { a: 50 })), cur("flip7", ["a", "b"])]);
    assert.strictEqual(BH.chances.of(BH.session("now")), null);
  });
  t("chances: the one who always scores more is the favourite; equal players are close to even; the same state gives the same numbers", () => {
    load([past("p1", "flip7", ["a", "b", "c"], rounds(10, { a: 40, b: 5, c: 5 })), cur("flip7", ["a", "b", "c"])]);
    const r = BH.chances.of(BH.session("now"));
    assert.strictEqual(r.sides[0].ids[0], "a"); assert.ok(r.sides[0].p > 0.9, "a: " + r.sides[0].p);
    assert.ok(Math.abs(r.sides.reduce((x, y) => x + y.p, 0) + r.tie - 1) < 1e-9, "the chances and the draw add up to 1");
    assert.strictEqual(r.rounds, 10); assert.strictEqual(r.games, 1);
    assert.strictEqual(BH.chances.favourites(r).length, 1);
    load([past("p1", "flip7", ["a", "b"], rounds(12, even3)), cur("flip7", ["a", "b"])]);
    const e = BH.chances.of(BH.session("now"));
    assert.ok(Math.abs(e.sides[0].p - 0.5) < 0.06, "even: " + e.sides[0].p);
    assert.strictEqual(BH.chances.favourites(e).length, 2, "close chances are «about even», not a favourite");
    assert.strictEqual(JSON.stringify(BH.chances.of(BH.session("now"))), JSON.stringify(e), "seeded: no flicker on a redraw");
  });
  t("chances: the points already scored count — far ahead near the end, a sure thing", () => {
    load([past("p1", "flip7", ["a", "b"], rounds(12, even3)), cur("flip7", ["a", "b"], rounds(1, { a: 190, b: 20 }))]);
    const r = BH.chances.of(BH.session("now"));
    assert.strictEqual(r.sides[0].ids[0], "a"); assert.ok(r.sides[0].p > 0.95, "a: " + r.sides[0].p);
  });
  t("chances: a tie at the target plays on until one leads — and while the table plays that extra round, the chances show", () => {
    // both always score the same: every replay that reaches 200 is a tie, played on until the cap — a draw, never half a win
    load([past("p1", "flip7", ["a", "b"], rounds(10, { a: 20, b: 20 })), cur("flip7", ["a", "b"], rounds(9, { a: 20, b: 20 }))]);
    const d = BH.chances.of(BH.session("now"));
    assert.strictEqual(d.tie, 1); assert.strictEqual(d.sides[0].p, 0);
    load([past("p1", "flip7", ["a", "b"], rounds(10, even3)), cur("flip7", ["a", "b"], rounds(1, { a: 205, b: 205 }))]);
    assert.strictEqual(BH.chances.of(BH.session("now")), null, "a tie at 200 not played on yet: the app asks first");
    load([past("p1", "flip7", ["a", "b"], rounds(10, even3)), cur("flip7", ["a", "b"], rounds(1, { a: 205, b: 205 }), {}, { continueTie: 1 })]);
    const r = BH.chances.of(BH.session("now"));
    assert.ok(r && r.tie < 0.2 && r.sides[0].p > 0.4, "«Сыграть ещё раунд»: the extra round decides");
  });
  t("chances: Vengeance's brutal rounds apart from the ordinary ones", () => {
    load([past("p1", "flip7v", ["a", "b"], rounds(12, { a: 30, b: 10 })), cur("flip7v", ["a", "b"], [], { brutal: true })]);
    assert.strictEqual(BH.chances.of(BH.session("now")), null, "no brutal rounds yet");
    load([past("p1", "flip7v", ["a", "b"], rounds(12, { a: 30, b: 10 })), cur("flip7v", ["a", "b"])]);
    assert.strictEqual(BH.chances.of(BH.session("now")).sides[0].ids[0], "a");
  });
  t("chances: Crokinole — the board counts are drawn and the game's rule settles the round; nothing on the board is 0; a number written in counts", () => {
    const det = (ids, cnt, man) => Object.fromEntries(ids.map((id, i) => [id, { sel: cnt[i] ? { picks: {}, flags: {}, counts: cnt[i] } : { picks: {}, flags: {} }, manual: man ? man[i] : null }]));
    const croki = (n, ids, cnt, man) => Array.from({ length: n }, (_, i) => ({ at: i + 1, scores: { [ids[0]]: 2, [ids[1]]: 0 }, flags: {}, detail: det(ids, cnt, man) }));
    // a tournament: after 3 rounds won 2:0 the other side can get 2 at most in the last one — 6 against 2
    load([past("p1", "crokinole", ["a", "b"], croki(5, ["a", "b"], [{ 20: 1, 15: 2 }, { 10: 1 }]), { tour: true }), cur("crokinole", ["a", "b"], croki(3, ["a", "b"], [{ 20: 1, 15: 2 }, { 10: 1 }]), { tour: true })]);
    const r = BH.chances.of(BH.session("now"));
    assert.strictEqual(r.sides[0].ids[0], "a"); assert.strictEqual(r.sides[0].p, 1);
    // the home game (12 discs) has no rounds of its own kind: the tournament's 8-disc rounds do not count
    load([past("p1", "crokinole", ["a", "b"], croki(5, ["a", "b"], [{ 20: 1, 15: 2 }, { 10: 1 }]), { tour: true }), cur("crokinole", ["a", "b"])]);
    assert.strictEqual(BH.chances.of(BH.session("now")), null);
    // b never has a disc on the board (no counts stored): those are rounds of 0 — b has no chance against a's 20s
    load([past("p1", "crokinole", ["a", "b"], croki(10, ["a", "b"], [{ 20: 1 }, null])), cur("crokinole", ["a", "b"])]);
    const z = BH.chances.of(BH.session("now"));
    // (before: b had no rounds of its own and was drawn from a's — about even)
    assert.strictEqual(z.sides[0].ids[0], "a"); assert.ok(z.sides[0].p > 0.99, "a side with nothing on the board scored 0, not «unknown»: " + z.sides[0].p);
    // the numbers written in by hand are the counts
    load([past("p1", "crokinole", ["a", "b"], croki(10, ["a", "b"], [null, null], [5, 60])), cur("crokinole", ["a", "b"])]);
    assert.strictEqual(BH.chances.of(BH.session("now")).sides[0].ids[0], "b");
    // pairs: seats 1 and 3 against 2 and 4
    const pr = n => Array.from({ length: n }, (_, i) => ({ at: i + 1, scores: { a: 10, c: 10, b: 0, d: 0 }, flags: {}, detail: det(["a", "b"], [{ 20: 1 }, { 10: 1 }]) }));
    load([past("p1", "crokinole", ["a", "b", "c", "d"], pr(8)), cur("crokinole", ["a", "b", "c", "d"])]);
    const q = BH.chances.of(BH.session("now"));
    assert.strictEqual(q.sides.length, 2); assert.strictEqual(q.sides[0].ids.join(), "a,c"); assert.ok(q.sides[0].p > 0.9);
  });
  t("chances: a tournament's draw is shown apart, not shared as half a win", () => {
    const det = { a: { sel: { picks: {}, flags: {}, counts: { 15: 1 } }, manual: null }, b: { sel: { picks: {}, flags: {}, counts: { 15: 1 } }, manual: null } };
    load([past("p1", "crokinole", ["a", "b"], Array.from({ length: 8 }, (_, i) => ({ at: i, scores: { a: 1, b: 1 }, flags: {}, detail: det })), { tour: true }), cur("crokinole", ["a", "b"], [], { tour: true })]);
    const r = BH.chances.of(BH.session("now"));
    assert.strictEqual(r.tie, 1, "always equal on the board: every tournament is a draw"); assert.strictEqual(r.sides[0].p, 0);
  });
  t("chances: whole percents that add up to 100; «<1%» and «>99%» at the edges", () => {
    const sum = a => a.reduce((x, v) => x + (parseInt(v.replace(/[<>]/, ""), 10) || 0), 0);
    assert.strictEqual(BH.chances.pcts([0.505, 0.495]).join(), "51%,49%");
    assert.strictEqual(sum(BH.chances.pcts([0.333, 0.333, 0.334])), 100);
    assert.strictEqual(BH.chances.pcts([0.996, 0.004]).join(), ">99%,<1%");
    assert.strictEqual(BH.chances.pcts([1, 0]).join(), "100%,0%");
    assert.strictEqual(BH.chances.pcts([0.414, 0.4, 0.186]).join(), "41%,40%,19%");
  });
  // the favourite by the past results: who beat whom (the Luce model with a pull to the average)
  const fin = (id, gameId, players, winners, extra) => Object.assign({ id, gameId, players, status: "finished", rounds: [], winners, opts: {} }, extra || {});
  t("chances by wins: the one who wins most is the favourite; few games stay close to even; a newcomer is average", () => {
    const g = ["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8"].map((id, i) => fin(id, "goldfever", ["a", "b", "c"], [i < 6 ? "a" : "b"]));
    load(g.concat([cur("goldfever", ["a", "b", "c"])]));
    const r = BH.chances.byWins(BH.session("now"));
    assert.strictEqual(r.kind, "wins"); assert.strictEqual(r.sides[0].ids[0], "a"); assert.ok(r.sides[0].p > 0.5, "a: " + r.sides[0].p);
    assert.strictEqual(r.sides[0].won, 6); assert.strictEqual(r.sides[0].played, 8); assert.strictEqual(r.games, 8);
    assert.ok(r.sides.find(sd => sd.ids[0] === "b").p > r.sides.find(sd => sd.ids[0] === "c").p, "b won twice, c never");
    assert.ok(Math.abs(r.sides.reduce((x, y) => x + y.p, 0) - 1) < 1e-9);
    // three games, one each: about even
    load([fin("p1", "goldfever", ["a", "b", "c"], ["a"]), fin("p2", "goldfever", ["a", "b", "c"], ["b"]), fin("p3", "goldfever", ["a", "b", "c"], ["c"]), cur("goldfever", ["a", "b", "c"])]);
    const e = BH.chances.byWins(BH.session("now"));
    assert.ok(e.sides.every(sd => Math.abs(sd.p - 1 / 3) < 0.01));
    // d has never played: about an average player's share
    load(g.concat([cur("goldfever", ["a", "b", "c", "d"])]));
    const n = BH.chances.byWins(BH.session("now")), d = n.sides.find(sd => sd.ids[0] === "d");
    assert.strictEqual(d.played, 0); assert.ok(d.p > n.sides.find(sd => sd.ids[0] === "c").p && d.p < n.sides.find(sd => sd.ids[0] === "a").p);
  });
  t("chances by wins: beating a strong player counts more than beating a weak one", () => {
    // a always beats c; b beats c once and loses to a; d beats a once
    const g = [fin("p1", "zoo", ["a", "c"], ["a"]), fin("p2", "zoo", ["a", "c"], ["a"]), fin("p3", "zoo", ["a", "c"], ["a"]), fin("p4", "zoo", ["a", "c"], ["a"]),
      fin("p5", "zoo", ["b", "c"], ["b"]), fin("p7", "zoo", ["a", "b"], ["a"]), fin("p6", "zoo", ["d", "a"], ["d"])];
    load(g.concat([cur("zoo", ["b", "d"])]));
    const r = BH.chances.byWins(BH.session("now"));
    assert.strictEqual(r.sides[0].ids[0], "d", "d's one win was over the strong a, b's over the weak c");
  });
  t("chances by wins: not before 3 games with someone of this table; not for pairs; a draw of all says nothing", () => {
    load([fin("p1", "goldfever", ["a", "b"], ["a"]), fin("p2", "goldfever", ["a", "b"], ["a"]), cur("goldfever", ["a", "b"])]);
    assert.strictEqual(BH.chances.byWins(BH.session("now")), null, "two games");
    load([fin("p1", "goldfever", ["a", "b"], ["a"]), fin("p2", "goldfever", ["a", "b"], ["a"]), fin("p3", "goldfever", ["a", "b"], ["a", "b"]), cur("goldfever", ["a", "b"])]);
    assert.strictEqual(BH.chances.byWins(BH.session("now")), null, "the shared win of everyone does not count");
    load([fin("p1", "goldfever", ["c", "d"], ["c"]), fin("p2", "goldfever", ["c", "d"], ["c"]), fin("p3", "goldfever", ["c", "d"], ["c"]), cur("goldfever", ["a", "b"])]);
    assert.strictEqual(BH.chances.byWins(BH.session("now")), null, "nobody of this table played");
    load([1, 2, 3, 4].map(i => fin("p" + i, "crokinole", ["a", "b", "c", "d"], ["a", "c"])).concat([cur("crokinole", ["a", "b", "c", "d"])]));
    assert.strictEqual(BH.chances.byWins(BH.session("now")), null, "pairs");
  });
  t("chances on the play screen: by the points when there are rounds enough; by the wins in a race and before a scored game's first round (old games with final scores only count); settings", () => {
    // old Flip 7 games written down with their final scores only: no rounds, but a winner
    const old = [1, 2, 3, 4].map(i => fin("o" + i, "flip7", ["a", "b"], ["a"], { final: { a: 210, b: 150 } }));
    load(old.concat([cur("flip7", ["a", "b"])]));
    const r = BH.chances.forPlay(BH.session("now"));
    assert.strictEqual(r.kind, "wins"); assert.strictEqual(r.sides[0].ids[0], "a");
    load(old.concat([cur("flip7", ["a", "b"], rounds(1, { a: 10, b: 30 }))]));
    assert.strictEqual(BH.chances.forPlay(BH.session("now")), null, "after the first round the wins say nothing of this game's score");
    load(old.concat([past("p1", "flip7", ["a", "b"], rounds(12, even3)), cur("flip7", ["a", "b"], rounds(1, { a: 10, b: 30 }))]));
    assert.strictEqual(BH.chances.forPlay(BH.session("now")).kind, "score");
    // the settings: off — nothing; a game for small children — only when switched on
    const z = [1, 2, 3].map(i => fin("z" + i, "zoo", ["a", "b"], ["a"]));
    load(z.concat([cur("zoo", ["a", "b"])]));
    assert.strictEqual(BH.chances.forPlay(BH.session("now")), null, "«Зоопарк» is 4+: off by default");
    BH.state.settings.kidsChances = true;
    assert.strictEqual(BH.chances.forPlay(BH.session("now")).kind, "wins");
    BH.state.settings.chances = false;
    assert.strictEqual(BH.chances.forPlay(BH.session("now")), null, "switched off");
    assert.strictEqual(JSON.stringify(BH._normalize({ settings: {} }).settings), JSON.stringify({ theme: "auto", voiceRate: 1, speakAnswers: true, awake: true, chances: true, kidsChances: false }));
  });
  t("chances by wins: a newcomer is not «the favourite» against one who lost; 3:0 is about 75%, not a sure thing", () => {
    load([1, 2, 3].map(i => fin("p" + i, "goldfever", ["b", "c"], ["c"])).concat([cur("goldfever", ["b", "d"])]));
    assert.strictEqual(BH.chances.byWins(BH.session("now")), null, "only b of this table has games");
    load([1, 2, 3].map(i => fin("p" + i, "goldfever", ["a", "b"], ["a"])).concat([cur("goldfever", ["a", "b"])]));
    const r = BH.chances.byWins(BH.session("now"));
    assert.ok(r.sides[0].p > 0.7 && r.sides[0].p < 0.8, "3:0 — " + r.sides[0].p);
  });
  t("chances by wins: a scored game given up before its end does not count; the record shown is of all finished games", () => {
    // three Flip 7 games stopped after a round with a «winner» — not played to 200, no final scores: not counted
    const quit = [1, 2, 3].map(i => fin("q" + i, "flip7", ["a", "b"], ["a"], { rounds: rounds(1, { a: 30, b: 10 }) }));
    load(quit.concat([cur("flip7", ["a", "b"])]));
    assert.strictEqual(BH.chances.byWins(BH.session("now")), null);
    const full = [1, 2, 3].map(i => fin("w" + i, "flip7", ["a", "b"], ["b"], { rounds: rounds(5, { a: 30, b: 45 }) }));
    load(quit.concat(full, [cur("flip7", ["a", "b"])]));
    const r = BH.chances.byWins(BH.session("now"));
    assert.strictEqual(r.sides[0].ids[0], "b", "only the games played to 200 count");
    assert.strictEqual(r.games, 3);
    const a = r.sides.find(sd => sd.ids[0] === "a");
    assert.strictEqual(a.played, 6); assert.strictEqual(a.won, 3, "the record: all 6 finished games, as on the player's card");
  });
  console.log(`chances: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // «Битва игрушек» (Toy Battle): the Russian rules of Choo Choo Games, the English rules, the player aid as on Board Game Arena
  const G = BH.game("toybattle"), before = passed;
  const cx = (...opts) => ({ players: 2, exp: new Set(), has: () => false, opt: id => opts.includes(id) });
  const sess = opts => ({ gameId: "toybattle", players: ["a", "b"], exp: [], opts: opts || {}, rounds: [] });
  t("toybattle: two players; a race won at once by the H.Q. or the medals objective, else the medals counted", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 2);
    assert.ok(BH.isRace(G));
    assert.strictEqual(BH.raceGoals(G, sess()).map(x => x.how).join(), "hq,medals");
    const end = G.scoring.end().join(" ");
    assert.ok(/вражеский штаб\*, сразу побеждает/.test(end) && /цель по наградам\* у своего символа на поле, сразу побеждает/.test(end)
      && /больше|большим числом наград/.test(end) && /проигрывает тот, из-за кого закончилась партия/.test(end));
    assert.ok(/проигрывает/.test(G.scoring.count.tieAsk) && /поровну/.test(G.scoring.count.tieDone));
    assert.strictEqual(G.scoring.count.how, "out"); assert.strictEqual(G.scoring.count.tie, "ender");
  });
  t("toybattle: a tie of the medals — the one who ended the game loses; Coconuts — the one who played last wins", () => {
    assert.strictEqual(BH.raceTieWinner(G.scoring.count, ["a", "b"], "a"), "b");
    assert.strictEqual(BH.raceTieWinner(G.scoring.count, ["a", "b"], null), null);
    assert.strictEqual(BH.raceTieWinner(BH.game("coconuts").scoring.count, ["a", "b"], "a"), "a");
    // how it ended is kept, for every way
    BH.replaceFromSync({ players: [{ id: "a", name: "А" }, { id: "b", name: "Б" }], places: [], placesTouched: true,
      sessions: ["hq", "medals", "out"].map((how, i) => ({ id: "t" + i, gameId: "toybattle", players: ["a", "b"], status: "finished", rounds: [], winners: ["a"], race: how === "out" ? { how, counts: { a: 3, b: 3 } } : { how } })) });
    assert.strictEqual(BH.state.sessions.map(s => s.race.how).join(), "hq,medals,out");
    assert.strictEqual(JSON.stringify(BH.state.sessions[2].race.counts), JSON.stringify({ a: 3, b: 3 }));
  });
  t("toybattle: setup — the board, a medal on each spot, 24 tiles face down with 4 out unseen, the first player 3 and the second 4", () => {
    const steps = BH.setupSteps(sess()), text = id => { const st = steps.find(x => x.id === id); return typeof st.text === "function" ? st.text(cx()) : st.text; };
    assert.strictEqual(steps.map(x => x.id).join(), "terrain,medals,troops,first");
    assert.ok(/«Двор замка»/.test(text("terrain")) && /\*1\* фишку награды/.test(text("medals")));
    assert.ok(/\*24\* жетона/.test(text("troops")) && /Каждый убирает из своего запаса \*4\* случайных жетона в коробку, не глядя/.test(text("troops")), "each player puts 4 away");
    assert.ok(/\*3\* воинов, второй берёт \*4\*/.test(text("first")) && /сброса/.test(text("first")));
    const first = G.setup.find(x => x.id === "first").text;
    assert.ok(!/особые базы/i.test(BH.plainText(first(cx()))) && /Особые базы в этой партии считайте обычными/.test(BH.plainText(first(cx("plain")))), "the first games: the special bases are plain");
  });
  t("toybattle: the turn — one action; 8 on the rack; strictly weaker; connected to your H.Q.; the troop's effect, then the base's", () => {
    const rem = BH.plainText(G.rounds.reminder(cx()).join(" ")), remPlain = BH.plainText(G.rounds.reminder(cx("plain")).join(" "));
    assert.ok(/Выбери одно действие: возьми 2 воинов из запаса или выставь 1 воина/.test(rem) && /не больше 8 воинов/.test(rem) && /возьми только 1/.test(rem));
    assert.ok(/противника слабее/.test(rem) && /от твоего штаба только через базы, занятые тобой/.test(rem) && /базу занимает только верхний воин/.test(rem));
    assert.ok(/Примени эффект выставленного воина; если воин стоит на особой базе, затем примени её эффект/.test(rem) && /ход переходит к противнику/.test(rem));
    assert.ok(/работают как обычные/.test(remPlain) && !/особой базе/.test(remPlain), "the first games: the special bases are plain");
    // every word of the game is marked in the turn itself, with and without the effects of the special bases
    for (const c of [cx(), cx("plain")]) assert.strictEqual([...new Set(BH.termsIn(G.rounds.reminder(c).join(" ")))].sort().join(), "connection,hq,region,special,stack");
  });
  t("toybattle: 8 troops (Кряква the joker, 1–7) and the special bases of 8 boards; without special bases — the troops only", () => {
    const troops = G.cards.filter(k => k.group === "Воины"), bases = G.cards.filter(k => k.group !== "Воины");
    assert.strictEqual(troops.length, 8); assert.strictEqual(bases.length, 8);
    assert.ok(/^Кряква/.test(troops[0].name) && troops.slice(1).every((k, i) => k.name.startsWith(i + 1 + " ·")));
    assert.strictEqual(BH.raceCards(G, sess({ plain: true })).length, 9, "the troops and the Caribbean Sea (its shape is no effect)");
    assert.strictEqual(BH.raceCards(G, sess()).length, 16);
    assert.ok(/строго|любого/.test(troops[0].does) && /связи/.test(G.cards.find(k => k.id === "hook").does));
  });
  t("toybattle: rules, groups, questions refer to real sections; pages of the rules 1–6 or the player aid", () => {
    const ids = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(ids.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(ids.has(id), "faq group " + id);
    for (const f of G.faq) { assert.ok(ids.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], "faq src " + f.src); }
    assert.ok(G.rules.every(r => (Number.isInteger(r.page) && r.page >= 1 && r.page <= 6) || r.page === "памятка"));
    const grouped = G.ruleGroups.flatMap(gr => gr.ids); for (const id of ids) assert.strictEqual(grouped.filter(x => x === id).length, 1, "rule in one group: " + id);
    for (const card of G.cards) assert.ok(/games\/toybattle-art\/(troop|base)-/.test(card.art), "original aid picture for " + card.id);
  });
  console.log(`toybattle: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // «Доббль» (Spot it!): the Russian rules as the ig-store shop gives them (pp. 1–3), the classic English rules
  const G = BH.game("dobble"), before = passed;
  const sess = (opts, rounds) => ({ id: "d1", gameId: "dobble", players: ["a", "b", "c"], exp: [], opts: opts || {}, rounds: rounds || [], status: "playing" });
  const win = (w, mini) => ({ at: 1, scores: { a: w === "a" ? 1 : 0, b: w === "b" ? 1 : 0, c: w === "c" ? 1 : 0 }, flags: {}, detail: {}, mini });
  t("dobble: 2–8 players; a round is one mini-game with one winner; the most mini-games won wins (p. 1, the English rules)", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 8);
    assert.ok(BH.isPick(G) && G.rounds.leader === false, "everyone plays at once: nobody leads a round");
    const e = BH.checkEnd(sess({ five: true }, ["a", "b", "a", "c", "a"].map(w => win(w))));
    assert.ok(e.over && !e.tie); assert.deepStrictEqual([...e.winners], ["a"]);
    assert.ok(!BH.checkEnd(sess({ five: true }, ["a", "b", "a", "c"].map(w => win(w)))).over, "five mini-games, then the result");
    assert.ok(BH.checkEnd(sess({ five: true }, ["a", "b", "a", "b", "c"].map(w => win(w)))).tie, "equal wins — the app asks: one more or a tie");
    assert.ok(!BH.checkEnd(sess({}, ["a", "a", "a", "a", "a", "a"].map(w => win(w)))).over, "without the five — as long as you like");
    assert.ok(G.options.find(o => o.id === "five").default, "the five by default");
  });
  t("dobble: one mini-game by default — the winner by its goal, a tie asks who won the duel; kept as a finished game with the cards", () => {
    const one = G.options.find(o => o.id === "single");
    assert.ok(one && one.default, "one mini-game by default");
    const ctx = opts => BH.ctxOf(sess(opts));
    assert.ok(BH.isOne(G, ctx({ single: true })) && !BH.isOne(G, ctx({ five: true })), "an old game without the option stays a game of several");
    assert.ok(!BH.gameOptions(G, ctx({ single: true })).some(o => o.id === "five"), "the five only for several mini-games");
    assert.strictEqual(BH.roundsOf(G, ctx({ single: true, five: true })), null);
    const P = ["a", "b", "c"];
    assert.deepStrictEqual([...BH.oneResult(G, "tower", P, { a: 22, b: 23, c: 10 }).top], ["b"], "the Tower: the most cards");
    assert.deepStrictEqual([...BH.oneResult(G, "triplets", P, { a: 12, b: 9, c: 3 }).top], ["a"], "the Triplets: the most cards");
    assert.deepStrictEqual([...BH.oneResult(G, "gift", P, { a: 22, b: 23, c: 30 }).top], ["a"], "the Gift: the fewest cards");
    assert.deepStrictEqual([...BH.oneResult(G, "well", P, { a: 0, b: 0, c: 7 }).top], ["a", "b"], "the Well: rid of the cards — who was first is asked");
    assert.ok(/кончилась первой/.test(BH.miniOf(G, "well").tieAsk));
    assert.strictEqual(BH.oneResult(G, "tower", P, { a: 22, b: 23 }).top.length, 0, "not all typed — no winner yet");
    assert.ok(/дуэль/.test(G.scoring.one.duel) && /Горячей картошки/.test(G.scoring.one.tieHint) && !/выиграл раунд/.test(G.scoring.one.potato), "three or more: a round of Hot Potato names only a loser — the app asks whom to write down");
    for (const k of G.cards) assert.ok(["most", "fewest"].includes(k.goal) && k.count, k.id + ": goal and what to count");
    BH.replaceFromSync({ players: [{ id: "a", name: "А" }, { id: "b", name: "Б" }], places: [], placesTouched: true,
      sessions: [{ id: "g1", gameId: "dobble", players: ["a", "b"], status: "finished", created: 5, rounds: [], opts: { single: true }, mini: "gift", final: { a: 22, b: 23 }, winners: ["a"] },
        { id: "g2", gameId: "dobble", players: ["a", "b"], status: "finished", created: 6, rounds: [], opts: { single: true }, mini: "bad id!", final: { a: 1, b: 2 }, winners: ["b"] }] });
    const g1 = BH.session("g1");
    assert.strictEqual(g1.mini, "gift"); assert.strictEqual(BH.session("g2").mini, undefined);
    assert.ok(BH.lowerWinsOf(g1), "the Gift: the fewest first");
    assert.deepStrictEqual([...BH.standings(g1).map(x => x.id)], ["a", "b"]);
    const duel = { id: "g3", gameId: "dobble", players: ["a", "b"], status: "finished", rounds: [], opts: { single: true }, mini: "tower", final: { a: 23, b: 23 }, winners: ["b"] };
    assert.deepStrictEqual([...BH.standings(duel).map(x => x.id + x.place)], ["b1", "a2"], "equal cards: the winner of the duel first and alone in first place");
    const rec = BH.gameStats("dobble", [duel]).minis; assert.strictEqual(rec[0].id, "b", "equal cards: the record is the winner's");
    const gs = BH.gameStats("dobble", [g1]);
    assert.strictEqual(gs.bestScore, null, "the cards of different mini-games are not compared");
    assert.strictEqual(gs.players.find(x => x.id === "a").wins, 1);
  });
  t("dobble: the five mini-games as tiles with the book's goal — more cards, rid of the cards, fewer cards", () => {
    assert.deepStrictEqual([...G.cards.map(k => k.id)], ["tower", "well", "potato", "gift", "triplets"], "the order of the box's book: the Gift 4th, the Triplets 5th");
    const by = id => G.cards.find(k => k.id === id);
    assert.ok(/больше всех/.test(by("tower").does) && by("tower").goal === "most", "the Tower: the most cards");
    assert.ok(/меньше всех/.test(by("gift").does) && by("gift").goal === "fewest" && /\*соперника\*/.test(by("gift").does), "the Gift: on an opponent's card, the fewest cards (the box's book)");
    assert.ok(/\*трёх\*/.test(by("triplets").does) && /9 верхних карточек/.test(by("triplets").when) && by("triplets").goal === "most", "the Triplets: three cards, nine on the table, the most cards (the box's book)");
    assert.ok(!JSON.stringify(G).includes("Собери их все"), "«Собери их все» is not in this box");
    assert.ok(/больше всех/.test(by("potato").does) && /меньше всех/.test(by("potato").does) && /не меньше пяти/.test(by("potato").note), "Hot Potato: the most cards lose, the fewest marked the winner (BGA); at least 5 rounds (English rules)");
    assert.ok(/\*последним\*/.test(by("well").does) && /\*первым\*/.test(by("well").does) && /Board Game Arena/.test(by("well").note), "the Well: the last one rid of the cards loses (p. 1); the first one is marked the winner (BGA)");
    for (const k of G.cards) {
      const src = k.art.match(/src="([^"]+)"/);
      assert.ok(src && fs.existsSync(path.join(__dirname, "../app", src[1])) && k.when, "bundled illustration and setup: " + k.id);
    }
    for (const k of G.cards) assert.ok(G.rules.some(r => r.id === k.id), k.id + " has its rule");
  });
  t("dobble: ties — a duel, three or more a round of Hot Potato; two calling at once — the first to take or place a card", () => {
    assert.ok(/дуэль/.test(G.scoring.pickHint) && /Горячей картошки/.test(G.scoring.pickHint));
    assert.ok(G.rounds.reminder.some(l => /первым \*взял или положил\*/.test(l)));
    assert.ok(/в правилах не сказано/.test(G.scoring.tieNote), "a tie of the game itself is not in the rules");
  });
  t("dobble: a round is called «мини-игра» on the screens; the store keeps which mini-game a round was", () => {
    const W = BH.roundW(G); assert.strictEqual(W.acc, "мини-игру"); assert.strictEqual(W.tab, "История"); assert.strictEqual(BH.roundW(BH.game("flip7")).acc, "раунд");
    BH.replaceFromSync({ players: [{ id: "a", name: "А" }, { id: "b", name: "Б" }], places: [], placesTouched: true,
      sessions: [{ id: "d9", gameId: "dobble", players: ["a", "b"], status: "playing", rounds: [{ at: 1, scores: { a: 1, b: 0 }, mini: "well" }, { at: 2, scores: { a: 0, b: 1 }, mini: "bad id!" }], winners: [] }] });
    const rs = BH.session("d9").rounds; assert.strictEqual(rs[0].mini, "well"); assert.strictEqual(rs[1].mini, undefined);
  });
  t("dobble: rules, groups, questions refer to real sections; pages of the Russian rules 1–3", () => {
    for (const f of G.faq) { assert.ok(G.rules.some(r => r.id === f.ref), f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], f.src); }
    const ids = G.ruleGroups.flatMap(grp => grp.ids);
    for (const r of G.rules) assert.strictEqual(ids.filter(x => x === r.id).length, 1, r.id);
    for (const r of G.rules) if (r.page !== undefined) assert.ok(r.page >= 1 && r.page <= 3, r.id);
    for (const grp of G.faqGroups) for (const r of grp.refs) assert.ok(G.rules.some(x => x.id === r), r);
  });
  console.log(`dobble: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}

{
  const G = BH.game("ribbit"), before = passed;
  const session = { id: "ribbit1", gameId: G.id, players: ["a", "b"], exp: [], opts: {}, rounds: [] };
  t("ribbit: 2–5 players, five turtles start separately, secret colors by default", () => {
    assert.strictEqual(G.players.min, 2);
    assert.strictEqual(G.players.max, 5);
    assert.strictEqual(G.options[0].default, false);
    const setup = BH.setupSteps(session);
    assert.match(setup[0].text, /пять.*по отдельности/);
    assert.match(setup[1].text, /втайне/);
    assert.match(BH.setupSteps({ ...session, opts: { openColors: true } })[1].text, /лицом вверх/);
    assert.match(setup[2].text, /пять.*карт/);
    assert.match(G.first.hint, /самый младший/);
  });
  t("ribbit: the card aid has three colored and four multicolored effects", () => {
    const cards = BH.raceCards(G, session);
    assert.deepStrictEqual(Array.from(cards, c => c.id), ["plus", "double", "minus", "any-plus", "any-minus", "last", "last-double"]);
    assert.match(cards.find(c => c.id === "any-minus").does, /ушла со старта/);
    assert.match(cards.find(c => c.id === "last-double").does, /два.*деления/);
    assert.ok(BH.searchRules(G, "кто выигрывает в башне?").some(hit => hit.id === "finish"));
  });
  t("ribbit: one race winner recorded without points; unowned turtles are ignored in the ranking", () => {
    assert.ok(BH.isRace(G));
    assert.strictEqual(BH.raceGoals(G, session).length, 1);
    const goal = BH.raceGoals(G, session)[0];
    assert.match(goal.text, /черепах игроков.*ниже/);
    assert.match(G.scoring.end().join(" "), /любая.*Ничейные/);
    const stored = BH._normalize({ players: [{ id: "a", name: "Аня" }, { id: "b", name: "Борис" }],
      sessions: [{ ...session, status: "finished", winners: ["b"], race: { how: goal.how } }] }).sessions[0];
    assert.strictEqual(stored.race.how, "goal");
    assert.deepStrictEqual(Array.from(stored.winners), ["b"]);
    assert.ok(!BH.hasScore(stored, "b"));
  });
  t("ribbit: the start is the exception to stacking; drawing refers to page two", () => {
    const stages = BH.stagesOf(G, BH.ctxOf(session), 1, 1);
    assert.deepStrictEqual([...stages.map(p => p.title)], ["Карта", "Движение", "Добор"]);
    assert.match(stages.flatMap(p => p.steps).join(" "), /На старте черепахи на других не залезают/);
    // five players: every token is taken, nothing goes back to the box
    for (const openColors of [false, true]) {
      const five = BH.setupSteps({ ...session, players: ["a", "b", "c", "d", "e"], opts: { openColors } });
      assert.ok(!/коробку|лишние|Оставшиеся жетоны/i.test(five.find(st => st.id === "tokens").text), "five players: no spare tokens");
    }
    const rule = id => G.rules.find(r => r.id === id).body;
    assert.match(rule("stack"), /башня, книга не уточняет/);   // a tower stepping back onto the start: the book is silent, the app does not invent
    assert.match(rule("stack"), /под ней остаются/);
    assert.match(rule("turn"), /даже если это не ваша черепаха/);
    assert.match(rule("turn"), /пропустите ход/);
    assert.match(rule("finish"), /прошла бы дальше, остановите её там/);
    assert.match(BH.raceCards(G, session).find(c => c.id === "minus").does, /на старте, эту карту играть нельзя/);
    // one concept — one word, as in the book: «забег», «ничейная», «последняя»
    const texts = JSON.stringify([G.tagline, BH.setupSteps(session), BH.setupSteps({ ...session, opts: { openColors: true } }), G.rounds, G.rules, G.faq, G.scoring.end(), Array.from(BH.raceCards(G, session), c => [c.name, c.does])]);
    assert.ok(!/без хозяина|[Гг]онк|[Оо]тставш|[Оо]тстающ/.test(texts.replace(/keys":"[^"]*"/g, "")), "one word: «ничейная», «забег», «последняя»");
    const draw = G.rules.find(rule => rule.id === "draw");
    assert.strictEqual(draw.page, 2);
    assert.match(draw.body, /доберите одну карту/);
    assert.ok(G.faq.some(question => question.ref === draw.id && question.q.includes("колода")));
  });
  console.log(`ribbit: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // «Большая бродилка»: «Свод законов» (p. 1 laws, p. 2 squares), the board texts, the expansion box
  const G = BH.game("bigwalk"), before = passed;
  const base = { id: "bw1", gameId: G.id, players: ["a", "b", "c"], exp: [], opts: {}, rounds: [] };
  const withExp = { ...base, exp: ["more"] }, withAb = { ...withExp, opts: { abilities: true } };
  const rule = id => G.rules.find(r => r.id === id);
  t("bigwalk: 2–5 players; the mini-expansion is on by default, abilities are an option of it, off by default", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 5);
    assert.strictEqual(JSON.stringify(G.expansions.map(e => [e.id, e.default])), JSON.stringify([["more", true]]));
    assert.strictEqual(BH.gameOptions(G, BH.ctxOf(base)).length, 0, "no abilities without the expansion");
    const o = BH.gameOptions(G, BH.ctxOf(withExp)); assert.strictEqual(o.length, 1); assert.strictEqual(o[0].default, false);
  });
  t("bigwalk: setup — three decks, figures on the start, 10 coins each; the expansion cards and abilities only when chosen", () => {
    const ids = s => BH.setupSteps(s).map(x => x.id);
    assert.strictEqual(JSON.stringify(ids(base)), JSON.stringify(["decks", "heroes", "coins"]));
    assert.strictEqual(JSON.stringify(ids(withExp)), JSON.stringify(["decks", "heroes", "coins"]));
    assert.strictEqual(JSON.stringify(ids(withAb)), JSON.stringify(["decks", "heroes", "coins", "abilities"]));
    assert.strictEqual(JSON.stringify(ids({ ...base, opts: { abilities: true } })), JSON.stringify(["decks", "heroes", "coins"]), "an option left from the expansion does nothing without it");
    const step = (s, id) => BH.setupSteps(s).find(x => x.id === id).text;
    assert.match(step(base, "decks"), /«Хорошо\/Плохо».*«Лавка Джо».*«Та-Дам!»/);
    assert.ok(!/дополнения/.test(step(base, "decks"))); assert.match(step(withExp, "decks"), /карты дополнения/);
    assert.match(step(base, "heroes"), /«Старт»/); assert.match(step(base, "coins"), /\*10\* монет/);
    assert.match(step(withAb, "abilities"), /«Правила»/);
  });
  t("bigwalk: the turn — dice by the colour of the square, the square before the cards, forward only, three shop cards", () => {
    const rem = G.rounds.reminder(BH.ctxOf(base)).join(" ");
    assert.match(rem, /Светлая — \*один\*.*Серая — \*два\*, выбери один.*Тёмная — \*два\*, иди на сумму/);
    assert.match(rem, /велит клетка под фишкой, \*потом\* — карты/);
    assert.match(rem, /\*вперёд\* в свой ход/);
    assert.match(rem, /не больше \*трёх\*/);
    assert.match(rem, /нужна \*6\*/);
    assert.ok(!/способность/.test(rem)); assert.match(G.rounds.reminder(BH.ctxOf(withAb)).join(" "), /способность/);
  });
  t("bigwalk: two ways to win at once — the safe or a 6 in the mine; a race without points", () => {
    assert.ok(BH.isRace(G));
    assert.strictEqual(JSON.stringify(BH.raceGoals(G, base).map(x => x.how)), JSON.stringify(["safe", "mine"]));
    const stored = BH._normalize({ players: [{ id: "a", name: "Аня" }, { id: "b", name: "Боря" }, { id: "c", name: "Вика" }],
      sessions: [{ ...withExp, status: "finished", winners: ["c"], race: { how: "mine" } }] }).sessions[0];
    assert.strictEqual(stored.race.how, "mine"); assert.strictEqual(JSON.stringify(Array.from(stored.winners)), JSON.stringify(["c"])); assert.ok(!BH.hasScore(stored, "c"));
    assert.match(G.scoring.end().join(" "), /\*Финиш-сейф\* вскрыт.*\*6\* в шахте/);
  });
  t("bigwalk: the squares say what the list and the board say", () => {
    const sq = id => G.cards.find(k => k.id === id).does;
    assert.strictEqual(G.cards.length, 17);
    assert.match(sq("safe"), /\*один\* кубик.*\*6\*.*\*5\* монет.*1.*\*10\*.*2/s);
    assert.match(sq("mine"), /\*1\* — пропусти.*\*2–5\* — получи \*10\*.*\*6\* — сразу \*победа\*/s);
    assert.match(sq("shop"), /\*две\* карты.*\*одну\*.*\*5\* монет.*сбрось/s);
    assert.match(sq("portal"), /\*того же цвета\*.*позади/s);
    assert.match(sq("tadam"), /\*самую левую\*.*вправо.*за край/s);
    assert.match(sq("colors"), /\*ничего\*.*Пустыми они не считаются/s);
    assert.match(sq("gum"), /\*сразу\* останавливаешься.*\*нельзя\* сдвинуть.*финиш-сейф/s);
    assert.match(sq("fight"), /прибавляет \*2\*.*\*10\* монет.*\*одну\* «Лавку Джо».*\*10\* клеток назад.*Ничья/s);
    assert.match(sq("tornado"), /\*10\* монет/); assert.match(sq("bike"), /\*10\* клеток вперёд/); assert.match(sq("luck"), /\*три\* раза.*\*сумму\*/s);
    assert.match(sq("spread"), /\*«Хорошо»\*.*Остальные игроки тащат по одной карте \*«Плохо»\*/s);
  });
  t("bigwalk: the laws are on page 1, the squares on page 2; the board texts have no page; search and faq hold together", () => {
    for (const id of ["turn", "cards", "order", "coins"]) assert.strictEqual(rule(id).page, 1, id);
    assert.strictEqual(rule("cells").page, 2);
    for (const id of ["goal", "setup", "dice", "board", "finish", "expansion"]) assert.ok(!rule(id).page, id);
    assert.match(rule("coins").body, /не хватает.*всё, что есть.*ничего не платите/s);
    assert.match(rule("order").body, /никто из них не считается/);
    assert.match(rule("cards").body, /как говорит карта/);
    assert.ok(BH.searchRules(G, "можно ли проскочить жвачку?").slice(0, 3).some(h => /жвачк/i.test(h.title + (h.q || ""))));
    for (const q of G.faq) if (q.ref) assert.ok(rule(q.ref), q.ref);
    for (const q of G.faq) if (q.src) assert.ok(BH.FAQ_SRC[q.src], q.src);
    const ids = G.ruleGroups.flatMap(gr => gr.ids); for (const r of G.rules) assert.strictEqual(ids.filter(x => x === r.id).length, 1, r.id);
    assert.strictEqual(ids.length, G.rules.length);
    // Turn order is unspecified; the publisher has clarified the persistent +1 bonus.
    assert.match(G.first.hint, /не сказано/); assert.ok(!/часовой/.test(G.first.hint), "the direction of play is not in the sources");
    assert.ok(G.faq.find(q => /7 или 8/.test(q.q) && q.src === "disputed"), "a result above 6 at the safe is marked disputed");
    const cube = G.faq.find(q => /Действует ли.*шахте/.test(q.q));
    assert.ok(cube && !cube.src, "publisher resolved the +1 question");
    assert.match(cube.a, /постоянно.*любому броску.*шахту.*сейф.*к сумме, а не к каждому/s);
  });
  t("bigwalk: every stage of the turn has its picture; spare heroes go back to the box", () => {
    const stages = BH.stagesOf(G, BH.ctxOf(withAb), 1, 1);
    assert.deepStrictEqual([...stages.map(p => p.short || p.title)], ["Бросок", "Клетка", "Лавки"]);
    assert.deepStrictEqual([...stages.map(p => (p.art.match(/bigwalk-art\/([a-z-]+)\.webp/) || [])[1])], ["dice", "portal", "finish"]);
    const heroes = (exp, n) => BH.setupSteps({ ...base, exp, players: ["a", "b", "c", "d", "e"].slice(0, n) }).find(x => x.id === "heroes").text;
    assert.match(heroes(["more"], 5), /в коробку/);   // 7 heroes with the expansion
    assert.ok(!/коробку/.test(heroes([], 5)), "five players take all five heroes of the box");
    assert.match(heroes([], 3), /в коробку/);   // three players of five heroes
  });
  t("bigwalk: in-game texts are neutral — no «-л» forms", () => {
    const texts = [...G.rounds.reminder(BH.ctxOf(withAb)), ...G.cards.map(k => k.does), ...G.scoring.end(), ...BH.raceGoals(G, base).map(x => x.text + " " + x.ask), ...BH.setupSteps(withAb).map(x => x.text)].join(" ");
    const bad = texts.match(/[А-Яа-яё]+(?:ил|ыл|ал|ял|ёл|ел|шёл|лся|лась)(?![А-Яа-яё])/g) || [];
    assert.strictEqual(JSON.stringify(bad.filter(w => !/^(стол|ел|пол|угол|портал)$/i.test(w))), JSON.stringify([]));
  });
  console.log(`bigwalk: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // the home shelf «Давно не играли»: played once, the last game more than a year ago (the app passes 365), the most forgotten first
  const before = passed, day = 864e5, now = Date.UTC(2026, 10, 13);
  t("forgotten games: a rolling span, played at least once, a game still going is not forgotten", () => {
    const ses = [
      { gameId: "zoo", status: "finished", created: now - 200 * day },
      { gameId: "zoo", status: "finished", created: now - 100 * day },
      { gameId: "flip7", status: "finished", created: now - 400 * day },
      { gameId: "faraway", status: "finished", created: now - 30 * day },
      { gameId: "dobble", status: "finished", created: now - 300 * day },
      { gameId: "dobble", status: "playing", created: now - 300 * day },
      { gameId: "nosuchgame", status: "finished", created: now - 500 * day },
    ];
    const f = BH.forgotten(ses, now, 90);
    assert.deepStrictEqual([...f.map(x => x.g.id)], ["flip7", "zoo"], "the oldest first; the last game counts; a game going on now is played");
    assert.strictEqual(f[1].last, now - 100 * day);
    assert.strictEqual(BH.forgotten([{ gameId: "zoo", status: "finished", created: now - 89 * day }], now, 90).length, 0, "89 days is not forgotten yet");
    // fill: fewer forgotten than that — topped up with the next least recently played; more — all the forgotten stay
    assert.strictEqual(BH.forgotten(ses, now, 90, 3).map(x => x.g.id).join(), "flip7,zoo,faraway", "topped up to 3, the oldest first");
    assert.strictEqual(BH.forgotten(ses, now, 90, 10).map(x => x.g.id).join(), "flip7,zoo,faraway", "no more games played than that — all of them, but not the one going on now");
    assert.strictEqual(BH.forgotten(ses, now, 90, 1).map(x => x.g.id).join(), "flip7,zoo", "more forgotten than the fill — all of them");
  });
  t("forgotten games: «N месяцев назад», from a year on — «больше года назад», «больше N лет назад»", () => {
    assert.strictEqual(BH.agoText(now - 100 * day, now), "3 месяца назад");
    assert.strictEqual(BH.agoText(now - 160 * day, now), "5 месяцев назад");
    assert.strictEqual(BH.agoText(now - 400 * day, now), "больше года назад");
    assert.strictEqual(BH.agoText(now - 800 * day, now), "больше 2 лет назад");
    assert.strictEqual(BH.agoText(now - 2000 * day, now), "больше 5 лет назад");
    assert.strictEqual(BH.agoText(now - 10 * day, now), "меньше месяца назад");
  });
  console.log(`forgotten: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // Jackal: Archipelago (2020): the island of all tiles or of the book, 55 tiles of the box, the most coins on the ship wins
  const G = BH.game("jackal"), before = passed;
  const session = { id: "jackal1", gameId: G.id, players: ["a", "b", "c"], exp: [], opts: {}, rounds: [] };
  t("jackal: a big island of all 55 tiles by default; the islands of the book take away mountains, forests and beaches", () => {
    assert.deepStrictEqual([G.players.min, G.players.max], [2, 4]);
    const big = BH.setupSteps(session);
    assert.deepStrictEqual(Array.from(big, x => x.id), ["crews", "island", "ships", "bank"]);
    assert.match(big[1].text, /все 55/);
    const isl = n => BH.setupSteps({ ...session, opts: { ["isl" + n]: true } });
    assert.match(isl(1)[1].text, /\*4\* клетки гор.*\*3\* — леса.*\*2\* — пляжа/);   // p. 5: 4 mountains, 3 forests, 2 beaches
    assert.match(isl(3)[1].text, /\*6\* клеток гор.*\*5\* — леса.*\*4\* — пляжа/);   // p. 14: one more of each for every island added
    assert.match(isl(1)[2].text, /стр\. 5/);
    assert.match(isl(2)[2].text, /стр\. 18/);
    assert.match(G.first.hint, /самый младший/);
  });
  t("jackal: the tile aid is the 2020 box — 55 tiles, coins in 9 chests", () => {
    const cards = BH.raceCards(G, session), n = k => Number(k.tag.split(" ")[0]);
    assert.strictEqual(cards.reduce((a, k) => a + n(k), 0), 55);
    assert.strictEqual(new Set(cards.map(k => k.id)).size, cards.length);
    assert.strictEqual(n(cards.find(k => k.id === "coins")), 9);
    assert.match(cards.find(k => k.id === "coins").does, /\*16\* монет/);
    assert.ok(!cards.some(k => /медвед|банк|пушк|конь/i.test(k.name)), "no bear, bank, cannon or horse in the 2020 box");
    assert.ok(BH.searchRules(G, "можно ли бить пирата с монетой?").some(hit => hit.id === "coin"));
  });
  t("jackal: the five expansions add their tiles to the aid and to the big island", () => {
    assert.deepStrictEqual(Array.from(G.expansions, e => e.id), ["tides", "roger", "friday", "caves", "gunn"]);
    const n = k => Number(k.tag.split(" ")[0]), all = { ...session, exp: ["tides", "roger", "friday", "caves", "gunn"] };
    const per = { tides: 12, roger: 12, friday: 12, caves: 12, gunn: 11 };   // the lists of jackal.su, the reissued expansions
    for (const [id, k] of Object.entries(per)) assert.strictEqual(BH.raceCards(G, { ...session, exp: [id] }).reduce((a, c) => a + n(c), 0), 55 + k, id);
    const cards = BH.raceCards(G, all);
    assert.strictEqual(cards.reduce((a, c) => a + n(c), 0), 114);
    for (const id of ["horse", "gun", "tangled", "wheel", "cave", "cart", "friday", "gunn", "turtle", "palm", "spyglass", "tide"]) assert.ok(cards.some(c => c.id === id), id);
    assert.match(cards.find(c => c.id === "cave").note, /тысячи пещер/);
    assert.match(cards.find(c => c.id === "horse").note, /дополнений.*Роджера.*Пятницы/);
    assert.strictEqual(n(cards.find(c => c.id === "maze")), 11);
    assert.ok(!BH.raceCards(G, session).some(c => c.id === "palm"), "no palm without the Island of Tides");
    assert.match(BH.setupSteps(all)[1].text, /все 114/);
    assert.strictEqual(BH.raceCards(G, { ...all, opts: { isl1: true } }).reduce((a, c) => a + n(c), 0), 55, "an island of the book takes the box's tiles only");
    assert.strictEqual(BH.oneFixed(G).total(BH.ctxOf(all)), null, "the expansions add chests: no check against 16");
  });
  t("jackal: the result is the coins of each; the most wins, equal coins share the win", () => {
    assert.ok(BH.isOne(G, BH.ctxOf(session)), "no option needed for the coins sheet");
    assert.strictEqual(BH.oneFixed(G).goal, "most");
    assert.strictEqual(BH.oneFixed(G).total(BH.ctxOf(session)), 16, "a big island holds all 16 coins");
    assert.strictEqual(BH.oneFixed(G).total(BH.ctxOf({ ...session, opts: { isl2: true } })), null, "an island of the book may lose chests");
    const r = BH.oneResult(G, null, session.players, { a: 5, b: 7, c: 3 });
    assert.deepStrictEqual([r.best, Array.from(r.top)], [7, ["b"]]);
    assert.deepStrictEqual(Array.from(BH.oneResult(G, null, session.players, { a: 6, b: 6, c: 2 }).top), ["a", "b"]);
    assert.strictEqual(BH.oneResult(G, null, session.players, { a: 6, b: 6 }).top.length, 0, "not everyone typed yet");
    const stored = BH._normalize({ players: [{ id: "a", name: "Аня" }, { id: "b", name: "Боря" }, { id: "c", name: "Вика" }],
      sessions: [{ ...session, status: "finished", winners: ["a", "b"], final: { a: 6, b: 6, c: 2 } }] }).sessions[0];
    assert.ok(BH.hasScore(stored, "c"), "the coins are the game's score");
    assert.ok(!stored.mini);
    assert.strictEqual(JSON.stringify(BH.standings(stored).map(x => [x.id, x.place, x.total])), JSON.stringify([["a", 1, 6], ["b", 1, 6], ["c", 3, 2]]));
  });
  t("jackal: the turn follows the book; one word for each thing", () => {
    const rule = id => G.rules.find(r => r.id === id).body;
    assert.match(rule("coin"), /только одну монету/);
    assert.match(rule("coin"), /монета пропадает/);
    assert.match(rule("ship"), /сколько на нём пиратов, или меньше/);
    assert.match(rule("end"), /книга не говорит/);
    assert.match(G.rounds.reminder.join(" "), /Бить можно только с пустыми руками/);
    const stages = BH.stagesOf(G, BH.ctxOf(session), 1, 1);
    assert.deepStrictEqual([...stages.map(p => p.title)], ["Ход", "Монеты", "Бой", "Море"]);
    assert.ok(stages.every(p => p.art), "every stage has its picture");
    // two or three players: the spare pirates and ships go back to the box; four take them all
    assert.match(BH.setupSteps(session)[0].text, /в коробку/);
    assert.ok(!/коробку/.test(BH.setupSteps({ ...session, players: ["a", "b", "c", "d"] })[0].text));
    const texts = JSON.stringify([G.rules, G.faq, G.rounds, Array.from(BH.raceCards(G, session), c => c.does)]).replace(/keys":"[^"]*"/g, "");
    assert.ok(!/золот|тайл|фишк[аи] пират|сокровищ/i.test(texts), "монеты, клетки, пираты — as in the book");
  });
  console.log(`jackal: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // День сырка: the Russian rules of Hobby World, 2 pages (docs/rules-check.md)
  const G = BH.game("cheese"), before = passed;
  const sess = n => ({ gameId: "cheese", players: ["a", "b", "c", "d", "e", "f"].slice(0, n), exp: [], opts: {}, rounds: [] });
  t("cheese p.1: 2–6 players; a race without rounds or points; the youngest starts", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 6);
    assert.ok(BH.isRace(G) && !BH.isCoop(G) && !BH.isEndScored(G)); assert.strictEqual(G.rounds.leader, false);
    assert.ok(G.first && /младший/.test(G.first.hint) && /часовой/.test(G.first.hint));
    assert.strictEqual(G.age, "5+", "the rules: «от 5 лет»");
  });
  t("cheese p.1: the deck — 36 cards, 6 of each number of holes, 18 mice and 18 traps; more holes, more traps", () => {
    const mice = G.cards.map(k => +k.does.match(/\*(\d)\* мыш/)[1]), traps = G.cards.map(k => +k.does.match(/\*(\d)\* мышеловк/)[1]);
    assert.strictEqual(mice.join(), "4,4,3,3,2,2"); assert.strictEqual(traps.join(), "2,2,3,3,4,4");
    assert.strictEqual(mice.reduce((a, b) => a + b) + traps.reduce((a, b) => a + b), 36);
    assert.strictEqual(mice.reduce((a, b) => a + b), 18);
    assert.ok(G.cards.every((k, i) => mice[i] + traps[i] === 6 && k.tag === `${traps[i]} ${BH.plural(traps[i], "мышеловка", "мышеловки", "мышеловок")} из 6`));
    // the most holes one player can have: all the mouse cards
    assert.strictEqual(G.scoring.count.max, 4 * 1 + 4 * 2 + 3 * 3 + 3 * 4 + 2 * 5 + 2 * 6);
  });
  t("cheese p.1: setup — the reserve face down, 6 cards in a row; a discard pile, with 2–3 the top reserve card each turn", () => {
    const steps = n => BH.setupSteps(sess(n));
    assert.ok(steps(4).find(s => s.id === "shuffle").text.includes("*36*"));
    assert.ok(/\*6\*.*кладовка/s.test(steps(4).find(s => s.id === "pantry").text));
    for (const n of [2, 3]) assert.ok(/верхнюю карту резерва/.test(steps(n).find(s => s.id === "discard").text), n);
    for (const n of [4, 6]) assert.ok(!/верхнюю карту резерва/.test(steps(n).find(s => s.id === "discard").text), n);
  });
  t("cheese p.2: the turn — no such card: peek and put back; such a card: take it face up or discard unseen; refill from the reserve", () => {
    const r = n => G.rounds.reminder(BH.ctxOf(sess(n))).join(" ");
    assert.match(r(4), /нет\*.*любую карту кладовки.*посмотри.*то же место/s);
    assert.match(r(4), /есть\*.*\*забрать\* себе или \*удалить\* в сброс/s);
    assert.match(r(4), /лицевой стороной вверх\*, даже если там мышеловка/);
    assert.match(r(4), /\*не глядя\*/);
    assert.match(r(4), /верхнюю карту \*резерва\*/);
    assert.ok(/В конце хода переложи/.test(r(3)) && !/В конце хода переложи/.test(r(4)), "the burnt reserve card only with 2 and 3");
    assert.ok(G.faq.some(f => f.ref === "end" && /мышеловок при этом не учитываются/.test(f.a) && f.src === "disputed"), "trap holes: the book's sentence stands after the tie rule — disputed");
    assert.ok(G.faq.some(f => f.ref === "small" && f.src === "disputed"), "each turn or only after a peek — disputed");
  });
  t("cheese: every stage of the turn has its picture", () => {
    for (const n of [2, 4]) {
      const stages = BH.stagesOf(G, BH.ctxOf(sess(n)), 1, 1);
      assert.deepStrictEqual([...stages.map(p => p.short || p.title)], ["Кубик", "Карта", "Резерв"]);
      assert.deepStrictEqual([...stages.map(p => (p.art.match(/cheese-art\/([a-z-]+)\.webp/) || [])[1])], ["match", "take-discard", "refill"]);
    }
  });
  t("cheese p.2: the end — the third trap puts its player out; the most holes wins, equal — the most mouse cards", () => {
    const C = G.scoring.count;
    assert.ok(Array.isArray(G.scoring.goals) && !BH.raceGoals(G, sess(3)).length, "no win at once: the end is always a count");
    assert.strictEqual(C.how, "reserve"); assert.strictEqual(C.out.how, "trap");
    let r = BH.raceCountWinners(G, ["a", "b", "c"], { b: 12, c: 9 }, "a"); assert.deepStrictEqual([...r.winners], ["b"]);
    // the one who is out cannot win, whatever is typed for them
    r = BH.raceCountWinners(G, ["a", "b", "c"], { a: 30, b: 12, c: 9 }, "a"); assert.deepStrictEqual([...r.winners], ["b"], "out is not counted");
    r = BH.raceCountWinners(G, ["a", "b", "c"], { a: 5, b: 12, c: 9 }, null); assert.deepStrictEqual([...r.winners], ["b"], "the reserve ran out: everyone counted");
    // a tie: the one with more mouse cards (picked) wins; not picked — still open; equal cards too — a shared win
    r = BH.raceCountWinners(G, ["a", "b", "c"], { a: 10, b: 10, c: 4 }, null); assert.ok(r.open && !r.winners.length);
    r = BH.raceCountWinners(G, ["a", "b", "c"], { a: 10, b: 10, c: 4 }, null, "b"); assert.deepStrictEqual([...r.winners], ["b"]);
    r = BH.raceCountWinners(G, ["a", "b", "c"], { a: 10, b: 10, c: 4 }, null, "c"); assert.ok(r.open, "only a tied player can be picked");
    r = BH.raceCountWinners(G, ["a", "b", "c"], { a: 10, b: 10, c: 4 }, null, "all"); assert.deepStrictEqual([...r.winners], ["a", "b"]);
    assert.match(G.rules.find(x => x.id === "end").body, /Карты мышеловок при этом не учитываются/);
    assert.ok(G.faq.some(f => /поровну/.test(f.q) && f.src === "disputed"), "equal cards too: the book says nothing");
  });
  t("cheese: other races keep their tie rule", () => {
    const T = BH.game("toybattle"), K = BH.game("coconuts");
    assert.deepStrictEqual([...BH.raceCountWinners(T, ["a", "b"], { a: 3, b: 3 }, null, "a").winners], ["b"], "Toy Battle: who ended the game loses");
    assert.deepStrictEqual([...BH.raceCountWinners(K, ["a", "b"], { a: 3, b: 3 }, null, "a").winners], ["a"], "Coconuts: who shot last wins");
    assert.ok(BH.raceCountWinners(K, ["a", "b"], { a: 3, b: 3 }, null, "all").open, "no shared win where the game has no such rule");
  });
  t("cheese: how it ended and who is out are kept; nonsense dropped", () => {
    BH.replaceFromSync({ players: [{ id: "a", name: "А" }, { id: "b", name: "Б" }, { id: "c", name: "В" }], places: [], placesTouched: true,
      sessions: [{ id: "m1", gameId: "cheese", players: ["a", "b", "c"], status: "finished", rounds: [], winners: ["b"], race: { how: "trap", counts: { b: 12, c: 9 }, out: "a" } },
        { id: "m2", gameId: "cheese", players: ["a", "b"], status: "finished", rounds: [], winners: ["a"], race: { how: "reserve", counts: { a: 14, b: 9 }, out: "z" } }] });
    const by = id => BH.state.sessions.find(x => x.id === id);
    assert.strictEqual(JSON.stringify(by("m1").race), JSON.stringify({ how: "trap", counts: { b: 12, c: 9 }, out: "a" }));
    assert.strictEqual(JSON.stringify(by("m2").race), JSON.stringify({ how: "reserve", counts: { a: 14, b: 9 } }), "out must be a player of the game");
  });
  t("cheese: rules, groups, questions refer to real sections; pages 1–2", () => {
    const ids = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(ids.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(ids.has(id), "faq group " + id);
    for (const f of G.faq) { assert.ok(ids.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], "faq src " + f.src); }
    assert.ok(G.rules.every(r => r.page === 1 || r.page === 2));
    const grouped = new Set(G.ruleGroups.flatMap(gr => gr.ids)); for (const id of ids) assert.ok(grouped.has(id), "rule in a group: " + id);
  });
  t("cheese: in-game texts are neutral — no «-л» forms", () => {
    const texts = [...G.rounds.reminder(BH.ctxOf(sess(2))), ...G.cards.map(k => k.does), ...G.scoring.end(), ...BH.setupSteps(sess(2)).map(x => x.text), ...G.faq.map(f => f.q + " " + f.a), ...Object.values(G.scoring.count.out).filter(v => typeof v === "string"), G.scoring.count.allDone, G.scoring.count.done, G.scoring.count.tieDone].join(" ").replace(/[Кк]то [а-яё]+/g, "").replace(/[Рр]езерв кончился/g, "");
    const bad = texts.match(/[А-Яа-яё]+(?:ил|ыл|ал|ял|ёл|ел|лся|лась)(?![А-Яа-яё])/g) || [];
    assert.strictEqual(JSON.stringify(bad.filter(w => !/^(стол|ел|пол|угол)$/i.test(w))), JSON.stringify([]));
  });
  console.log(`cheese: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // Летели дракончики: the Russian rules of Эврикус, 8 pages (docs/rules-check.md)
  const G = BH.game("dragons"), before = passed, P = G.scoring.count.podium;
  const sess = (n, opts) => ({ gameId: "dragons", players: ["a", "b", "c", "d", "e"].slice(0, n), exp: [], opts: opts || {}, rounds: [] });
  t("dragons p.1–2: 2–5 players, 5+, 20 min; a race without rounds; the first by the counting game", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 5);
    assert.strictEqual(G.age, "5+"); assert.strictEqual(G.time, "20 мин");
    assert.ok(BH.isRace(G) && !BH.isCoop(G) && !BH.isEndScored(G)); assert.strictEqual(G.rounds.leader, false);
    assert.ok(/считалк/.test(G.first.hint) && /часовой/.test(G.first.hint));
  });
  t("dragons p.2: the box — 6 dragons, 60 flight cards, 20 goal cards, 4 parts; 20 goal cards = every three of six", () => {
    const body = G.rules.find(r => r.id === "components").body;
    for (const s of ["6 фигурок", "60 карточек полёта", "20 карточек целей", "4 части"]) assert.ok(body.includes(s), s);
    assert.strictEqual(P.colors.length, 6); assert.strictEqual(new Set(P.colors.map(c => c.id)).size, 6);
    const C = (n, k) => (k === 0 ? 1 : (C(n - 1, k - 1) * n) / k); assert.strictEqual(C(6, 3), 20, "the FAQ about equal goal cards counts on it");
  });
  t("dragons p.2: setup — the parts in order, all dragons on the start, 5 equal stacks scales up, one goal card each face down", () => {
    const st = BH.setupSteps(sess(3)), by = id => st.find(s => s.id === id).text;
    assert.deepStrictEqual([...st.map(s => s.id)], ["board", "start", "flight", "goals"]);
    assert.match(by("board"), /\*А\*, \*Б\*, \*В\*.*\*Г\*/); assert.match(by("start"), /\*6\*.*\*стартовое облако\*/);
    assert.match(by("flight"), /\*60\*.*\*5 равных стопок\*.*\*чешуёй вверх\*/s); assert.match(by("goals"), /\*20\*.*по одной \*в закрытую\*.*\*не показывайте\*/s);
  });
  t("dragons p.5–7: the turn — any stack, the nearest donut, back too but never to the start, a taken donut passed, the podium", () => {
    const r = o => G.rounds.reminder(BH.ctxOf(sess(3, o))).join(" ");
    assert.match(r(), /из \*любой\* стопки/); assert.match(r(), /\*ближайший\* пончик этого цвета — вперёд или назад/);
    assert.match(r(), /только \*вперёд\*: на старт он не возвращается/); assert.match(r(), /Пончик \*занят\*.*следующего пончика этого цвета/);
    assert.match(r(), /пончиком \*любого\* цвета/); assert.match(r(), /верхнюю \*свободную\* ступеньку/); assert.match(r(), /игроку \*слева\*/);
    // p.6: with the youngest — forward only, an option of the game
    assert.ok(G.options.some(o => o.id === "forward" && o.default === false));
    assert.match(r({ forward: true }), /\*вперёд\* на ближайший/); assert.ok(!/вперёд или назад|на старт он/.test(r({ forward: true })));
  });
  t("dragons p.7–8: the end — the third on the podium or three stacks empty; 7, 5, 3 points; equal — counting game or shared", () => {
    const end = G.scoring.end().join(" ");
    assert.match(end, /\*третий\* дракончик/); assert.match(end, /\*три\* стопки.*последнюю взятую карточку/); assert.match(end, /\*лидеров\*/);
    assert.deepStrictEqual([...P.steps.map(s => s.points)], [7, 5, 3]); assert.strictEqual(P.pick, 3);
    assert.ok(Array.isArray(G.scoring.goals) && !BH.raceGoals(G, sess(3)).length, "no win at once: the end is always a count");
    assert.strictEqual(G.scoring.count.how, "podium"); assert.strictEqual(G.scoring.count.max, 7 + 5 + 3);
    assert.ok(G.scoring.count.tie === "pick" && G.scoring.count.tieAll, "equal: the counting game or a shared win (p.8)");
  });
  t("dragons p.8: the points — each dragon of the card on the podium scores its step; not complete — nothing", () => {
    const pod = ["yellow", "blue", "red"];
    assert.strictEqual(BH.podiumScore(P, pod, ["yellow", "red", "purple"]), 10, "the picture: 7 + 3");
    assert.strictEqual(BH.podiumScore(P, pod, ["red", "blue", "yellow"]), 15, "all three");
    assert.strictEqual(BH.podiumScore(P, pod, ["green", "brown", "purple"]), 0, "none");
    assert.strictEqual(BH.podiumScore(P, pod, ["blue", "green", "brown"]), 5);
    assert.strictEqual(BH.podiumScore(P, pod, ["yellow", "red"]), null, "two dragons are not a card");
    assert.strictEqual(BH.podiumScore(P, pod, ["yellow", "yellow", "red"]), null, "three different dragons");
    assert.strictEqual(BH.podiumScore(P, ["yellow", null, "red"], ["yellow", "red", "blue"]), null, "the podium not full");
    assert.strictEqual(BH.podiumScore(P, ["yellow", "yellow", "red"], ["yellow", "red", "blue"]), null, "one dragon on one step");
    assert.strictEqual(BH.podiumScore(P, ["pink", "blue", "red"], ["pink", "red", "blue"]), null, "only the six colours");
    // the most points wins; equal — the counting game (picked) or a shared win
    let r = BH.raceCountWinners(G, ["a", "b", "c"], { a: 10, b: 8, c: 0 }); assert.deepStrictEqual([...r.winners], ["a"]);
    r = BH.raceCountWinners(G, ["a", "b", "c"], { a: 10, b: 10, c: 3 }); assert.ok(r.open && !r.winners.length);
    r = BH.raceCountWinners(G, ["a", "b", "c"], { a: 10, b: 10, c: 3 }, null, "b"); assert.deepStrictEqual([...r.winners], ["b"]);
    r = BH.raceCountWinners(G, ["a", "b", "c"], { a: 10, b: 10, c: 3 }, null, "all"); assert.deepStrictEqual([...r.winners], ["a", "b"]);
  });
  t("dragons: equal goal cards are pointed out", () => {
    assert.deepStrictEqual([...BH.podiumTwins(P, { a: ["red", "blue", "green"], b: ["green", "red", "blue"], c: ["red", "blue", "brown"] }, ["a", "b", "c"])].sort(), ["a", "b"]);
    assert.deepStrictEqual([...BH.podiumTwins(P, { a: ["red", "blue"], b: ["red", "blue"], c: [] }, ["a", "b", "c"])], [], "not marked in full — not compared");
  });
  t("dragons: the podium and the goal cards are kept; nonsense dropped", () => {
    BH.replaceFromSync({ players: [{ id: "a", name: "А" }, { id: "b", name: "Б" }], places: [], placesTouched: true,
      sessions: [{ id: "d1", gameId: "dragons", players: ["a", "b"], status: "finished", rounds: [], winners: ["a"],
        race: { how: "podium", counts: { a: 10, b: 5 }, podium: ["yellow", "blue", "red"], goals: { a: ["yellow", "red", "purple"], b: ["blue", "green", "brown"], z: ["red", "blue", "green"] } } },
        { id: "d2", gameId: "dragons", players: ["a", "b"], status: "finished", rounds: [], winners: ["b"],
          race: { how: "podium", counts: { a: 3, b: 7 }, podium: ["yellow", "yellow", "red"], goals: { a: ["red", "red"], b: "x" } } }] });
    const by = id => BH.state.sessions.find(x => x.id === id);
    assert.strictEqual(JSON.stringify(by("d1").race), JSON.stringify({ how: "podium", counts: { a: 10, b: 5 }, podium: ["yellow", "blue", "red"], goals: { a: ["yellow", "red", "purple"], b: ["blue", "green", "brown"] } }));
    assert.strictEqual(JSON.stringify(by("d2").race), JSON.stringify({ how: "podium", counts: { a: 3, b: 7 } }));
  });
  t("dragons: rules, groups, questions refer to real sections; pages 2–8", () => {
    const ids = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(ids.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(ids.has(id), "faq group " + id);
    for (const f of G.faq) { assert.ok(ids.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], "faq src " + f.src); }
    assert.ok(G.rules.every(r => r.page >= 2 && r.page <= 8));
    const grouped = new Set(G.ruleGroups.flatMap(gr => gr.ids)); for (const id of ids) assert.ok(grouped.has(id), "rule in a group: " + id);
    assert.ok(G.faq.some(f => /уже на пьедестале/.test(f.q) && f.src === "disputed"), "a card of a dragon on the podium — the book says nothing");
  });
  t("dragons: every picture is in the repository and in the offline cache; forward only shows no way back", () => {
    const stageArt = o => BH.stagesOf(G, BH.ctxOf(sess(2, o)), 1, 1).map(s => s.art);
    const html = [G.cover, ...stageArt(), ...stageArt({ forward: true }), ...BH.setupSteps(sess(2)).map(s => s.art), ...G.rules.map(r => r.art)].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src); assert.ok(sw.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
    // a picture on every stage of the turn: the card, the flight (forward only — no way back), the finish
    const names = o => stageArt(o).map(a => ((a || "").match(/dragons-art\/([a-z-]+)\.webp/) || [])[1]);
    assert.deepStrictEqual([...names()], ["flip", "fly", "finish"]);
    assert.deepStrictEqual([...names({ forward: true })], ["flip", "fly-fwd", "finish"]);
  });
  t("dragons: in-game texts are neutral — no «-л» forms", () => {
    const texts = [...G.rounds.reminder(BH.ctxOf(sess(2))), ...G.scoring.end(), ...BH.setupSteps(sess(2)).map(x => x.text), G.first.hint,
      ...Object.values(P).filter(v => typeof v === "string"), ...["fill", "sheetHint", "done", "allDone", "tieWin", "tieAll"].map(k => G.scoring.count[k])].join(" ").replace(/[Кк]то [а-яё]+/g, "");
    const bad = texts.match(/[А-Яа-яё]+(?:ил|ыл|ал|ял|ёл|ел|лся|лась)(?![А-Яа-яё])/g) || [];
    assert.strictEqual(JSON.stringify(bad.filter(w => !/^(стол|ел|пол|угол|пьедестал)$/i.test(w))), JSON.stringify([]));
  });
  console.log(`dragons: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // Коридор: Gigamic's rulebook 10-2016, the Russian page 23 and the English page 4 (docs/rules-check.md)
  const G = BH.game("quoridor"), before = passed;
  const sess = n => ({ gameId: "quoridor", players: ["a", "b", "c", "d"].slice(0, n), exp: [], opts: {}, rounds: [] });
  const R = n => G.rounds.reminder(BH.ctxOf(sess(n))).join(" ");
  t("quoridor p.23: 2 or 4 players (never 3), 8+, 10–20 min; a race without rounds; the first by agreement", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 4); assert.deepStrictEqual([...G.players.only], [2, 4]);
    assert.strictEqual(G.age, "8+"); assert.strictEqual(G.time, "10–20 мин");
    assert.ok(BH.isRace(G) && !BH.isCoop(G) && !BH.isEndScored(G)); assert.strictEqual(G.rounds.leader, false);
    assert.ok(/договариваются/.test(G.first.hint) && /часовой/.test(G.first.hint));
  });
  t("quoridor p.23: the box — 81 cells, 20 fences, 4 pawns; 10 fences each for two, 5 each for four", () => {
    const body = G.rules.find(r => r.id === "components").body;
    for (const s of ["81 клеткой", "20 деревянных перегородок", "4 фишки"]) assert.ok(body.includes(s), s);
    const st = n => BH.setupSteps(sess(n)), by = (n, id) => st(n).find(s => s.id === id);
    assert.deepStrictEqual([...st(2).map(s => s.id)], ["board", "fences"]);
    assert.match(by(2, "fences").text, /\*10\* перегородок/); assert.match(by(4, "fences").text, /\*5\* перегородок/);
    assert.strictEqual(2 * 10, 20); assert.strictEqual(4 * 5, 20);
    assert.match(by(2, "board").text, /\*среднюю\* клетку первого ряда/); assert.match(by(4, "board").text, /\*среднюю\* клетку ближайшего/);
    assert.match(by(2, "board").art, /start2/); assert.match(by(4, "board").art, /start4/);
  });
  t("quoridor p.23: the turn — a step or a fence; one cell four ways; fences closing two cells, never the whole way; the jump", () => {
    for (const n of [2, 4]) {
      const r = R(n);
      assert.match(r, /сделай \*одно\*: передвинь фишку или поставь перегородку/);
      assert.match(r, /на \*1\* клетку: вперёд, назад, вправо или влево/); assert.match(r, /не перепрыгивает — \*обходи\*/);
      assert.match(r, /ровно \*2\* перехода/); assert.match(r, /можно \*перепрыгнуть\*/); assert.match(r, /\*справа\* или \*слева\*/);
      assert.match(r, /кончились — ходи только \*фишкой\*/);
    }
    assert.match(R(2), /выход к финишной линии ему \*оставь\*/); assert.match(R(4), /оставь \*каждому\*/);
    // four players: one pawn at most, clockwise — two players see neither line
    assert.match(R(4), /только \*одну\* фишку/); assert.match(R(4), /\*часовой\* стрелке/);
    assert.match(R(4), /За соседней фишкой другая.*прыгнуть \*сбоку\*/);
    assert.ok(!/одну\* фишку|часовой|За соседней фишкой другая/.test(R(2)));
  });
  t("quoridor p.23: the end — the first pawn on any of the 9 cells of the far line wins at once", () => {
    const end = G.scoring.end().join(" ");
    assert.match(end, /\*любую\* из 9 клеток/); assert.match(end, /\*напротив\* старта/);
    const goals = BH.raceGoals(G, sess(2)); assert.strictEqual(goals.length, 1); assert.ok(!G.scoring.count, "no count: the first to arrive wins");
    assert.match(goals[0].ask, /первой дошла до финишной линии/);
  });
  t("quoridor: rules, groups, questions refer to real sections; page 23", () => {
    const ids = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(ids.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(ids.has(id), "faq group " + id);
    for (const f of G.faq) { assert.ok(ids.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], "faq src " + f.src); }
    assert.ok(G.rules.every(r => r.page === 23));
    const grouped = new Set(G.ruleGroups.flatMap(gr => gr.ids)); for (const id of ids) assert.ok(grouped.has(id), "rule in a group: " + id);
    assert.ok(G.faq.some(f => /край поля/.test(f.q) && f.src === "disputed"), "the board's edge behind a pawn — the book says nothing");
    const sideJump = G.faq.find(f => /за фишкой соперника другая фишка/.test(f.q));
    assert.ok(sideJump && sideJump.src !== "disputed");
    assert.match(sideJump.a, /Клетка приземления должна быть свободной.*без перегородки.*рис[.] 10/);
  });
  t("quoridor: every picture is in the repository and in the offline cache", () => {
    // every stage of the turn has its own picture: the turn, an open way, the jump
    for (const n of [2, 4]) {
      const stageArt = BH.stagesOf(G, BH.ctxOf(sess(n)), 1, 1).map(s => (/quoridor-art\/([^."]+)\.webp/.exec(s.art || "") || [])[1]);
      assert.deepStrictEqual([...stageArt], ["turn", "open", "jump"], "stage pictures, " + n + " players");
    }
    assert.ok(!G.rounds.art, "no shared picture of the turn: each stage has its own");
    const html = [G.cover, ...BH.stagesOf(G, BH.ctxOf(sess(2)), 1, 1).map(s => s.art), ...BH.setupSteps(sess(2)).map(s => s.art), ...BH.setupSteps(sess(4)).map(s => s.art), ...G.rules.map(r => r.art)].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    assert.strictEqual(srcs.length, 13);
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src); assert.ok(sw.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
  });
  t("quoridor: in-game texts are neutral — no «-л» forms", () => {
    const texts = [R(2), R(4), ...G.scoring.end(), ...BH.setupSteps(sess(2)).map(x => x.text), ...BH.setupSteps(sess(4)).map(x => x.text), G.first.hint,
      G.scoring.goalAsk, G.scoring.goalText, G.scoring.goalDone, ...G.faq.map(f => f.q + " " + f.a)].join(" ").replace(/[Кк]то [а-яё]+/g, "");
    const bad = texts.match(/[А-Яа-яё]+(?:ил|ыл|ал|ял|ёл|ел|лся|лась)(?![А-Яа-яё])/g) || [];
    assert.strictEqual(JSON.stringify(bad.filter(w => !/^(стол|ел|пол|угол|ряд)$/i.test(w))), JSON.stringify([]));
  });
  console.log(`quoridor: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // Вперёд, маскот! (Hot Streak): CMYK's English rulebook, pages as printed (docs/rules-check.md)
  const G = BH.game("hotstreak"), before = passed;
  const sess = (n, opts = {}) => ({ gameId: "hotstreak", players: Array.from({ length: n }, (_, i) => "p" + i), exp: [], opts, rounds: [] });
  const ctx = (n, o) => BH.ctxOf(sess(n, o));
  const steps = (n, o) => BH.setupSteps(sess(n, o)), by = (n, id, o) => steps(n, o).find(s => s.id === id);
  const ph = (n, r, o) => BH.stagesOf(G, ctx(n, o), r, 3).map(p => p.title + ": " + p.steps.join(" ")).join(" | ");
  const after = (n, r, o) => G.rounds.after(ctx(n, o), r, 3).join(" ");
  t("hotstreak: 3 races scored at the end in money; 2 to 20 players; the variant for large groups is forced from 9", () => {
    assert.ok(BH.isEndScored(G) && !BH.isRace(G) && !BH.isCoop(G)); assert.strictEqual(G.rounds.count, 3);
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 20);
    const big = BH.gameOptions(G, ctx(5)).find(o => o.id === "big"); assert.ok(big && !big.default);
    assert.ok(!BH.gameOptions(G, ctx(9)).some(o => o.id === "big"), "9+: no choice, the variant itself");
    assert.ok(!steps(9).some(s => s.id === "hand") && steps(8).some(s => s.id === "hand"));
    assert.strictEqual(BH.endW(G).title, "Подсчёт денег"); assert.strictEqual(BH.roundW(G).one, "Гонка");
  });
  t("hotstreak p.14, p.18, p.28: the race deck — 4 starting cards and random ones, 18 when a race starts", () => {
    const rnd = (n, o) => Number(by(n, "deck", o).text.match(/\*(\d+)\* случайных/)[1]);
    const table = { 3: 11, 4: 10, 5: 9, 6: 8, 7: 7, 8: 6 };
    for (const n of [3, 4, 5, 6, 7, 8]) { assert.strictEqual(rnd(n), table[n], n + " players"); assert.strictEqual(4 + rnd(n) + n, 18); }
    assert.strictEqual(rnd(2), 10); assert.strictEqual(4 + 10 + 2 * 2, 18, "two players slip 2 cards each");
    for (let n = 2; n <= 20; n++) {
      const opts = n < 9 ? { big: true } : {};
      assert.strictEqual(rnd(n, opts), 14, `big variant with ${n} players`);
      assert.ok(!by(n, "hand", opts));
      assert.match(ph(n, 1, opts), /ровно \*18\* карт/);
      assert.doesNotMatch(ph(n, 1, opts), /из руки/);
    }
    assert.match(by(2, "hand").text, /по \*4\* карты/); assert.match(by(5, "hand").text, /по \*3\* карты/);
    for (const n of [2, 3, 8]) assert.match(ph(n, 1), /ровно \*18\* карт/);
  });
  t("hotstreak p.14: roles, the track, 6 stacks on «Норм», $10 each; the 9+ variant — paper instead", () => {
    assert.deepStrictEqual([...steps(4).map(s => s.id)], ["roles", "track", "tickets", "deck", "hand"]);
    for (const r of ["Букмекер", "Дилер", "Распорядитель"]) assert.ok(by(4, "roles").text.includes(r), r);
    assert.match(by(4, "tickets").text, /\*6\* стопок стороной \*«Норм»\* вверх/); assert.match(by(4, "tickets").text, /\*\$10\*/);
    assert.match(by(12, "tickets").text, /\*листок\*/); assert.ok(!/\$10/.test(by(12, "tickets").text));
    assert.match(by(4, "track").text, /\*4\* маскотов на старт/);
  });
  t("hotstreak p.16, p.27, p.28: the snake draft; 2 players draft 3; the double ticket only in the 3rd race", () => {
    assert.match(ph(4, 1), /билет берёт самый \*невезучий\* игрок/); assert.match(ph(4, 2), /сосед \*по часовой стрелке\* от того, кто начинал/);
    assert.match(ph(4, 1), /\*в обратную\* сторону/); assert.match(ph(4, 1), /\*«Норм»\* или \*«Риск»\*/);
    assert.match(ph(2, 1), /\*3\* билета по очереди: первый, второй, второй, первый, первый, второй/); assert.match(ph(2, 2), /первый билет берёт \*другой\* игрок/);
    assert.match(ph(4, 1), /\*1 карту\* из руки/); assert.match(ph(2, 1), /\*2 карты\* из руки/);
    for (const n of [2, 4]) { assert.ok(!/вдвое/.test(ph(n, 1) + ph(n, 2))); assert.match(ph(n, 3), /положи \*сверху\* тот, что должен заплатить \*вдвое\*.*платит \*вдвое\*, но и проигрыш по нему удваивается/); }
    const named = (n, first, r) => { const ss = sess(n); ss.first = first; return BH.stagesOf(G, Object.assign(BH.ctxOf(ss), { firstName: k => ss.players[(ss.players.indexOf(first) + k) % n].toUpperCase() }), r, 3)[0].steps[0]; };
    assert.match(named(4, "p2", 1), /Первый билет берёт \*P2\*/); assert.match(named(4, "p2", 2), /\*P3\*/); assert.match(named(4, "p2", 3), /\*P0\*/);
    assert.match(named(2, "p1", 2), /\*P0\*/, "two players: in turn"); assert.ok(!/невезучий/.test(named(4, "p2", 1)));
    assert.match(ph(12, 3), /обведи одну из двух ставок/); assert.match(ph(12, 3), /Обведённая ставка платит \*вдвое\*/);
  });
  t("hotstreak p.24–26, p.29: the end of a race, payouts; 9+ — the four pots and 3 cards swapped before races 2 and 3", () => {
    assert.match(ph(4, 1), /когда \*3\* маскота финишируют или выбудут/); assert.match(ph(4, 1), /следующей \*сплошной белой\* линии. Маскоты под сложенной трассой выбывают/);
    assert.match(ph(4, 1), /снова сбрасывает \*3\*/); assert.match(ph(4, 1), /на \*высшее\* свободное место.*на \*низшее\*/);
    assert.match(ph(4, 1), /За \*4-е\* место он не платит/); assert.match(ph(4, 1), /останется \*\$0\*/);
    const big = ph(10, 2);
    assert.match(big, /за 1-е место — \*\$18\*, за 2-е — \*\$12\*, за 3-е — \*\$6\*.*побочной ставки, \*\$18\*/); assert.match(big, /округляют \*вниз\*/);
    assert.match(after(10, 1), /убирает из колоды \*3\* случайные карты, добавляет 3 новые/); assert.ok(!/убирает из колоды/.test(after(10, 3) + ph(10, 2) + after(4, 1)), "the swap is before the bets of races 2 and 3"); assert.ok(!/из руки/.test(big));
    assert.match(after(4, 1), /по \*одной\* карте: в руке снова 3 карты/); assert.match(after(2, 2), /по \*две\* карты: в руке снова 4 карты/);
    assert.match(after(4, 3), /Каждый считает свои деньги/); assert.match(after(10, 3), /Каждый складывает выигрыши, записанные на листке/);
    assert.ok(!/«Норм»/.test(after(10, 1)), "no tickets in the 9+ variant");
  });
  t("hotstreak p.27: the money is written once — the most wins, equal money is a draw (the book has no tie-breaker)", () => {
    const players = ["a", "b", "c"], sheet = v => ({ cards: [], money: v });
    let r = BH.endWinners(G, players, { a: sheet("34"), b: sheet("51"), c: sheet("0") });
    assert.deepStrictEqual([...r.winners], ["b"]); assert.strictEqual(r.totals.b, 51);
    r = BH.endWinners(G, players, { a: sheet("40"), b: sheet("40"), c: sheet("12") });
    assert.deepStrictEqual([...r.winners], ["a", "b"]); assert.strictEqual(r.tieOpen.length, 0);
    assert.deepStrictEqual([...BH.endProblems(G, sheet("-3"))], ["Деньги — целое число от 0 до 999"]);
    assert.ok(G.faq.some(f => /поровну/.test(f.q) && f.src === "disputed"));
  });
  t("hotstreak: rules, groups, questions refer to real sections; every picture is in the repository and in the offline cache", () => {
    const ids = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(ids.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(ids.has(id), "faq group " + id);
    for (const f of G.faq) { assert.ok(ids.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], "faq src " + f.src); }
    const grouped = new Set(G.ruleGroups.flatMap(gr => gr.ids)); for (const id of ids) assert.ok(grouped.has(id), "rule in a group: " + id);
    assert.ok(G.rules.every(r => r.page >= 14 && r.page <= 31));
    const stageArt = [ctx(2), ctx(4), ctx(4, { big: true }), ctx(12)].flatMap(c =>
      [1, 2, 3].flatMap(r => BH.stagesOf(G, c, r, 3).map(stage => stage.art)));
    const html = [G.cover, ...stageArt, ...steps(4).map(s => s.art), ...steps(12).map(s => s.art), ...G.rules.map(r => r.art || "")].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    assert.strictEqual(srcs.length, 23);
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src); assert.ok(sw.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
  });
  t("hotstreak: all texts are neutral — no «-л» forms", () => {
    const texts = [2, 4, 12].flatMap(n => [1, 2, 3].flatMap(r => [ph(n, r), after(n, r)]).concat(steps(n).map(x => x.text + " " + x.title)))
      .concat(G.endScore.steps, G.first.hint, G.tagline, ...G.faq.map(f => f.q + " " + f.a), ...G.rules.map(r => r.body.replace(/<[^>]+>/g, " ")))
      .join(" ").replace(/[Кк]то [а-яё]+/g, "");
    const bad = texts.match(/[А-Яа-яё]+(?:ил|ыл|ал|ял|ёл|ел|ла|ло)(?![А-Яа-яё])/g) || [];
    const ok = /^(стол|пол|сразу|было|правил|пьедестала?|сначала|числ[оа])$/i;
    assert.strictEqual(JSON.stringify([...new Set(bad.filter(w => !ok.test(w)))]), JSON.stringify([]));
  });
  console.log(`hotstreak: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // Тако, кот, коза, сыр, пицца: Hobby World's Russian rules (pages 2–6 as printed); 6–8 players — the English rules of the
  // same Blue Orange edition, p. 3 (docs/rules-check.md)
  const G = BH.game("taco"), before = passed;
  const sess = n => ({ gameId: "taco", players: Array.from({ length: n }, (_, i) => "p" + i), exp: [], opts: {}, rounds: [] });
  const ctx = n => BH.ctxOf(sess(n)), ph = n => BH.stagesOf(G, ctx(n), 1, 3).map(p => p.title + ": " + p.steps.join(" ")).join(" | ");
  t("taco p.2: 2–8 players (the box), 8+, 10 min; a race; the player left of the dealer starts", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 8);
    assert.strictEqual(G.age, "8+"); assert.strictEqual(G.time, "10 мин");
    assert.ok(BH.isRace(G) && !BH.isCoop(G) && !BH.isEndScored(G)); assert.strictEqual(G.rounds.leader, false);
    assert.match(G.first.hint, /слева от раздающего/);
  });
  t("taco p.2, en p.3: 64 cards; 12 each for 2–5, 10 for six, 8 for seven or eight; the rest to the box; nobody looks", () => {
    assert.match(G.rules.find(r => r.id === "components").body, /64 карты/);
    const step = n => BH.setupSteps(sess(n)).find(s => s.id === "deal");
    for (const [n, k] of [[2, 12], [5, 12], [6, 10], [7, 8], [8, 8]]) {
      assert.match(step(n).text, new RegExp(`по \\*${k}\\* карт рубашкой`), n + " players");
      assert.ok(n * k <= 64, "enough cards for " + n);
    }
    assert.match(step(4).text, /в коробку/); assert.match(step(4).text, /\*не смотрите\*/);
    assert.match(G.rules.find(r => r.id === "setup").body, /английских правил/);
  });
  t("taco p.3–5: the turn, the match (the hand on top takes the pile, starts with «Тако»), the specials, the penalties", () => {
    const r = ph(4);
    assert.match(r, /Не глядя/); assert.match(r, /тако, кот, коза, сыр, пицца/); assert.match(G.first.hint, /к игроку слева/);
    assert.strictEqual(BH.stagesOf(G, ctx(4), 1, 3).length, 3, "three stages: four do not fit a phone's strip");
    assert.match(r, /Чья рука \*сверху\*, тот забирает всю стопку под низ/); assert.match(r, /новый раунд со слова «\*Тако\*»/);
    assert.match(r, /\*Горилла\* — постучи себя по груди/); assert.match(r, /\*Сурок\* — постучи по столу обеими руками/); assert.match(r, /\*Нарвал\* — сложи руки над головой рогом/);
    assert.match(r, /последним — \*забираешь\*/); assert.match(r, /\*без совпадения\*/); assert.match(r, /отдёрнешь руку/);
    assert.match(r, /забудешь слово/); assert.match(r, /пропустишь ход/); assert.match(r, /Подсмотришь/); assert.match(r, /Если карты кончились, всё равно говори слово/);
    assert.deepStrictEqual([...G.cards.map(k => k.id)], ["gorilla", "groundhog", "narwhal"]);
  });
  t("taco p.5–6: out of cards one plays on; the winner — no cards left and the first hand on the pile", () => {
    const end = G.scoring.end().join(" ");
    assert.match(end, /\*без карт\*/); assert.match(end, /\*первой\*/); assert.match(end, /совпадении или особой карте/);
    assert.ok(!G.scoring.count, "no count: the first one wins"); assert.strictEqual(BH.raceGoals(G, sess(3)).length, 1);
    assert.match(G.rules.find(r => r.id === "empty").body, /не выбываете/);
  });
  t("taco: rules, groups, questions refer to real sections; pages 2–6", () => {
    const ids = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(ids.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(ids.has(id), "faq group " + id);
    for (const f of G.faq) { assert.ok(ids.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], "faq src " + f.src); }
    assert.ok(G.rules.every(r => r.page >= 2 && r.page <= 6));
    const grouped = new Set(G.ruleGroups.flatMap(gr => gr.ids)); for (const id of ids) assert.ok(grouped.has(id), "rule in a group: " + id);
    assert.ok(G.faq.some(f => /после особой карты/i.test(f.q) && f.src === "players"), "who starts after a special card — not said");
  });
  t("taco: every picture is in the repository and in the offline cache", () => {
    const html = [G.cover, G.rounds.art, ...BH.setupSteps(sess(4)).map(s => s.art), ...G.rules.map(r => r.art || ""), ...G.cards.map(k => k.art)].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    assert.strictEqual(srcs.length, 13);
    // the name in the game's own list of sw.js (names like «deal» or «end» are used by other games too)
    const list = (sw.match(/const TACO_ART = \[([^\]]*)\]/) || [])[1] || "";
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src);
      assert.ok(src.includes("covers/") ? sw.includes(`"taco"`) : list.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
  });
  t("taco: in-game texts are neutral — no «-л» forms", () => {
    const texts = [ph(2), ph(8), ...G.scoring.end(), ...BH.setupSteps(sess(4)).map(x => x.text), G.first.hint, G.scoring.goalAsk, G.scoring.goalText,
      G.scoring.goalDone, ...G.cards.map(k => k.does + " " + k.note), ...G.faq.map(f => f.q + " " + f.a)].join(" ").replace(/[Кк]то [а-яё]+/g, "");
    const bad = texts.match(/[А-Яа-яё]+(?:ил|ыл|ал|ял|ёл|ел|лся|лась)(?![А-Яа-яё])/g) || [];
    assert.strictEqual(JSON.stringify(bad.filter(w => !/^(стол|ел|пол|нарвал|оказалась|легла)$/i.test(w))), JSON.stringify([]));
  });
  console.log(`taco: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // Fastrack: Blue Orange's English rules, pages 1–2 (docs/rules-check.md)
  const G = BH.game("fastrack"), before = passed;
  const sess = rounds => ({ gameId: "fastrack", players: ["a", "b"], exp: [], opts: {}, rounds: rounds.map(w => ({ scores: { a: w === "a" ? 1 : 0, b: w === "b" ? 1 : 0 } })) });
  const ph = () => BH.stagesOf(G, BH.ctxOf(sess([])), 1, 3).map(p => p.title + ": " + p.steps.join(" ")).join(" | ");
  t("fastrack p.1: two players, 5+, 10 min, 10 disks; nobody starts — both play at once", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 2);
    assert.strictEqual(G.age, "5+"); assert.strictEqual(G.time, "10 мин"); assert.ok(!G.first, "no first player");
    assert.match(G.rules.find(r => r.id === "components").body, /10 деревянных дисков/);
    assert.match(BH.setupSteps(sess([])).find(s => s.id === "board").text, /по \*5\* дисков/);
  });
  t("fastrack p.2: a round has one winner; two rounds of three win — the game ends at once", () => {
    assert.ok(BH.isPick(G) && !BH.isRace(G)); assert.strictEqual(G.scoring.target, 2);
    assert.strictEqual(BH.checkEnd(sess(["a"])).over, false);
    assert.strictEqual(BH.checkEnd(sess(["a", "b"])).over, false);
    const e = BH.checkEnd(sess(["a", "b", "a"])); assert.ok(e.over && !e.tie); assert.deepStrictEqual([...e.winners], ["a"]);
    const two = BH.checkEnd(sess(["b", "b"])); assert.ok(two.over); assert.deepStrictEqual([...two.winners], ["b"], "2:0 — no third round");
  });
  t("fastrack p.2: at once, by the cord with one finger; the slot, the stuck disk, over the wall, off the board", () => {
    const r = ph();
    assert.match(r, /\*одновременно\*/); assert.match(r, /только \*резинкой\*: оттягивай её \*одним пальцем\*/);
    assert.match(r, /через \*щель\*/); assert.match(r, /только \*другим диском\*/); assert.match(r, /перелетел через перегородку.*\*считается\*/);
    assert.match(r, /\*вне игры\* до конца раунда/); assert.match(r, /\*не осталось\* дисков/);
    const after = G.rounds.after().join(" "); assert.match(after, /\*5\* дисков/); assert.match(after, /\*2\* раунда/);
  });
  t("fastrack: rules, groups, questions refer to real sections; pages 1–2", () => {
    const ids = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(ids.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(ids.has(id), "faq group " + id);
    for (const f of G.faq) { assert.ok(ids.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], "faq src " + f.src); }
    assert.ok(G.rules.every(r => r.page === 1 || r.page === 2));
    const grouped = new Set(G.ruleGroups.flatMap(gr => gr.ids)); for (const id of ids) assert.ok(grouped.has(id), "rule in a group: " + id);
  });
  t("fastrack: every picture is in the repository and in the offline cache", () => {
    const html = [G.cover, G.rounds.art, ...BH.setupSteps(sess([])).map(s => s.art), ...G.rules.map(r => r.art || "")].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    assert.strictEqual(srcs.length, 9);
    const list = (sw.match(/const FASTRACK_ART = \[([^\]]*)\]/) || [])[1] || "";
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src);
      assert.ok(src.includes("covers/") ? sw.includes(`"fastrack"`) : list.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
  });
  console.log(`fastrack: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // Iki with Akebono: the Russian rules of Cosmodrome Games, pages as printed (docs/rules-check.md)
  const G = BH.game("iki"), before = passed;
  const sess = (n, exp, opts) => ({ gameId: "iki", players: ["a", "b", "c", "d"].slice(0, n), exp: exp || [], opts: opts || {}, rounds: [], setupDone: {} });
  const C = (n, exp, opts) => BH.ctxOf(sess(n, exp, opts));
  const month = (c, r) => BH.stagesOf(G, c, r, 13).map(p => p.title + ": " + p.steps.join(" ")).join(" | ");
  // the book's example (p. 10): 28 on the track, 4 types, 3 fish with +1 and +7, tobacco 3 + 5 with a pipe, the Restaurant,
  // 5 mons and 1 Koban — 28 + 16 + 18 + 16 + 18 + 4 = 100
  const anna = { cards: [], track: "28", types: "4", fish: "3", fishplus: "8", tobacco: "8", pipe: true, buildings: "", restaurant: true, koban: "1", wood: "", mon: "5", persons: "" };
  t("iki p.1–3: 2–4 players, 14+, 13 rounds (12 months and the New Year), the IKI counted at the end; Akebono is chosen", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 4); assert.strictEqual(G.age, "14+");
    assert.ok(BH.isEndScored(G)); assert.strictEqual(G.rounds.count, 13); assert.ok(G.first && G.first.at, "the wheel in the middle of the setup");
    assert.deepStrictEqual([...G.expansions.map(e => e.id)], ["akebono"]);
    assert.strictEqual(BH.gameOptions(G, C(2, ["akebono"])).length, 1, "the Elder: two players with Akebono");
    assert.strictEqual(BH.gameOptions(G, C(2, [])).length, 0); assert.strictEqual(BH.gameOptions(G, C(3, ["akebono"])).length, 0);
  });
  t("iki p.10: the score pad — the book's example is 100 IKI", () => {
    assert.strictEqual(BH.endTotal(G, anna, C(3)), 100);
    const row = id => BH.endRowPoints(G, G.endScore.extra.find(x => x.id === id), anna);
    assert.strictEqual(row("types"), 16); assert.strictEqual(row("fish"), 10); assert.strictEqual(row("pipe"), 8, "the pipe doubles the tobacco");
    assert.strictEqual(row("restaurant"), 18, "the Restaurant scores as the fish"); assert.strictEqual(row("mon"), 1); assert.strictEqual(row("koban"), 3);
  });
  t("iki p.10: types 1, 4, 9, 16, 25; fish 3, 6, 10, 15 — at most 31 with the dear fish; every 4 mons 1; rice and sandals nothing", () => {
    const pts = d => BH.endTotal(G, Object.assign({ cards: [] }, d), C(4));
    assert.deepStrictEqual([0, 1, 2, 3, 4, 5].map(v => pts({ types: v })), [0, 1, 4, 9, 16, 25]);
    assert.deepStrictEqual([0, 1, 2, 3, 4].map(v => pts({ fish: v })), [0, 3, 6, 10, 15]);
    assert.strictEqual(pts({ fish: 4, fishplus: 16 }), 31, "15 + 1 + 7 + 1 + 7");
    assert.strictEqual(pts({ fish: 4, fishplus: 16, restaurant: true }), 62);
    assert.deepStrictEqual([3, 4, 7, 8, 13].map(v => pts({ mon: v })), [0, 1, 1, 2, 3]);
    assert.strictEqual(pts({ tobacco: 7 }), 7); assert.strictEqual(pts({ tobacco: 7, pipe: true }), 14); assert.strictEqual(pts({ pipe: true }), 0);
    const ak = d => BH.endTotal(G, Object.assign({ cards: [] }, d), C(4, ["akebono"]));
    assert.strictEqual(ak({ fish: 1, akefish: true }), 1, "the spring fish of Akebono takes 2 away (p. 12 «Акебоно»)");
    assert.strictEqual(ak({ fish: 1, akefish: true, restaurant: true }), 2, "…and 2 from the Restaurant");
    assert.strictEqual(pts({ fish: 1, akefish: true }), 3, "without Akebono the tick does not count");
    assert.strictEqual(pts({ types: -3 }), 0); assert.ok(Number.isFinite(pts({ fish: 2.5, mon: -4, koban: "x" })), "a wrong number is nothing, not NaN");
  });
  t("iki: the Personalities line only with Akebono; ticks are not cells", () => {
    assert.ok(!BH.endExtra(G, C(3)).some(x => x.id === "persons")); assert.ok(BH.endExtra(G, C(3, ["akebono"])).some(x => x.id === "persons"));
    assert.strictEqual(BH.endCells(G, C(3)), 9); assert.strictEqual(BH.endCells(G, C(3, ["akebono"])), 10);
    assert.ok(BH.endExtra(G, C(3, ["akebono"])).some(x => x.id === "akefish") && !BH.endExtra(G, C(3)).some(x => x.id === "akefish"));
    assert.strictEqual(BH.endTotal(G, Object.assign({}, anna, { persons: "7" }), C(3)), 100, "without Akebono the line does not count");
    assert.strictEqual(BH.endTotal(G, Object.assign({}, anna, { persons: "7" }), C(3, ["akebono"])), 107);
    assert.strictEqual(BH.endFilled(G, anna, C(3)), 7, "track, types, fish, plus, tobacco, koban, mon — wood and buildings empty");
  });
  t("iki: the sheet's checks — types 0…5, fish 0…4, the fish bonus may be negative, firefighting 0…10", () => {
    const p = d => BH.endProblems(G, Object.assign({ cards: [] }, d), {}, C(3)).length;
    assert.strictEqual(p(anna), 0); assert.strictEqual(p({ types: 6 }), 1); assert.strictEqual(p({ fish: 5 }), 1);
    assert.strictEqual(p({ fishplus: -2 }), 1, "the minus of the spring fish is a tick"); assert.strictEqual(p({ track: -1 }), 1);
    assert.strictEqual(p({ tie: 0 }), 0); assert.strictEqual(p({ tie: 10 }), 0); assert.strictEqual(p({ tie: 11 }), 1);
    assert.strictEqual(BH.endProblems(G, { cards: [], tie: 0 }, { partial: true }, C(3)).length, 0, "a game stopped early may stay at 0");
  });
  t("iki p.10: equal IKI — the most firefighting power; equal too — the marker on top of the stack", () => {
    const sh = (track, tie, stack) => ({ cards: [], track: String(track), tie: tie === null ? "" : String(tie), stack: stack ? 1 : 0 });
    const pl = ["a", "b", "c"];
    assert.deepStrictEqual([...BH.endWinners(G, pl, { a: sh(90, 3), b: sh(80, 9), c: sh(10, 0) }, C(3)).winners], ["a"]);
    const open = BH.endWinners(G, pl, { a: sh(90, null), b: sh(90, 4), c: sh(10, 0) }, C(3));
    assert.deepStrictEqual([...open.tieOpen], ["a"]);
    const hi = BH.endWinners(G, pl, { a: sh(90, 3), b: sh(90, 7), c: sh(10, 0) }, C(3));
    assert.deepStrictEqual([...hi.winners], ["b"], "the higher firefighting wins"); assert.ok(hi.byTie && !hi.stackOpen);
    const stack = BH.endWinners(G, pl, { a: sh(90, 7), b: sh(90, 7), c: sh(10, 0) }, C(3));
    assert.deepStrictEqual([...stack.stackOpen], ["a", "b"], "the same space — ask whose marker lies on top");
    const up = BH.endWinners(G, pl, { a: sh(90, 7), b: sh(90, 7, true), c: sh(10, 0) }, C(3));
    assert.deepStrictEqual([...up.winners], ["b"]); assert.ok(up.byStack);
    const s = { gameId: "iki", players: pl, exp: [], rounds: [], final: { a: 90, b: 90, c: 10 }, finalDetail: { a: { cards: [], tie: 7 }, b: { cards: [], tie: 7, stack: 1 }, c: { cards: [], tie: 0 } } };
    assert.strictEqual(BH.standings(s).map(x => x.id + ":" + x.place).join(" "), "b:1 a:2 c:3");
    s.finalDetail.b.stack = 0; s.finalDetail.a.tie = 8;
    assert.strictEqual(BH.standings(s).map(x => x.id + ":" + x.place).join(" "), "a:1 b:2 c:3", "the higher firefighting first");
    s.finalDetail.a.tie = 7;
    assert.strictEqual(BH.standings(s).map(x => x.place).join(" "), "1 1 3", "nothing marked — a shared place");
  });
  t("iki: the sheet survives saving and syncing — a negative fish bonus, the ticks, the stack", () => {
    const raw = { players: [{ id: "a", name: "А" }, { id: "b", name: "Б" }], places: [], placesTouched: true, sessions: [{ id: "s1", gameId: "iki", players: ["a", "b"], status: "finished", rounds: [], final: { a: 50, b: 50 },
      finalDetail: { a: { cards: [], fish: 1, fishplus: -2, pipe: 1, tie: 5, stack: 1 }, b: { cards: [], tie: 5 } }, winners: ["a"] }] };
    BH.replaceFromSync(raw);
    const fd = BH.state.sessions[0].finalDetail;
    assert.strictEqual(fd.a.fishplus, -2); assert.strictEqual(fd.a.pipe, 1); assert.strictEqual(fd.a.stack, 1);
    assert.strictEqual(BH.standings(BH.state.sessions[0])[0].id, "a");
  });
  t("iki p.5–9: the calendar — payday after 3, 6, 9, 12; fires after 5, 8, 11 of strength 5, 8, 10 (two players 4, 7, 9)", () => {
    for (let r = 1; r <= 12; r++) {
      const m = month(C(3), r);
      assert.strictEqual(/День платы/.test(m), [3, 6, 9, 12].includes(r), "payday " + r);
      assert.strictEqual(/Пожар/.test(m), [5, 8, 11].includes(r), "fire " + r);
    }
    assert.match(month(C(3), 5), /силы \*5\*/); assert.match(month(C(4), 8), /силы \*8\*/); assert.match(month(C(3), 11), /силы \*10\*/);
    assert.match(month(C(2), 5), /силы \*4\*/); assert.match(month(C(2), 11), /силы \*9\*/);
    assert.match(month(C(3), 1), /весны/); assert.match(month(C(3), 4), /лета/); assert.match(month(C(3), 9), /осени/); assert.match(month(C(3), 12), /зимы/);
    const ny = BH.stagesOf(G, C(3), 13, 13); assert.strictEqual(ny.length, 1); assert.match(ny[0].title, /Нового года/);
    assert.match(ny[0].steps.join(" "), /\*огнеупорности\*/); assert.match(ny[0].steps.join(" "), /\*любое\* свободное место/);
  });
  t("iki p.6: the order — month 1 clockwise, then by firefighting; the Actions: 1–4 first, then from 4 to 1", () => {
    assert.match(month(C(3), 1), /\*по часовой стрелке\* от первого игрока/); assert.match(month(C(3), 2), /маркер \[\*огнеупорности\*\|fireproof\] дальше всех/);
    assert.match(month(C(2), 1), /жетоном \*Солнца\*/);
    assert.match(month(C(3), 4), /начинает игрок с деления \*1–4\*, дальше — с 4, 3, 2 и 1/);
    assert.match(month(C(3), 4), /\*1–4\* — пропусти этот этап: возьми \*1\* мон/);
    assert.strictEqual(G.faq.find(f => f.ref === "order").src, "disputed", "the books read two ways — said so");
  });
  const T = x => String(x).replace(/\[([^\]|]+)\|[a-z0-9-]+\]/g, "$1");   // a text without the marks of the words to tap
  t("iki p.7–9, p.12: after a month — a mon on each card, the season changes, the Oyakata come back before the New Year; two players lay a neutral character", () => {
    const a = (c, r) => G.rounds.after(c, r).join(" ");
    assert.match(a(C(3), 1), /по \*1\* мону на каждую оставшуюся карту/); assert.match(a(C(3), 3), /следующего сезона/);
    assert.match(a(C(3), 12), /забирает своего Ояката/); assert.match(a(C(3), 12), /Нового года/);
    assert.match(a(C(2), 1), /с Солнцем/); assert.match(a(C(2), 2), /с Луной/); assert.match(a(C(2), 7), /Сбросьте блок/);
    for (const r of [3, 12]) { const l = G.rounds.after(C(2), r); assert.ok(l.findIndex(x => /нейтральным/.test(x)) < l.findIndex(x => /Уберите/.test(x)), "the neutral character before the row is cleared, month " + r); }
    const l1 = G.rounds.after(C(2, ["akebono"], { elder: true }), 1); assert.ok(l1.findIndex(x => /нейтральным/.test(x)) < l1.findIndex(x => /крестиками/.test(T(x))), "…and before the city board shifts");
    assert.match(l1.join(" "), /\*нового персонажа\* этого месяца/);
    assert.doesNotMatch(a(C(3), 1), /нейтральн/);
    assert.match(G.rounds.after(C(3), 13).join(" "), /Год завершён/);
  });
  t("iki Akebono p.4–7: the city board shifts, new characters each month, the trade bonuses after a fire, the Elder for two", () => {
    const a = (c, r) => T(G.rounds.after(c, r).join(" ")), ak = C(3, ["akebono"]);
    assert.match(month(ak, 1), /\*нового персонажа\* 1-го месяца/); assert.match(a(ak, 1), /под \*крестиками\*/); assert.match(a(ak, 3), /на реке тоже/); assert.match(a(ak, 1), /заполнятся \*2\* ячейки справа/);
    for (const r of [5, 8, 11]) assert.match(a(ak, r), /шкалы торговли/); assert.doesNotMatch(a(ak, 4), /шкалы торговли/); assert.doesNotMatch(a(C(3), 5), /шкалы торговли/);
    assert.match(a(ak, 3), /Откройте \*2\* личности/); assert.match(T(month(ak, 2)), /на мосту — личность и\/или лодка/);
    assert.match(a(C(2, ["akebono"], { elder: true }), 1), /Старейшина/); assert.doesNotMatch(a(C(2, ["akebono"], { elder: false }), 1), /Старейшина/);
  });
  t("iki setup p.2–3: the board side, 30/60 tokens for each player, 8 mons; Akebono's boards, boats, personalities; the duel", () => {
    const ids = s => BH.setupSteps(s).map(x => x.id);
    assert.match(BH.setupSteps(sess(3)).find(x => x.id === "board").text, /3 жетона \[\*«30\/60»\*\|t3060\]/);
    assert.match(BH.setupSteps(sess(2)).find(x => x.id === "board").text, /для 2 игроков/);
    assert.match(BH.plainText(BH.setupSteps(sess(3)).find(x => x.id === "players").text), /8 монов/);
    assert.ok(!ids(sess(3)).some(id => ["city", "boats", "persons", "newchars", "duel"].includes(id)));
    for (const id of ["city", "boats", "persons", "newchars", "fire"]) assert.ok(ids(sess(3, ["akebono"])).includes(id), id);
    assert.ok(ids(sess(2)).includes("duel") && !ids(sess(2)).includes("first"));
    assert.match(BH.setupSteps(sess(3, ["akebono"])).find(x => x.id === "start-open").text, /откройте \*4\*/, "players + 1");
    assert.match(BH.setupSteps(sess(2, ["akebono"], { elder: true })).find(x => x.id === "duel").text, /Старейшину/);
  });
  t("iki setup p.2–3: two parts — the board, then «Подготовка отдельного игрока» with the wheel; other games: one list", () => {
    const parts = s => (BH.setupParts(s) || []).map(p => p.id + ":" + p.idx.map(k => BH.setupSteps(s)[k].id).join(",")).join(" | ");
    assert.strictEqual(parts(sess(3)), "table:board,tokens,buildings,characters,supply | players:players,markers,start");
    assert.match(parts(sess(2, ["akebono"])), /\| players:duel,players,markers,trade-start,start-open,start$/);
    assert.strictEqual(BH.setupParts(sess(3))[0].name, BH.setupParts(sess(3))[0].short, "one name for the part");
    assert.strictEqual(BH.setupParts(Object.assign({}, sess(3), { gameId: "coconuts" })), null);
    assert.strictEqual(BH.setupParts(sess(3))[1].name, "Подготовка игроков");
    assert.strictEqual(BH.firstOf(G, sess(3)).at, BH.setupSteps(sess(3))[BH.setupParts(sess(3))[1].idx[1]].id, "the wheel inside the players part");
  });
  t("iki setup p.3: the wheel of the first player comes before the markers (stacked from the first); the duel takes the Sun", () => {
    const ids = s => BH.setupSteps(s).map(x => x.id);
    assert.ok(!ids(sess(3)).includes("first"), "the wheel, not a step of text");
    assert.strictEqual(BH.firstOf(G, sess(3)).at, "markers"); assert.match(BH.firstOf(G, sess(3)).hint, /последним был в Японии/);
    assert.strictEqual(BH.firstAt(G, sess(3)), ids(sess(3)).indexOf("markers")); assert.ok(BH.firstAt(G, sess(3)) < ids(sess(3)).indexOf("start"));
    assert.strictEqual(BH.firstOf(G, sess(2)), null); assert.strictEqual(BH.firstAt(G, sess(2)), -1);
    assert.strictEqual(BH.firstAt(BH.game("coconuts"), sess(3)), -1, "other games: the wheel after the setup");
    // after the wheel: back to the setup while a step from the markers on is left — also after «К игре» (status first)
    const mid = (status, done) => { const ss = Object.assign(sess(3), { status }); for (const id of done) ss.setupDone[id] = true; return BH.firstMid(ss); };
    const rest = ids(sess(3)).slice(ids(sess(3)).indexOf("markers"));
    assert.ok(mid("setup", []) && mid("first", []) && mid("first", rest.slice(1)), "steps left");
    assert.ok(!mid("first", rest) && !mid("playing", []), "all done, or the game is on");
    assert.ok(!BH.firstMid(Object.assign(sess(2), { status: "setup" })) && !BH.firstMid(Object.assign({}, sess(3), { gameId: "coconuts", status: "setup" })), "the duel, other games");
    // named once the wheel has chosen: p.3 the markers from the first clockwise; Akebono p.3 the pairs from the last counterclockwise
    const step = id => G.setup.find(x => x.id === id);
    const cx = (n, first, ex) => { const c = BH.ctxOf(sess(n, ex)); const pl = ["a", "b", "c", "d"].slice(0, n); c.firstName = first ? k => pl[(pl.indexOf(first) + k) % n].toUpperCase() : () => null; return c; };
    assert.match(step("markers").text(cx(3, "b")), /стопкой, сверху вниз: \*B\*, \*C\*, \*A\*\./);
    assert.match(step("markers").text(cx(3, null)), /первый игрок сверху, дальше по часовой стрелке/);
    const place = "Карту сразу кладут в \\*свободную\\* дальнюю комнату Нагайи, Кобун — на \\*первый\\* уровень опыта\\.";
    assert.match(T(step("start").text(cx(4, "b", ["akebono"]))), new RegExp("^Пары берут по очереди: \\*A\\*, \\*D\\*, \\*C\\*, \\*B\\*\\.\\nЖетон выполняют сразу\\.\\n" + place + "$"));
    assert.match(step("start").text(cx(3, null, ["akebono"])), /Пары берут с последнего игрока против часовой стрелки/);
    // Akebono p. 3: the pairs are laid out in the step before — the new starting character shuffled in, players + 1 open
    assert.match(T(step("start-open").text(cx(3, null, ["akebono"]))), /Перемешайте нового стартового персонажа с базовыми и откройте \*4\*\.\nНад каждым положите по стартовому жетону\./);
    // p. 3: the base game names the order too (the last player first, as in Akebono); the card goes on the board at once
    assert.match(T(step("start").text(cx(3, "b"))), new RegExp("Выбирают по очереди: \\*A\\*, \\*C\\*, \\*B\\*\\.\\n" + place + "\\nОставшиеся — в коробку\\."));
    assert.match(step("start").text(cx(4, null)), /против часовой стрелки с последнего игрока/); assert.ok(!/Оставшиеся/.test(step("start").text(cx(4, null))));
    // two: the Sun goes first, so the Moon chooses first (the last of the two)
    assert.match(step("start").text(cx(2, null)), /Первым выбирает игрок с \*Луной\*, за ним — с \*Солнцем\*/);
    assert.match(step("start").text(cx(2, null, ["akebono"])), /Первым пару берёт игрок с \*Луной\*/);
    const fq = G.faq.find(f => /первым выбирает стартового/.test(f.q)); assert.ok(fq && fq.src === "disputed", "the order of the base game is our reading");
    assert.ok(!ids(sess(3)).includes("start-place"), "the placing is in the same step");
    assert.match(step("markers").text(cx(2, "b")), /первый игрок сверху/, "the duel: no wheel, no names");
  });
  // the user, 29.11.2026: the words of Akebono's setup explained in the app — where, how many, which side, what it does
  t("iki Akebono pp. 2–3, 9–12: the words of the setup to tap — boats, boat tokens, buildings with an ongoing ability", () => {
    const ak = sess(3, ["akebono"]), st = id => T(BH.setupSteps(ak).find(x => x.id === id).text), tx = id => G.terms[id].text;
    const tv = (id, c) => (typeof G.terms[id].text === "function" ? G.terms[id].text(c) : G.terms[id].text);
    for (const id of ["teaboat", "shopboat", "boats", "cargo", "boattoken"]) assert.ok(BH.termsIn(BH.setupSteps(ak).find(x => x.id === "boats").text).includes(id), id);
    assert.match(st("boats"), /кроме места торговой лодки/); assert.match(st("boats"), /на берегу по номерам, случайной стороной/);
    assert.match(st("boats"), /Если грузовая лодка лежит стороной \*A\*, положите рядом \*3\* жетона лодки/);
    assert.match(tx("teaboat"), /не строят/); assert.match(tx("teaboat"), /\*1\* пару сандалий на \*1\* мешок риса, до \*2\* раз/);
    assert.match(tx("shopboat"), /цифрой \*1\*/); assert.match(tx("shopboat"), /\*3\* мона/);
    assert.match(tx("cargo"), /Сторона \*A\*.*жетон лодки/); assert.match(tx("cargo"), /\*2\* дерева/);
    assert.match(tx("boattoken"), /возвращается к лодке/);
    // the six buildings with an ongoing ability: 3 of the base game (pp. 14–15), 3 of Akebono (pp. 9–10)
    for (const b of ["Деревенский дом", "Смотровая башня", "Поместье императора", "Таверна для моряков", "Общественные бани", "Чайный дом"]) assert.match(tx("ongoing"), new RegExp(b));
    assert.match(st("buildings"), /не больше \*2\*/);
    assert.match(tv("special", BH.ctxOf(ak)), /лекаря/); assert.doesNotMatch(tv("special", BH.ctxOf(sess(3))), /лекаря/);
    // two players (p. 12): three rooms, the extra cost for the centre, no fifth group — not the corners of 3–4 players
    assert.match(tv("extra", BH.ctxOf(sess(2))), /центральн/); assert.doesNotMatch(tv("extra", BH.ctxOf(sess(2))), /Угловые/);
    assert.match(tv("extra", BH.ctxOf(sess(3))), /Угловые места/); assert.match(tv("extra", null), /Угловые места/);
    assert.match(tv("harmony", BH.ctxOf(ak)), /Общественные бани/); assert.doesNotMatch(tv("harmony", null), /бани/);
    // the trade markers and the sailors are the players' own: in the second part, Akebono only
    assert.ok(BH.setupSteps(ak).find(x => x.id === "trade-start").part === "players"); assert.ok(!BH.setupSteps(sess(3)).some(x => x.id === "trade-start"));
    assert.doesNotMatch(st("city"), /моряк|торговли/); assert.match(st("players"), /\*2\* моряка/); assert.doesNotMatch(T(BH.setupSteps(sess(3)).find(x => x.id === "players").text), /моряк/);
    // the persons: the rest go to the box, or a deck with the ferry 5B; the new characters: one of each pair of a month out
    assert.match(st("persons"), /Остальные уберите в коробку, а с паромом 5B сложите колодой/); assert.match(st("newchars"), /из каждой пары уберите одного/);
    assert.match(st("tokens"), /лицом вверх/); assert.match(T(BH.setupSteps(sess(3)).find(x => x.id === "tokens").text), /лицом вниз на границы сезонов/);
  });
  // the user, 30.11.2026: a retired Mounted Samurai at payday — his highest salary (p. 4, 8), the column when he retires
  t("iki Akebono p. 9: the Mounted Samurai on retirement earns at payday, his column chosen when he retires", () => {
    const f = G.faq.find(x => /Конный самурай на покое/.test(x.q));
    assert.ok(f && f.ref === "payday"); assert.match(f.a, /9 Ики/); assert.match(f.a, /сразу, когда уходит на покой/); assert.match(f.a, /4 Ики/);
    assert.ok(BH.searchRules(G, "конный самурай на покое заработок").slice(0, 3).some(h => /Конный самурай/.test(h.title || h.q || "")), "found by the question");
  });
  t("iki: rules, groups, questions refer to real sections; pages 1–16 and of Akebono 1–12", () => {
    const ids = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(ids.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(ids.has(id), "faq group " + id);
    for (const f of G.faq) { assert.ok(ids.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], "faq src " + f.src); }
    assert.ok(G.rules.every(r => (r.page >= 1 && r.page <= 16) || /^([1-9]|1[0-2]) «Акебоно»$/.test(r.page)), "the base book 1–16, Akebono 1–12 named");
    assert.strictEqual(G.rules.filter(r => typeof r.page === "string").length, 9, "every Akebono section points at the Akebono book");
    const grouped = new Set(G.ruleGroups.flatMap(gr => gr.ids)); for (const id of ids) assert.ok(grouped.has(id), "rule in a group: " + id);
  });
  t("iki: every picture is in the repository and in the offline cache", () => {
    const steps = [sess(2), sess(3), sess(2, ["akebono"], { elder: true }), sess(4, ["akebono"])].flatMap(s => BH.setupSteps(s).map(x => x.art));
    const stage = [C(2), C(3), C(3, ["akebono"])].flatMap(c => Array.from({ length: 13 }, (_, i) => BH.stagesOf(G, c, i + 1, 13).map(p => p.art || ""))).flat();
    const html = [G.cover, ...steps, ...stage, ...G.rules.map(r => r.art || "")].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    const list = (sw.match(/const IKI_ART = \[([^\]]*)\]/) || [])[1] || "";
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src);
      assert.ok(src.includes("covers/") ? sw.includes(`"iki"`) : list.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
  });
  console.log(`iki: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // Splendor Duel: the Russian rules of «Стиль Жизни», pages as printed (docs/rules-check.md)
  const G = BH.game("splendorduel"), before = passed;
  const sess = () => ({ gameId: "splendorduel", players: ["a", "b"], exp: [], opts: {}, rounds: [], setupDone: {} });
  const turn = () => BH.stagesOf(G, BH.ctxOf(sess()), 1, 1).map(p => p.title + ": " + p.steps.join(" ")).join(" | ");
  t("splendor duel p.1–2: two players, a race won at once by one of three conditions; the first player at random", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 2);
    assert.ok(BH.isRace(G)); assert.deepStrictEqual([...BH.raceGoals(G, sess()).map(x => x.how)], ["prestige", "crowns", "color"]);
    assert.match(G.first.hint, /случайно/); assert.match(G.first.hint, /1 свиток привилегии/);
  });
  t("splendor duel p.2: setup — 3 decks, the pyramid of 3, 4 and 5 cards, 25 tokens by the spiral, 3 scrolls, 4 Royal cards", () => {
    const st = BH.setupSteps(sess()), txt = st.map(x => x.text).join(" ");
    assert.match(txt, /\*3\* карты третьего уровня, \*4\* второго и \*5\* первого/);
    assert.match(txt, /\*25\* жетонов/); assert.match(txt, /по спирали/); assert.match(txt, /\*3\* свитка привилегий/);
    assert.match(txt, /\*4\* карты королевских особ/); assert.match(txt, /Второй игрок сразу берёт \*1\* свиток/);
    assert.match(G.rules.find(r => r.id === "components").body, /по 4 драгоценных камня каждого из 5 цветов.*2 жемчужины и 3 золота/);
  });
  t("splendor duel p.4–6: the turn — optional scrolls and refill, one mandatory action, tokens in a line without gold", () => {
    const r = turn();
    assert.strictEqual(BH.stagesOf(G, BH.ctxOf(sess()), 1, 1).length, 4);
    assert.match(r, /за каждый возьми с поля 1 жетон камня или жемчужины/); assert.match(r, /\*восполнить\* поле.*соперник берёт свиток/);
    assert.match(r, /Мешочек пуст — восполнять нельзя/); assert.match(r, /сначала \*восполни\* поле/);
    assert.match(r, /\*1–3\* соседних жетона подряд по горизонтали, вертикали или диагонали; золото не бери/);
    assert.match(r, /\*3\* жетона одного цвета или \*2\* жемчужины соперник берёт свиток/);
    assert.match(r, /всего не больше \*3\*/); assert.match(r, /колода пуста — место пустует/); assert.match(r, /цена минус твои \*бонусы\*/); assert.match(r, /Золото заменяет любой жетон/);
  });
  t("splendor duel p.8–9: crowns 3 and 6 bring a Royal card; 10 tokens at the end of a turn; the three conditions", () => {
    const r = turn();
    assert.match(r, /\*3-я\* и \*6-я\* корона/); assert.match(r, /Больше \*10\* жетонов/);
    assert.match(r, /\*20\* очков престижа, \*10\* корон или \*10\* очков на картах одного цвета/);
    const end = G.scoring.end().join(" "); assert.match(end, /включая королевских особ/);
    assert.match(G.rules.find(r => r.id === "victory").body, /разного цвета.*всех ваших картах вместе.*королевских особ/, "the Russian wording explained");
  });
  t("splendor duel p.8: five abilities on the tab «Эффекты»; the copy of a bonus needs a card with a bonus", () => {
    assert.deepStrictEqual([...G.cards.map(k => k.id)], ["again", "copy", "token", "scroll", "steal"]);
    assert.strictEqual(G.cardsTab, "Эффекты");
    assert.match(G.cards.find(k => k.id === "copy").does, /\*купить нельзя\*/);
    assert.match(G.cards.find(k => k.id === "steal").does, /Золото брать нельзя/);
  });
  t("splendor duel: rules, groups, questions refer to real sections; pages 2–12", () => {
    const ids = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(ids.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(ids.has(id), "faq group " + id);
    for (const f of G.faq) assert.ok(ids.has(f.ref), "faq ref " + f.ref);
    assert.ok(G.rules.every(r => r.page >= 2 && r.page <= 12));
    const grouped = new Set(G.ruleGroups.flatMap(gr => gr.ids)); for (const id of ids) assert.ok(grouped.has(id), "rule in a group: " + id);
  });
  t("splendor duel: every picture is in the repository and in the offline cache", () => {
    const html = [G.cover, G.rounds.art, ...BH.setupSteps(sess()).map(s => s.art), ...BH.stagesOf(G, BH.ctxOf(sess()), 1, 1).map(p => p.art), ...G.cards.map(k => k.art), ...G.rules.map(r => r.art || "")].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    assert.strictEqual(srcs.length, 21);
    const list = (sw.match(/const SPLENDORDUEL_ART = \[([^\]]*)\]/) || [])[1] || "";
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src);
      assert.ok(src.includes("covers/") ? sw.includes(`"splendorduel"`) : list.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
  });
  console.log(`splendorduel: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // «Кот в коробке» (Choo Choo Games): docs/rules-check.md, section «Кот в коробке»; pages as printed in the Russian book
  const G = BH.game("catinbox"), before = passed;
  const sess = n => ({ gameId: "catinbox", players: ["a", "b", "c", "d", "e"].slice(0, n), exp: [], opts: {}, rounds: [], setupDone: {} });
  const cx = n => BH.ctxOf(sess(n));
  const pick = (tricks, bid, group, paradox) => ({ picks: Object.assign({ tricks: [tricks] }, bid !== null && bid !== undefined ? { bid: [bid] } : {}, group !== null && group !== undefined ? { group: [group] } : {}), flags: paradox ? { paradox: true } : {} });
  const sc = (n, sel) => BH.calcScore(G, sel, cx(n));
  const ids = grps => grps.map(x => x.id).join(",");
  t("cat in the box p.2–3: 2–5 players; cards 1–5/1–6/1–8/1–9; board sides; research cards; observation tokens with 4 and 2", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 5);
    const txt = n => BH.setupSteps(sess(n)).map(x => x.title + " " + x.text).join(" ");
    assert.match(txt(5), /\*45\* карт котов достоинством от \*1\* до \*9\*/); assert.match(txt(4), /\*40\* карт.*до \*8\*/); assert.match(txt(3), /\*30\* карт.*до \*6\*/); assert.match(txt(2), /\*25\* карт.*до \*5\*/);
    assert.match(txt(5), /стороной «4 5»/); assert.match(txt(4), /стороной «4 5»/); assert.match(txt(3), /стороной «2 3»/); assert.match(txt(2), /стороной «2 3»/);
    assert.match(txt(5), /\*4\* карты исследования \*фиолетовой\*/); assert.match(txt(4), /\*4\* карты.*В первой партии используйте \*белую\*/); assert.match(txt(3), /\*2\* карты.*В первой партии используйте \*белую\*/); assert.match(txt(2), /\*2\* карты исследования \*белой\*/);
    assert.ok(!/наблюдения/.test(txt(5)) && !/наблюдения/.test(txt(3)));
    assert.match(txt(4), /с числом \*9\*/); assert.match(txt(2), /с числом \*6\*/);
    assert.match(txt(4), /\*12\* фишек/); assert.match(txt(4), /\*все крестики\*/); assert.match(txt(4), /последним \*видел кота\*/);
    for (const n of [2, 3, 4, 5]) for (const st of BH.setupSteps(sess(n))) assert.ok(String(st.text).replace(/\*/g, "").split(/\s+/).length <= 30, n + " " + st.id);
  });
  t("cat in the box p.3, 10: as many rounds as players; the first player card moves clockwise each round", () => {
    for (const n of [2, 3, 4, 5]) assert.strictEqual(BH.roundsOf(G, cx(n)), n);
    assert.strictEqual(G.rounds.rotate, "left");
    const s = sess(3); s.first = "b"; assert.deepStrictEqual([0, 1, 2].map(r => BH.leaderAt(s, r)), ["b", "c", "a"]);
    assert.match(G.rounds.after(cx(3), 1).join(" "), /следующему \*по часовой стрелке\*/);
    assert.match(G.rounds.after(cx(3), 3).join(" "), /\*последний\* раунд/);
    for (const n of [2, 3, 4, 5]) for (let r = 1; r <= n; r++) for (const l of G.rounds.after(cx(n), r)) assert.ok(l.replace(/\*/g, "").split(/\s+/).length <= 16, l);
  });
  t("cat in the box p.4, 10: deal 10 (9 for five), discard 1; hypotheses 1–3, for three 1/3/4, none for two", () => {
    const st = (n, i) => BH.stagesOf(G, cx(n), 1, n)[i].steps.join(" ");
    assert.match(st(5, 0), /по \*9\* карт/); assert.match(st(4, 0), /по \*10\* карт/); assert.match(st(3, 0), /только \*1\*, \*3\* или \*4\*/); assert.match(st(2, 0), /Вдвоём \[гипотезы\|hypothesis\] не выдвигают/); assert.match(st(4, 0), /забрать: \*1\*, \*2\* или \*3\*/);
    assert.match(st(4, 0), /сбрось \*1\* карту взакрытую/); assert.match(st(2, 0), /сбрось \*1\* карту/);
    const items = (n, id) => { const g = BH.calcGroups(G, cx(n), pick(1, 1)).find(x => x.id === id); return g ? BH.calcItems(g, cx(n)).join(",") : null; };
    assert.strictEqual(items(4, "bid"), "1,2,3"); assert.strictEqual(items(5, "bid"), "1,2,3"); assert.strictEqual(items(3, "bid"), "1,3,4"); assert.strictEqual(items(2, "bid"), null);
    assert.strictEqual(items(4, "tricks"), "0,1,2,3,4,5,6,7,8"); assert.strictEqual(items(5, "tricks"), "0,1,2,3,4,5,6,7");
    assert.ok(G.calc.groups.every(x => x.single), "one choice in every group");
  });
  t("cat in the box p.5–7: declaring a colour — the two rules, the leader and red, the colour off the lead, the trick", () => {
    const r = BH.stagesOf(G, cx(4), 1, 4).map(p => p.steps.join(" ")).join(" | ");
    assert.match(r, /\*красный\*, синий, жёлтый или зелёный/); assert.match(r, /в его ряду на \[шкале\|scale\] \*свободно\* деление с достоинством карты/); assert.match(r, /накрывает \*твоя фишка\*/);
    assert.match(r, /\[начинаешь кон\|leader\], объявляй \*красный\*, только когда в красном ряду есть фишка игрока или выбора нет/);
    assert.match(r, /убери свою фишку из ячейки \*ведущего\* цвета/); assert.match(r, /у стороны своего планшета этого цвета/);
    assert.match(r, /старшая \*красная\* карта кона, а если красных нет — старшая карта \*ведущего\* цвета/); assert.match(r, /положи её лицом вниз \*отдельной\* стопкой перед собой и начни следующий кон/);
    assert.match(G.faq.find(f => /красный/.test(f.q)).a, /фишка наблюдения не в счёт/); assert.match(G.rules.find(r => r.id === "red-lead").body, /фишка наблюдения не в счёт/);
  });
  t("cat in the box p.8: a paradox ends the tricks at once; without one — until 1 card is left", () => {
    const r = BH.stagesOf(G, cx(4), 1, 4)[3].steps.join(" ");
    assert.match(r, /покажи всем карты в руке и объяви \[\*парадокс\*\|paradox\]/); assert.match(r, /никто не забирает: его карты сбрасывают, а фишки на шкале остаются/); assert.match(r, /не останется по \*1\* карте/);
  });
  t("cat in the box p.9: 1 a trick; the hypothesis came true — plus the largest group; a paradox — minus a trick, no bonus", () => {
    assert.strictEqual(sc(4, pick(2, 2, 5)).score, 7, "Anna: 2 tricks + group of 5 (fig. 3.9, 3.11)");
    assert.strictEqual(sc(4, pick(3, 2, 5)).score, 3, "the hypothesis failed: the tricks only");
    assert.strictEqual(sc(4, pick(3, 3, 4, true)).score, -3, "Igor caused a paradox: −3, no bonus (fig. 3.10)");
    assert.ok(sc(4, pick(3, 3, 4, true)).paradox);
    assert.strictEqual(sc(4, pick(0, 1)).score, 0);
    assert.strictEqual(sc(3, pick(4, 4, 6)).score, 10, "three: a hypothesis of 4");
    assert.strictEqual(sc(4, pick(2, 2)).score, 2, "the group not marked yet: the tricks, and a note");
    assert.match(sc(4, pick(2, 2)).notes.join(), /отметьте группу/);
    assert.match(sc(4, { picks: {}, flags: {} }).notes.join(), /отметьте взятки/);
    assert.strictEqual(sc(4, { picks: { tricks: [2] }, flags: {} }).score, 2, "no hypothesis marked: the tricks");
  });
  t("cat in the box p.9: the group is asked only when the bonus is due", () => {
    const vis = (n, sel) => ids(BH.calcGroups(G, cx(n), sel));
    assert.strictEqual(vis(4, pick(2, 2)), "tricks,bid,group"); assert.strictEqual(vis(4, pick(2, 3)), "tricks,bid");
    assert.strictEqual(vis(4, pick(2, 2, null, true)), "tricks,bid", "a paradox: no bonus"); assert.strictEqual(vis(4, { picks: {}, flags: {} }), "tricks,bid");
    assert.strictEqual(vis(2, pick(4)), "tricks,group"); assert.strictEqual(vis(2, pick(5)), "tricks");
  });
  t("cat in the box p.10–11: two players — no hypotheses, the bonus at 4 tricks or fewer; the example of fig. 5.1", () => {
    assert.strictEqual(sc(2, pick(5)).score, 5, "Igor: 5 tricks, no bonus");
    assert.strictEqual(sc(2, pick(3, null, 3)).score, 6, "Anna: 3 tricks + 3");
    assert.strictEqual(sc(2, pick(0, null, 2)).score, 2);
    assert.strictEqual(sc(2, pick(3, null, 3, true)).score, -3);
    assert.ok(Object.is(sc(4, pick(0, 1, null, true)).score, 0), "a paradox with no tricks is 0, not −0");
    assert.match(G.calc.hint(cx(2)), /^Отметьте у каждого взятки, и приложение посчитает очки/); assert.match(G.calc.hint(cx(4)), /только у того, кто его вызвал/);
    const st = BH.stagesOf(G, cx(2), 1, 2)[0].steps.join(" ");
    assert.match(st, /раздай по \*10\* карт котов, а оставшиеся \*5\*/); assert.match(st, /Открой \*3\* карты/); assert.match(st, /\*зелёного\* ряда/); assert.match(st, /вторую фишку положи в \*жёлтый\* ряд, третью — в \*синий\*/);
  });
  t("cat in the box: the round sheet warns — 8 tricks (7 for five) without a paradox, fewer with one, one paradox only", () => {
    const w = (n, sels) => G.calc.roundWarnings([], sels, cx(n));
    assert.strictEqual(w(4, [pick(2, 2), pick(2, 1), pick(3, 3), pick(1, 1)]).length, 0);
    assert.match(w(4, [pick(2, 2), pick(2, 1), pick(3, 3), pick(2, 1)]).join(), /ровно 8 взяток, а отмечено 9/);
    assert.strictEqual(w(5, [pick(2, 2), pick(2, 1), pick(1, 3), pick(1, 1), pick(1, 1)]).length, 0);
    assert.match(w(5, [pick(2, 2), pick(2, 1), pick(1, 3), pick(1, 1), pick(2, 1)]).join(), /ровно 7/);
    assert.strictEqual(w(4, [pick(2, 2, null, true), pick(2, 1), pick(1, 3), pick(0, 1)]).length, 0);
    assert.match(w(4, [pick(2, 2, null, true), pick(2, 1), pick(3, 3), pick(1, 1)]).join(), /При парадоксе взяток меньше 8/);
    assert.match(w(4, [pick(2, 2, null, true), pick(1, 1, null, true), pick(1, 3), pick(1, 1)]).join(), /у нескольких игроков/);
    assert.strictEqual(w(4, [pick(2, 2), { picks: {}, flags: {} }, pick(3, 3), pick(1, 1)]).length, 0, "not all marked yet");
  });
  t("cat in the box p.10: the end after n rounds; a tie — the most points in the last round, then shared", () => {
    const rd = x => ({ scores: x });
    const s = sess(3);
    s.rounds = [rd({ a: 5, b: 3, c: 2 }), rd({ a: 2, b: 4, c: 2 })];
    assert.ok(!BH.checkEnd(s).over);
    s.rounds.push(rd({ a: 3, b: 3, c: 9 }));
    let e = BH.checkEnd(s); assert.ok(e.over && !e.tie); assert.deepStrictEqual([...e.winners], ["c"]);
    s.rounds[1] = rd({ a: 4, b: 4, c: 2 }); s.rounds[2] = rd({ a: 1, b: 3, c: 0 });   // a 10, b 10, c 4: b scored more in the last round
    e = BH.checkEnd(s); assert.ok(e.over && !e.tie && e.byLast); assert.deepStrictEqual([...e.winners], ["b"]);
    assert.deepStrictEqual([...BH.standings(s).map(x => x.id + x.place)], ["b1", "a2", "c3"]);
    s.rounds[1] = rd({ a: 3, b: 5, c: 2 }); s.rounds[2] = rd({ a: 2, b: 2, c: 0 });   // 10 : 10, 2 : 2 in the last
    e = BH.checkEnd(s); assert.ok(e.over && !e.tie && e.shared); assert.deepStrictEqual([...e.winners].sort(), ["a", "b"]);
    assert.deepStrictEqual([...BH.standings(s).map(x => x.place)], [1, 1, 3]);
    assert.match(G.finishNote(s).text, /делят/);
    s.rounds[1] = rd({ a: 4, b: 4, c: 2 }); s.rounds[2] = rd({ a: 1, b: 3, c: 0 });
    assert.match(G.finishNote(s).text, /больше в последнем раунде: .* — 3 очка/);
    s.rounds.pop(); s.rounds[1] = rd({ a: 5, b: 7, c: 2 });   // 10 : 10 after 2 of 3 rounds: an early end keeps the tie
    assert.deepStrictEqual([...BH.standings(s).map(x => x.place)], [1, 1, 3]); assert.strictEqual(G.finishNote(s), "");
    assert.ok(!BH.checkEnd(Object.assign(sess(3), { rounds: s.rounds, gameId: "crokinole", opts: { tour: true } })).byLast, "other games keep their rule");
  });
  t("cat in the box: rules, groups, questions refer to real sections; pages 2–10", () => {
    const rid = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(rid.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(rid.has(id), "faq group " + id);
    for (const f of G.faq) assert.ok(rid.has(f.ref), "faq ref " + f.ref);
    assert.ok(G.rules.every(r => r.page >= 2 && r.page <= 10));
    const grouped = G.ruleGroups.flatMap(gr => gr.ids); for (const id of rid) assert.strictEqual(grouped.filter(x => x === id).length, 1, "rule in one group: " + id);
    assert.strictEqual(new Set(G.faq.map(f => f.q)).size, G.faq.length);
    assert.ok(BH.searchRules(G, "можно ли ведущему красный").slice(0, 3).some(h => /красн/i.test(h.title)));
    assert.ok(BH.searchRules(G, "парадокс").slice(0, 3).some(h => /Парадокс/.test(h.title)));
  });
  t("cat in the box: every picture is in the repository and in the offline cache", () => {
    const html = [G.cover, ...[2, 3, 4, 5].flatMap(n => [...BH.setupSteps(sess(n)).map(s => s.art), ...BH.stagesOf(G, cx(n), 1, n).map(p => p.art)]), ...G.rules.map(r => r.art || "")].join("");
    assert.strictEqual(G.terms.hypothesis.art(cx(2)), "");
    assert.match(G.terms.hypothesis.art(cx(3)), /hypothesis3\.webp/);
    assert.match(G.terms.hypothesis.art(cx(4)), /hypothesis\.webp/);
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    assert.strictEqual(srcs.length, 15);
    const list = (sw.match(/const CATINBOX_ART = \[([^\]]*)\]/) || [])[1] || "";
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src);
      assert.ok(src.includes("covers/") ? sw.includes(`"catinbox"`) : list.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
  });
  console.log(`catinbox: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // «Мой магазин игрушек» («Стиль Жизни»): docs/rules-check.md, section «Мой магазин игрушек»; pages as printed
  const G = BH.game("toyshop"), before = passed;
  const sess = n => ({ gameId: "toyshop", players: ["a", "b", "c", "d"].slice(0, n), exp: [], opts: {}, rounds: [], setupDone: {} });
  const cx = n => BH.ctxOf(sess(n));
  const turn = () => BH.stagesOf(G, cx(3), 1, 15).map(p => p.title + ": " + p.steps.join(" ")).join(" | ");
  t("toy shop p.2: 2–4 players; the counter, the pawns at the arrow, money, 4 + 4 + 8 awards, a register each, 4 open cards", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 4);
    const txt = BH.setupSteps(sess(3)).map(x => x.text).join(" ");
    assert.match(txt, /\*счётчик монет\*/); assert.match(txt, /у деления \*со стрелочкой\*/); assert.match(txt, /\*жетоны денег\*/);
    assert.match(txt, /\*4\* награды за полную коллекцию, \*4\* награды за большинство одинаковых игрушек и \*8\* запасных/);
    assert.match(txt, /стартовой карточке \*с кассой\*/); assert.match(txt, /Откройте \*4\* верхние карточки/);
    assert.match(G.first.hint, /самый младший/);
  });
  t("toy shop p.3–5: a shop of 4 × 4 — 15 rounds of one card each; the last round leads to the count", () => {
    assert.strictEqual(G.rounds.count, 15); assert.ok(BH.isEndScored(G));
    assert.match(G.rounds.after(cx(3), 1).join(" "), /\*2\* из 16 карточек/);
    assert.match(G.rounds.after(cx(3), 15).join(" "), /\*4 на 4\*.*подсчёту монет/);
  });
  t("toy shop p.3–4: a turn — one of the 4 open cards, a whole side, never turned, 4 × 4; coins by areas; the counter; awards", () => {
    const r = turn();
    assert.strictEqual(BH.stagesOf(G, cx(3), 1, 15).length, 3);
    assert.match(r, /одну из \*4\* открытых карточек/); assert.match(r, /хотя бы \*одной стороной\*: без сдвига и не углом/); assert.match(r, /\*не поворачивай\*/);
    assert.match(r, /\*4 на 4\* карточки, касса может быть где угодно/);
    assert.match(r, /касается \*своего цвета\*, получи монету за каждую игрушку всей области/);
    assert.match(r, /у области кассы \*того же цвета\* приносит хотя бы 1 монету; сама касса не приносит/);
    assert.match(r, /не касается своего цвета, монет за неё нет/); assert.match(r, /проходит деление \*10\*, возьми жетон денег/);
    assert.match(r, /\*5 разных\* игрушек одного типа, а награда за эту коллекцию свободна, возьми её/);
    assert.match(r, /Открой из стопки \*новую\* карточку/); assert.match(r, /по часовой стрелке/);
  });
  t("toy shop p.5–6: the count — 10 a money token, the counter, 5 an award; the example: 3 tokens, 7 on the counter, 2 awards = 47", () => {
    const d = { cards: [], tokens: 3, counter: 7, collection: 1, majority: 1 };
    assert.strictEqual(BH.endTotal(G, d, cx(3)), 47);
    assert.strictEqual(BH.endTotal(G, { cards: [], tokens: 0, counter: 0, collection: 0, majority: 0 }, cx(3)), 0);
    assert.strictEqual(BH.endProblems(G, { cards: [], tokens: 3, counter: 11 }, {}, cx(3)).length, 1, "the counter is up to 10");
    assert.strictEqual(BH.endProblems(G, { cards: [], tokens: 3, collection: 5 }, {}, cx(3)).length, 1, "4 awards of a kind at most");
    assert.strictEqual(BH.endProblems(G, { cards: [], tokens: 3, counter: 10, collection: 4, majority: 4 }, {}, cx(3)).length, 0);
    const steps = G.endScore.steps.join(" ");
    assert.match(steps, /больше всех \*одинаковых\*/); assert.match(steps, /младший берёт цветной жетон, остальные — запасные/); assert.match(steps, /Если фишку уже передвинули, награды не вписывайте/); assert.match(steps, /по \*5\* монет/);
  });
  t("toy shop p.6: the most coins wins (tokens, then the counter — all the coins); equal — all of them win", () => {
    const sh = (tk, ct) => ({ cards: [], tokens: tk, counter: ct, collection: 0, majority: 0 });
    let r = BH.endWinners(G, ["a", "b"], { a: sh(4, 2), b: sh(3, 9) }, cx(2)); assert.deepStrictEqual([...r.winners], ["a"]);
    r = BH.endWinners(G, ["a", "b"], { a: sh(4, 2), b: Object.assign(sh(3, 2), { collection: 2 }) }, cx(2)); assert.deepStrictEqual([...r.winners].sort(), ["a", "b"]);
    assert.ok(!G.endScore.tie, "no tie-breaker row to type");
    assert.match(G.scoring.tieNote, /Если монет поровну, побеждают все/);
  });
  t("toy shop: rules, groups, questions refer to real sections; pages 2–6; 20 toys of 4 types", () => {
    const rid = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(rid.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(rid.has(id), "faq group " + id);
    for (const f of G.faq) assert.ok(rid.has(f.ref), "faq ref " + f.ref);
    assert.ok(G.rules.every(r => r.page >= 2 && r.page <= 6));
    const grouped = G.ruleGroups.flatMap(gr => gr.ids); for (const id of rid) assert.strictEqual(grouped.filter(x => x === id).length, 1, "rule in one group: " + id);
    const types = G.rules.find(r => r.id === "types").body;
    for (const toy of ["мишка", "единорог", "кот", "зайчик", "щенок", "принцесса", "кукла-врач", "балерина", "малыш", "русалочка", "паровоз", "спортивная машинка", "кран", "пожарная машина", "ракета", "мяч", "ролики", "ракетки", "велосипед", "надувной круг"])
      assert.ok(types.includes(toy), toy);
    assert.match(G.rules.find(r => r.id === "coins").body, /5 монет.*2.*1.*2/);
    assert.ok(BH.searchRules(G, "касса монеты").slice(0, 3).some(h => /монет/i.test(h.title)));
  });
  t("toy shop: every picture is in the repository and in the offline cache", () => {
    const html = [G.cover, ...BH.setupSteps(sess(3)).map(s => s.art), ...BH.stagesOf(G, cx(3), 1, 15).map(p => p.art), ...G.rules.map(r => r.art || "")].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    assert.strictEqual(srcs.length, 17);
    const list = (sw.match(/const TOYSHOP_ART = \[([^\]]*)\]/) || [])[1] || "";
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src);
      assert.ok(src.includes("covers/") ? sw.includes(`"toyshop"`) : list.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
  });
  console.log(`toyshop: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // «Коварный Лис» (Outfoxed, «Стиль Жизни»): docs/rules-check.md, section «Коварный Лис»; pages 1–2 of the book
  const G = BH.game("outfoxed"), before = passed;
  const sess = (n, opts) => ({ gameId: "outfoxed", players: ["a", "b", "c", "d"].slice(0, n), exp: [], opts: opts || {}, rounds: [], setupDone: {} });
  const cx = (n, opts) => BH.ctxOf(sess(n, opts));
  const turn = opts => BH.stagesOf(G, cx(3, opts), 0, 0).map(p => p.title + ": " + p.steps.join(" ")).join(" | ");
  t("outfoxed p.1: 2–4 players, 5+; the board, the fox at the start, pawns in the centre, 16 suspects 4 a side and 2 open, the decoder, 12 clues", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 4); assert.strictEqual(G.age, "5+");
    const txt = BH.setupSteps(sess(3)).map(x => x.text).join(" ");
    assert.match(txt, /на начальную клетку с лисом/); assert.match(txt, /в \*центральную\* клетку/);
    assert.match(txt, /\*16\* карт подозреваемых рубашкой вверх вокруг поля, по \*4\* с каждой стороны/); assert.match(txt, /Откройте любые \*две\*/);
    assert.match(txt, /\*окошком вниз\*/); assert.match(txt, /\*никто не смотрит\*/); assert.match(txt, /Перемешайте карты лис/); assert.match(txt, /Остальные карты — в коробку, не глядя/);
    assert.match(txt, /\*12\* жетонов-подсказок/); assert.match(txt, /\*символы следа\*/); assert.match(txt, /\*3\* кубика/);
    assert.match(G.first.hint, /последним ел пирог/);
  });
  t("outfoxed p.1–2: a turn — say it first, 3 paws or 3 eyes, up to 3 throws; else the fox 3 steps; paws walk, not diagonally; the decoder; eyes open 2; think", () => {
    const r = turn();
    assert.strictEqual(BH.stagesOf(G, cx(3), 0, 0).length, 4);
    assert.match(r, /Перед броском скажи/); assert.match(r, /\*следы на всех трёх кубиках\*/); assert.match(r, /\*3 глаза\*/); assert.match(r, /до \*трёх\* раз, подходящие кубики после каждого броска откладывай/);
    assert.match(r, /Лис идёт на \*3 клетки\* по лисьей тропе/);
    assert.match(r, /\*не по диагонали\*/); assert.match(r, /Фишка встала на \*закрытый\* жетон/); assert.match(r, /Фишка не дошла до закрытого жетона/); assert.match(r, /\*Зелёный\* — у Лиса этого нет, \*красный\* — есть/);
    assert.match(r, /любые \*две\* закрытые карты/);
    assert.match(r, /Дешифровщик показал \*зелёный\*: открытые лисы \*с этим предметом\* невиновны/); assert.match(r, /Дешифровщик показал \*красный\*: открытые лисы \*без этого предмета\* невиновны/);
    assert.ok(!/(^|[^а-яё])(дошёл|встал|бросил|открыл)([^а-яё]|$)/i.test(r), "neutral, without -л");
    assert.match(r, /соседу \*слева\*/);
    for (const st of BH.stagesOf(G, cx(3), 0, 0)) { assert.ok(st.steps.length <= 4, st.title); for (const l of st.steps) assert.ok(l.replace(/\*/g, "").split(/\s+/).length <= 16, l); }
  });
  t("outfoxed p.2: the harder variant — the fox goes 4 or 5 steps; one of the two", () => {
    assert.match(turn({ fox4: true }), /Лис идёт на \*4 клетки\*/); assert.match(turn({ fox5: true }), /Лис идёт на \*5 клеток\*/);
    assert.ok(G.options.every(o => o.group === "fox"), "one variant at a time");
  });
  t("outfoxed p.2: the whole table wins or loses — named right or the last card right win; wrong or the den lose; nobody is picked", () => {
    assert.ok(BH.isRace(G) && BH.isTeamRace(G) && BH.isTeam(G)); assert.ok(!BH.isCoop(G), "not The Gang's heists");
    assert.ok(!BH.isTeamRace(BH.game("coconuts")) && BH.isTeam(BH.game("thegang")));
    const gl = BH.raceGoals(G, sess(3)), win = Object.fromEntries(gl.map(x => [x.how, x.win]));
    assert.deepStrictEqual(win, { named: true, last: true, wrong: false, den: false });
    assert.strictEqual(BH.raceGoals(BH.game("coconuts"), sess(3))[0].win, undefined, "a race goal of another game has no team result");
    assert.strictEqual(BH.teamW(G).won, "Лис пойман"); assert.strictEqual(BH.teamW(G).lost, "Лис ускользнул"); assert.strictEqual(BH.teamW(BH.game("thegang")).win, "Победа банды");
    const end = G.scoring.end().join(" ");
    assert.match(end, /назовите его \*вслух\*/); assert.match(end, /Осталась \*одна\* карта/); assert.match(end, /\*норы\* — поражение/);
    // every way it ends is kept in the saved game
    for (const how of ["named", "last", "wrong", "den"]) {
      const n = BH._normalize({ players: [{ id: "a1", name: "Аня" }, { id: "b2", name: "Боря" }], sessions: [{ id: "s1", gameId: "outfoxed", players: ["a1", "b2"], status: "finished", created: 1, rounds: [], winners: [], race: { how } }] });
      assert.strictEqual((n.sessions[0].race || {}).how, how, how);
    }
  });
  t("outfoxed: a team game is not a win of one player in the charts", () => {
    const fin = (id, gameId, winners) => ({ id, gameId, created: 1, finishedAt: 2, players: ["a", "b"], winners, status: "finished", rounds: [] });
    const r = BH.charts.race([fin("s1", "outfoxed", ["a", "b"]), fin("s2", "flip7", ["a"])], ["a", "b"]);
    assert.deepStrictEqual(r.games.map(s => s.id), ["s2"]);
  });
  t("outfoxed: no chances to win in a team game", () => {
    const keep = BH.state.settings; BH.state.settings = Object.assign({}, keep, { chances: true, kidsChances: true });
    try { assert.strictEqual(BH.chances.forPlay(sess(3), G), null); } finally { BH.state.settings = keep; }
  });
  t("outfoxed: rules, groups, questions refer to real sections; pages 1–2", () => {
    const rid = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(rid.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(rid.has(id), "faq group " + id);
    for (const f of G.faq) assert.ok(rid.has(f.ref), "faq ref " + f.ref);
    assert.ok(G.rules.every(r => r.page >= 1 && r.page <= 2));
    const grouped = G.ruleGroups.flatMap(gr => gr.ids); for (const id of rid) assert.strictEqual(grouped.filter(x => x === id).length, 1, "rule in one group: " + id);
    assert.match(G.rules.find(r => r.id === "decoder").body, /<b>зелёный<\/b> — у Коварного Лиса этого предмета нет/);
    assert.ok(BH.searchRules(G, "дешифровщик красный").slice(0, 3).some(h => /Дешифровщик|Размышляйте/i.test(h.title)));
  });
  t("outfoxed: every picture is in the repository and in the offline cache", () => {
    const html = [G.cover, ...BH.setupSteps(sess(3)).map(s => s.art), G.rounds.art, ...BH.stagesOf(G, cx(3), 0, 0).map(p => p.art || ""), ...G.rules.map(r => r.art || "")].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    assert.strictEqual(srcs.length, 17);
    const list = (sw.match(/const OUTFOXED_ART = \[([^\]]*)\]/) || [])[1] || "";
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src);
      assert.ok(src.includes("covers/") ? sw.includes(`"outfoxed"`) : list.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
  });
  console.log(`outfoxed: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // «Дорога ярости: Вендетта» (Thunder Road: Vendetta, Hobby World): docs/rules-check.md, section «Дорога ярости: Вендетта»;
  // pages 2–12 of the Russian book
  const G = BH.game("thunderroad"), before = passed;
  const sess = n => ({ gameId: "thunderroad", players: ["a", "b", "c", "d"].slice(0, n), exp: [], opts: {}, rounds: [], setupDone: {} });
  const cx = n => BH.ctxOf(sess(n));
  const round = n => BH.stagesOf(G, cx(n), 0, 0).map(p => p.title + ": " + p.steps.join(" ")).join(" | ");
  const term = (id, n) => { const t = G.terms[id]; return typeof t.text === "function" ? t.text(n ? cx(n) : null) : t.text; };
  t("thunderroad p.3–4: 2–4 players, 10+; the rear tile 1a or 1b, two more from the pile, the finish line by it; hazards; damage; 5 FX dice; the crews", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 4); assert.strictEqual(G.age, "10+"); assert.strictEqual(G.time, "30–75 мин");
    const txt = n => BH.setupSteps(sess(n)).map(x => x.text).join(" ");
    assert.match(txt(3), /«1а\. Автостоянка» или «1б\. Дорога к руинам»/); assert.match(txt(3), /Верхний положите перед задним — это средний, следующий — передний/);
    assert.match(txt(3), /\[Жетон финиша\|finish\] положите у стопки/);
    assert.match(txt(3), /по \*1\* лицом вниз в каждую \[ячейку опасности\|hazardspace\] трёх фрагментов/);
    assert.match(txt(3), /На стартовом — только где есть число \*3\*/); assert.match(txt(2), /где есть число \*2\*/); assert.match(txt(4), /где есть число \*4\*/);
    assert.match(txt(3), /\[жетоны повреждений\|damage\] и положите стопкой лицом вниз/); assert.match(txt(3), /\*5\* \[кубиков спецэффектов\|fx\]/);
    assert.match(txt(3), /\*3\* \[приборные панели\|dash\], \*3\* машины, \[вертолёт\|chopper\] и \*4\* \{move\|кубика перемещения\}/);
    assert.match(txt(3), /Лишние цвета уберите в коробку/); assert.doesNotMatch(txt(4), /Лишние цвета/);
    assert.match(txt(3), /\*сохраняют\* результат для первого раунда/); assert.match(txt(3), /сумма меньше всех, тот первый игрок/); assert.match(txt(3), /Меньшая сумма у нескольких — перебрасывают все/);
    assert.match(txt(3), /Первый бросает \[кубик дороги\|roaddie\]/);
    assert.match(G.first.hint, /меньше всех в сумме/); assert.match(G.first.hint, /сосед слева/);
  });
  t("thunderroad pp.8–11: a round of four stages — the die and the command, the move, the shot, the end of the turn", () => {
    const st = BH.stagesOf(G, cx(3), 0, 0), r = round(3);
    assert.strictEqual(st.map(p => p.short || p.title).join(), "Кубик,Езда,Огонь,Конец");
    assert.match(r, /кроме первого, начинается с броска: все — \*4\*/); assert.match(r, /исправной\|operable\] машины, которая ещё не ехала; нет такой — в \[накат\|coast\]/);
    assert.match(r, /\*Раз в раунд\* положи ещё кубик на \[команду\|command\]: она сработает \*до\* движения/);
    assert.match(r, /из \[стартовой области\|startarea\] в ячейку \*заднего края\*/); assert.match(r, /тратит все очки кубика \(накат — ровно \*1\* ячейка\), каждый шаг — в \[передний сектор\|arc\]/);
    assert.match(r, /\[столкновение\|slam\]/); assert.match(r, /Ехала только \[по дороге\|terrain\] с начала хода — можешь добавить все очки \[кубика дороги\|roaddie\]/);
    assert.match(r, /на финальном — победа, иначе положи \[новый фрагмент\|newtile\]/);
    assert.match(r, /В первом раунде не стреляют/); assert.match(r, /Можешь выстрелить/); assert.match(r, /Совпал размер — попадание: владелец цели/);
    assert.match(r, /Второй жетон — машина \[неисправна\|inoperable\]/);
    assert.match(r, /\[\*«Конец хода»\*\|dash\]/); assert.match(r, /\[вертолётом\|chopper\] \[уничтожены\|destroyed\] — даже твои/);
    assert.match(r, /к соседу \*слева\*\. Раунд кончается, когда каждый сделал \*3\* хода/); assert.match(r, /передаёт \[кубик дороги\|roaddie\] соседу \*слева\*/);
    assert.ok(!/(^|[^а-яё])(едь|доедь|едьте)([^а-яё]|$)/i.test(BH.plainText(r)), "no «едь»");
    assert.ok(!/(^|[^а-яё])(въехал|ехал|съехал|выбыл|бросил)([^а-яё]|$)/i.test(BH.plainText(r)), "neutral, without -л");
    assert.match(G.rounds.title, /ход/i, "the stages are one turn: the cycle goes back to the start of the turn");
  });
  t("thunderroad p.11: the finish line or the only gang with operable cars; nobody wins as a team; both ends are kept", () => {
    assert.ok(BH.isRace(G) && !BH.isTeam(G) && !BH.isTeamRace(G));
    assert.strictEqual(BH.raceGoals(G, sess(3)).map(x => x.how).join(), "finish,survivor");
    const end3 = G.scoring.end(null, { players: 3 }).join(" "), end2 = G.scoring.end(null, { players: 2 }).join(" ");
    assert.match(end3, /\[выбывает\|out\]/); assert.match(end3, /передний фрагмент \[финальный\|final\]/); assert.match(end2, /Вдвоём, пока оба в игре, \[финальный\|final\] — \*пятый\*/);
    const all = BH.plainText([JSON.stringify(G.terms), end3, end2, G.rules.map(x => x.body).join(" "), G.faq.map(f => f.q + " " + f.a).join(" ")].join(" "));
    assert.ok(!/(^|[^а-яё])(выбыл|едь|едьте|доедь)([^а-яё]|$)/i.test(all), "neutral and standard verbs everywhere");
    for (const how of ["finish", "survivor"]) {
      const n = BH._normalize({ players: [{ id: "a1", name: "Аня" }, { id: "b2", name: "Боря" }], sessions: [{ id: "s1", gameId: "thunderroad", players: ["a1", "b2"], status: "finished", created: 1, rounds: [], winners: ["a1"], race: { how } }] });
      assert.strictEqual((n.sessions[0].race || {}).how, how, how);
    }
  });
  t("thunderroad p.11: the final tile — two players: the fifth; three or four: once a player is out", () => {
    assert.match(term("final", 2), /пятый/); assert.doesNotMatch(term("final", 2), /Втроём|Если игрок выбывает/);
    assert.match(term("final", 3), /Втроём и вчетвером: как только кто-то/); assert.doesNotMatch(term("final", 4), /пятый/);
    assert.match(term("final"), /пятый/); assert.match(term("final"), /Втроём/);
  });
  t("thunderroad pp.6–12: the terms say what the book says — coasting, commands, slams, the shooting die, damage", () => {
    assert.match(term("coast"), /ровно \*1\* ячейку/); assert.match(term("coast"), /не больше \*2\* раз/); assert.match(term("coast"), /Кубик дороги нельзя, стрелять можно/);
    for (const c of ["Авиаудар \\(любой кубик\\)", "Нитро \\(1–3\\)", "Дрифт \\(3–5\\)", "Ремонт \\(6\\)"]) assert.match(term("command"), new RegExp(c));
    assert.match(term("slam"), /\*один раз\* перебросить \*оба\* кубика/); assert.match(term("fx"), /верхняя \(2 грани\) или нижняя \(4 грани\)/);
    assert.match(term("shootdie"), /В малую машину попадают 2 грани из 6, в среднюю — 3, в большую — 4/);
    assert.match(term("terrain"), /Грязь — 2 очка; въехать можно и с последним очком/);
    for (const d of ["Вмятина", "Занос", "Рикошет", "Ступор", "Прыжок"]) assert.match(term("damage"), new RegExp(d));
    assert.match(term("inoperable"), /Новых повреждений она не получает/); assert.match(term("chopper"), /даже ваша/);
    assert.match(term("hazardspace"), /где указано число игроков/);
  });
  t("thunderroad: rules, groups, questions refer to real sections; pages 2–12; search finds the words of the book", () => {
    const rid = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(rid.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(rid.has(id), "faq group " + id);
    for (const f of G.faq) { assert.ok(rid.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], f.src); }
    assert.ok(G.rules.every(r => r.page >= 2 && r.page <= 12));
    const grouped = G.ruleGroups.flatMap(gr => gr.ids); for (const id of rid) assert.strictEqual(grouped.filter(x => x === id).length, 1, "rule in one group: " + id);
    assert.match(G.rules.find(r => r.id === "dice").body, /«L» — большая \(3\)/);
    assert.ok(BH.searchRules(G, "накат").slice(0, 3).some(h => /Накат|кубика|Кубик дороги/i.test(h.title)));
    assert.ok(BH.searchRules(G, "вертолёт уничтожает").slice(0, 4).some(h => /вертол|Препятств|Вертол/i.test(h.title + h.text)));
  });
  t("thunderroad: every picture is in the repository and in the offline cache", () => {
    const html = [G.cover, ...BH.setupSteps(sess(3)).map(s => s.art), G.rounds.art, ...BH.stagesOf(G, cx(3), 0, 0).map(p => p.art || ""), ...G.rules.map(r => r.art || ""),
      ...Object.values(G.terms).map(t => t.art || ""), ...Object.values(G.inlineIcons).map(s => `src="${s}"`)].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    assert.strictEqual(srcs.length, 18);
    const list = (sw.match(/const THUNDERROAD_ART = \[([^\]]*)\]/) || [])[1] || "";
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src);
      assert.ok(src.includes("covers/") ? sw.includes(`"thunderroad"`) : list.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
  });
  console.log(`thunderroad: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // «Цербер» (Cerberus, Эврикус): docs/rules-check.md, section «Цербер»; pages 1–8 of the Russian book
  const G = BH.game("cerberus"), before = passed;
  const sess = n => ({ gameId: "cerberus", players: ["a", "b", "c", "d", "e", "f", "g"].slice(0, n), exp: [], opts: {}, rounds: [], setupDone: {} });
  const cx = n => BH.ctxOf(sess(n));
  const term = (id, n) => { const t = G.terms[id]; return typeof t.text === "function" ? t.text(n ? cx(n) : null) : t.text; };
  t("cerberus p.1: 3–7 players, 10+; the board, Cerberus in his den, the boats face down, the heroes at the Gates of Hell, the die on the rage track", () => {
    assert.strictEqual(G.players.min, 3); assert.strictEqual(G.players.max, 7); assert.strictEqual(G.age, "10+");
    const txt = n => BH.setupSteps(sess(n)).map(x => x.text).join(" ");
    assert.match(txt(4), /стартовый участок, \*2\* любых промежуточных и \[финальный\|finalboard\]/); assert.match(txt(4), /Лишний промежуточный уберите в коробку/); assert.match(txt(4), /\[Логово Цербера\|den\]/);
    assert.match(txt(4), /Перемешайте \*3\* \[лодки\|boat\] и положите рубашкой вверх/); assert.match(txt(4), /\[Врата ада\|gates\] и берёт \*4\* \[карты действий\|action\] своего цвета/);
    assert.match(txt(4), /для \*4\* игроков, цифрой \*3\* вверх; 4–6 сделают игру сложнее/); assert.match(txt(3), /для \*3\* игроков, цифрой \*5\* вверх; 6 сделает игру сложнее/);
    assert.match(txt(4), /Оставшиеся фишки героев/); assert.doesNotMatch(txt(7), /Оставшиеся фишки/);
    assert.match(txt(4), /Отдельно перемешайте \[карты поддержки\|survival\] и \[карты коварства\|betrayal\]/);
    assert.match(G.first.hint, /самый добрый/); assert.match(G.first.hint, /по часовой стрелке/);
    assert.match(term("difficulty", 4), /выше 3/); assert.match(term("difficulty", 3), /начинает с \*5\*/); assert.match(term("difficulty"), /\*10\*/);
  });
  t("cerberus pp.3–6: a turn in four stages — the action card, one support or betrayal card, the spaces and the boat, the end and the hunt", () => {
    const st = BH.stagesOf(G, cx(4), 0, 0), r = st.map(p => p.steps.join(" ")).join(" | ");
    assert.strictEqual(st.map(p => p.short).join(), "Карта,Бонус,Поле,Конец");
    assert.match(r, /Разыграй \*1\* \[карту действия\|action\]/); assert.match(r, /Если заплатить нечем, этот эффект выбрать нельзя/);
    assert.match(r, /можешь сыграть \*одну\* \[карту поддержки\|survival\]/); assert.match(r, /\*одну\* \[карту коварства\|betrayal\]/);
    assert.match(r, /Фишка \*остановилась\* на \[клетке с эффектом\|effectspace\]/); assert.match(r, /открой ближайшую \[лодку\|boat\]/);
    assert.match(r, /последней клетке \[шкалы ярости\|rage\] — начинается \[охота\|hunt\]/);
    assert.ok(!/(^|[^а-яё])(дошёл|остановился|прошёл|поймал|встал)([^а-яё]|$)/i.test(BH.plainText(r)), "neutral, without -л about the player");
  });
  t("cerberus p.6: several players win — everyone in the boat, or everyone on Cerberus' side (or nobody); both ends are kept", () => {
    assert.ok(BH.isRace(G) && !BH.isTeam(G));
    const goals = BH.raceGoals(G, sess(4));
    assert.strictEqual(goals.map(x => x.how).join(), "boat,cerberus");
    assert.ok(goals.every(x => x.many)); assert.strictEqual(goals[0].min, 1); assert.strictEqual(goals[1].min, 0); assert.strictEqual(goals[1].nobody, "Победа Цербера");
    assert.ok(!BH.raceGoals(BH.game("thunderroad"), sess(3)).some(x => x.many), "other races keep one winner");
    for (const how of ["boat", "cerberus"]) {
      const n = BH._normalize({ players: [{ id: "a1", name: "Аня" }, { id: "b2", name: "Боря" }, { id: "c3", name: "Ева" }], sessions: [{ id: "s1", gameId: "cerberus", players: ["a1", "b2", "c3"], status: "finished", created: 1, rounds: [], winners: ["a1", "b2"], race: { how } }] });
      assert.strictEqual((n.sessions[0].race || {}).how, how, how); assert.strictEqual(n.sessions[0].winners.join(), "a1,b2");
    }
    const end = G.scoring.end().join(" ");
    assert.match(end, /в лодке побеждают/); assert.match(end, /меньше, чем мест в открытой лодке/); assert.match(end, /Пойманные последним ходом на сторону Цербера не переходят/);
  });
  t("cerberus pp.4–6: the terms say what the book says — the hunt, the capture, Cerberus' side, the boat", () => {
    assert.match(term("hunt"), /только в конце хода/); assert.match(term("hunt"), /\+1 \(не больше 8\)/);
    assert.match(term("captured"), /порядок выбирает действующий игрок/); assert.match(term("captured"), /на предыдущую/); assert.match(term("captured"), /кубик сдвигают на клетку вперёд/); assert.match(term("captured", 3), /втроём \*5\*/);
    assert.match(term("speed", 4), /Карта сдвигает кубик по шкале — цифра не меняется/); assert.match(term("speed", 3), /минимальным значением партии \(\*5\*/);
    assert.match(term("side"), /\*2\* — если вас поймали на \[Вратах ада\|gates\] или раньше, \*1\* — после Врат/); assert.match(term("side"), /Сбросьте все карты поддержки/);
    assert.match(term("dark"), /два героя, пойманные последними, сразу проигрывают/);
    assert.match(term("finalboard"), /сразу проигрывает/); assert.match(term("seat"), /мест нет — фишка останавливается на клетке перед лодкой/i);
    assert.match(term("cost"), /не ниже \*3\*/); assert.match(term("speed", 3), /цифрой \*5\*/); assert.match(term("rage", 5), /для \*5\* игроков/);
    assert.match(term("effectspace"), /Цербер эффекты клеток не выполняет/); assert.match(term("bridge"), /рвётся/);
  });
  t("cerberus: rules, groups, questions refer to real sections; pages 1–8; search finds the words of the book", () => {
    const rid = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(rid.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(rid.has(id), "faq group " + id);
    for (const f of G.faq) assert.ok(rid.has(f.ref), "faq ref " + f.ref);
    assert.ok(G.rules.every(r => r.page >= 1 && r.page <= 8));
    const grouped = G.ruleGroups.flatMap(gr => gr.ids); for (const id of rid) assert.strictEqual(grouped.filter(x => x === id).length, 1, "rule in one group: " + id);
    for (const c of ["Жертва", "Фаворитизм", "Эгоизм", "Беспринципность", "Отчаяние", "Высокомерие", "Малодушие"]) assert.match(G.rules.find(r => r.id === "survivalcards").body, new RegExp(c));
    for (const c of ["Засада", "Предательство", "Расправа", "Вредительство", "Вероломство", "Уловка"]) assert.match(G.rules.find(r => r.id === "betrayalcards").body, new RegExp(c));
    assert.ok(BH.searchRules(G, "охота").slice(0, 3).some(h => /Охота/i.test(h.title || h.q || "")));
    assert.ok(BH.searchRules(G, "лодка").slice(0, 4).some(h => /лодк|Спасение/i.test((h.title || "") + (h.q || ""))));
  });
  t("cerberus: road tab («Дорога») covers all 3 segment topics and all 6 special places, with valid terms and cached pictures", () => {
    assert.strictEqual(G.cardsTab, "Дорога");
    const cards = BH.raceCards(G, sess(4));
    assert.strictEqual(cards.map(x => x.id).join(), "start,effects,finish,steps,ledge,ropeway,lift,bridge,portal");
    for (const k of cards) {
      assert.ok(k.group && k.name && k.does && k.art, k.id);
      for (const tid of BH.termsIn(k.does)) assert.ok(BH.termOf("cerberus", tid), `cerberus card ${k.id}: unknown term ${tid}`);
    }
    const html = [G.cover, ...BH.setupSteps(sess(4)).map(s => s.art), G.rounds.art, ...BH.stagesOf(G, cx(4), 0, 0).map(p => p.art || ""), ...G.rules.map(r => r.art || ""),
      ...Object.values(G.terms).map(t => t.art || ""), ...cards.map(k => k.art || "")].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    assert.strictEqual(srcs.length, 27);
    const list = (sw.match(/const CERBERUS_ART = \[([^\]]*)\]/) || [])[1] || "";
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src);
      assert.ok(src.includes("covers/") ? sw.includes(`"cerberus"`) : list.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
    assert.match(sw, /"games\/cerberus\.js"/); assert.match(fs.readFileSync(path.join(__dirname, "../app/index.html"), "utf8"), /games\/cerberus\.js/);
  });
  console.log(`cerberus: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // «Скоростные каракули» (Doodle Dash, Звезда): docs/rules-check.md, section «Скоростные каракули»; pages 1–4 of the book
  const G = BH.game("doodledash"), before = passed;
  const ids = ["a", "b", "c", "d", "e", "f", "g"];
  const sess = n => ({ gameId: "doodledash", players: ids.slice(0, n), exp: [], opts: {}, rounds: [], setupDone: {}, first: "a" });
  const cx = n => BH.ctxOf(sess(n));
  t("doodledash p.1: 3–7 players, 10+; the stack — 2 cards a player, three or four — 12; boards, tokens aside, the pawn and the die (three: no pawn)", () => {
    assert.strictEqual(G.players.min, 3); assert.strictEqual(G.players.max, 7); assert.strictEqual(G.age, "10+");
    assert.strictEqual([3, 4, 5, 6, 7].map(n => BH.roundsOf(G, cx(n))).join(), "12,12,10,12,14");
    const txt = n => BH.setupSteps(sess(n)).map(x => x.text).join(" ");
    assert.match(txt(5), /\[стопку\|stack\] из \*10\* лицом вниз/); assert.match(txt(3), /из \*12\* лицом вниз на край стола\./); assert.match(txt(5), /по 2 на каждого игрока/);
    assert.match(txt(4), /Лишние планшеты и маркеры уберите в коробку/); assert.doesNotMatch(txt(7), /Лишние планшеты/);
    assert.match(txt(3), /Втроём \[фишку\|token\] уберите в коробку/); assert.match(txt(4), /Положите \[фишку\|token\] и \[кубик\|die\]/);
    assert.match(G.first.hint, /самый старший/); assert.match(G.first.hint, /сосед слева/);
  });
  t("doodledash pp.2–3: a round in three stages — the word, the drawing, the guessing; three players: the die instead of the pawn", () => {
    const r = n => BH.stagesOf(G, cx(n), 0, 0).map(p => p.steps.join(" ")).join(" | ");
    assert.strictEqual(BH.stagesOf(G, cx(4), 0, 0).map(p => p.short).join(), "Слово,Рисунок,Угадать");
    assert.match(r(4), /называет цифру от \*1\* до \*7\*/); assert.match(r(4), /хватает \[фишку\|token\]/); assert.match(r(4), /\[остальные показывают разом|showing]. Догадка верна — очко им всем и отгадывающему\|showing\]: угадали — очко им всем и отгадывающему/);
    assert.match(r(4), /Все планшеты лежат лицом вниз\?/);
    assert.match(r(3), /Втроём фишки нет/); assert.doesNotMatch(r(3), /\|token\]/);
    assert.match(r(4), /\*одна\* \[догадка\|guess\]/);
    assert.ok(!/(^|[^а-яё])(закончил|угадал|успел|нарисовал|ошибся|взял)([^а-яё]|$)/i.test(BH.plainText(r(4) + r(3))), "neutral, without -л");
    assert.strictEqual(G.rounds.leaderLabel, "Отгадывающий"); assert.strictEqual(BH.leaderAt(sess(4), 1), "b", "the guesser moves to the left");
    // a round deleted in the middle: the written rounds keep their guessers, the next one is the left neighbour of the last
    const d = sess(5); d.rounds = ["a", "b", "c", "d", "e"].map(l => ({ leader: l, scores: BH.guessScores(d.players, l, []) }));
    d.rounds.splice(1, 1);
    assert.strictEqual(d.rounds.map((rd, j) => BH.leaderAt(d, j)).join(), "a,c,d,e", "written rounds keep their guessers");
    assert.strictEqual(BH.leaderAt(d, d.rounds.length), "a", "after «e» — «a», not «e» again");
    assert.ok(BH.manyWin({ gameId: "doodledash", winners: ["a", "b"] }), "equal points share the victory — not a tie");
  });
  t("doodledash p.3: a point to the guessed artist(s) and one to the guesser; nobody guessed — no points; the guesser is never an artist", () => {
    const P = ["a", "b", "c", "d", "e"];
    assert.deepStrictEqual({ ...BH.guessScores(P, "a", ["c"]) }, { a: 1, b: 0, c: 1, d: 0, e: 0 });
    assert.deepStrictEqual({ ...BH.guessScores(P, "a", ["d", "e"]) }, { a: 1, b: 0, c: 0, d: 1, e: 1 }, "the last show together: each of them and the guesser");
    assert.deepStrictEqual({ ...BH.guessScores(P, "a", []) }, { a: 0, b: 0, c: 0, d: 0, e: 0 });
    assert.deepStrictEqual({ ...BH.guessScores(P, "a", ["a"]) }, { a: 0, b: 0, c: 0, d: 0, e: 0 }, "the guesser marked as an artist does not count");
    assert.ok(G.scoring.guess && G.scoring.guess.ask && G.scoring.guess.none);
  });
  t("doodledash p.4: the game ends after the round with the last card; the most points wins, equal — a shared victory", () => {
    // three players: the guesser in turn guesses the next one, four times round — everybody 8 points
    const s = sess(3); s.status = "playing";
    for (let i = 0; i < 11; i++) s.rounds.push({ scores: BH.guessScores(s.players, BH.leaderAt(s, i), [BH.leaderAt(s, i + 1)]) });
    assert.strictEqual(BH.checkEnd(s).over, false, "11 of 12 rounds");
    s.rounds.push({ scores: BH.guessScores(s.players, BH.leaderAt(s, 11), [BH.leaderAt(s, 12)]) });
    const e = BH.checkEnd(s); assert.strictEqual(e.over, true); assert.strictEqual(BH.totals(s).a, 8);
    assert.strictEqual(e.winners.length, 3, "everybody 8 points"); assert.strictEqual(e.tie, false, "no tie to settle: the book shares the victory"); assert.strictEqual(e.shared, true);
    s.rounds[11] = { scores: BH.guessScores(s.players, BH.leaderAt(s, 11), []) };
    assert.strictEqual(BH.checkEnd(s).winners.join(), ["a", "b", "c"].filter(id => id !== BH.leaderAt(s, 11) && id !== BH.leaderAt(s, 12)).join(), "nobody guessed last: the one who scored then is ahead");
    assert.match(G.scoring.tieNote, /делят победу/);
  });
  t("doodledash: rules, groups, questions refer to real sections; pages 1–4; the terms say what the book says", () => {
    const rid = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(rid.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(rid.has(id), "faq group " + id);
    for (const f of G.faq) assert.ok(rid.has(f.ref), "faq ref " + f.ref);
    assert.ok(G.rules.every(r => r.page >= 1 && r.page <= 4));
    const grouped = G.ruleGroups.flatMap(gr => gr.ids); for (const id of rid) assert.strictEqual(grouped.filter(x => x === id).length, 1, "rule in one group: " + id);
    const term = (id, n) => { const tm = G.terms[id]; return typeof tm.text === "function" ? tm.text(n ? cx(n) : null) : tm.text; };
    assert.match(term("forbidden"), /буквы и цифры/); assert.match(term("forbidden"), /стрелки, знаки валют, ноты/);
    assert.match(term("token"), /самый младший/); assert.match(term("token", 3), /Втроём фишку убирают в коробку/);
    assert.match(term("die", 3), /\*первым\*/); assert.match(term("die", 4), /\*вторым\*/);
    assert.match(term("guess"), /множественное число/); assert.match(term("stack", 6), /\*12\*/);
    assert.ok(BH.searchRules(G, "стрелки").slice(0, 3).some(h => /Пояснения|стрелки/i.test((h.title || "") + (h.q || ""))));
  });
  t("doodledash: every picture is in the repository and in the offline cache", () => {
    const cards = [G.cover, ...G.rules.map(r => r.art || "")];
    for (let n = 3; n <= 7; n++) {
      const setup = BH.setupSteps(sess(n));
      const stages = BH.stagesOf(G, cx(n), 0, 0);
      const termArt = Object.values(G.terms).map(term => typeof term.art === "function" ? term.art(cx(n)) : term.art || "");
      const suffix = n === 3 ? "3" : "";
      assert.ok(setup.find(step => step.id === "center").art.includes(`/center${suffix}.webp`));
      assert.ok(stages[2].art.includes(`/guess${suffix}.webp`));
      assert.ok(G.terms.showing.art(cx(n)).includes(`/guess${suffix}.webp`));
      cards.push(...setup.map(step => step.art), ...stages.map(stage => stage.art), ...termArt);
    }
    const html = cards.join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    assert.strictEqual(srcs.length, 15);
    const list = (sw.match(/const DOODLEDASH_ART = \[([^\]]*)\]/) || [])[1] || "";
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src);
      assert.ok(src.includes("covers/") ? sw.includes(`"doodledash"`) : list.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
    assert.match(sw, /"games\/doodledash\.js"/); assert.match(fs.readFileSync(path.join(__dirname, "../app/index.html"), "utf8"), /games\/doodledash\.js/);
  });
  console.log(`doodledash: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // «Корова 006» (6 nimmt! / Take 5, Стиль Жизни): docs/rules-check.md, section «Корова 006»; pages 1–2 of the book
  const G = BH.game("korova"), before = passed;
  const ids = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"];
  const sess = (n, opts) => ({ gameId: "korova", players: ids.slice(0, n), exp: [], opts: opts || {}, rounds: [], setupDone: {} });
  const cx = (n, o) => BH.ctxOf(sess(n, o));
  t("korova p.1: 2–10 players, 8+; 104 cards, the heads by rank — 5s: 2, 10s: 3, doubles: 5, 55: 7, the rest: 1 (171 in all)", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 10); assert.strictEqual(G.age, "8+");
    const h = BH.korovaHeads;
    assert.strictEqual([1, 5, 10, 11, 15, 20, 22, 55, 77, 100, 104].map(h).join(), "1,2,3,5,2,3,5,7,5,3,1");
    let sum = 0; for (let n = 1; n <= 104; n++) sum += h(n); assert.strictEqual(sum, 171);
    assert.ok(!BH.firstOf(G, sess(4)), "everybody plays at once — no first player"); assert.strictEqual(G.rounds.leader, false);
  });
  t("korova pp.1–2: the deal — 10 cards each and 4 rows; the tactical variant (2–4 only): cards 1 to 10 × players + 4, picked in turn", () => {
    const txt = (n, o) => BH.setupSteps(sess(n, o)).map(x => x.text).join(" ");
    assert.match(txt(5), /[Рр]аздайте всем по \*10\*/); assert.match(txt(5), /Выложите ещё \*4\* карточки лицом вверх/); assert.match(txt(5), /отложите до следующего раунда/);
    assert.match(txt(3, { tactic: true }), /с \*1\* по \*34\*/); assert.match(txt(4, { tactic: true }), /с \*1\* по \*44\*/); assert.match(txt(3, { tactic: true }), /На столе остались \*4\* карточки/);
    assert.match(txt(5, { tactic: true }), /[Рр]аздайте всем по \*10\*/, "five players — no tactical variant");
    assert.strictEqual(BH.setupSteps(sess(5)).map(s => s.id).join(), "shuffle,deal,rows");
    assert.strictEqual(BH.setupSteps(sess(3, { tactic: true })).map(s => s.id).join(), "deal,rows");
    const opt = G.options.find(o => o.id === "tactic"); assert.ok(opt.when(cx(4)) && !opt.when(cx(5)));
  });
  t("korova p.1: a turn — choose, reveal together, the lowest first; the four rules; a round is 10 turns, then all 104 cards again", () => {
    const st = BH.stagesOf(G, cx(4), 0, 0), r = st.map(p => p.steps.join(" ")).join(" | ");
    assert.strictEqual(st.map(p => p.short).join(), "Выбор,Ряды");
    assert.match(r, /рубашкой вверх/); assert.match(r, /переворачивают одновременно/); assert.match(r, /начиная с самой маленькой/);
    assert.match(r, /\[шестая\|sixth\]/); assert.match(r, /\[забери любой ряд\|lowest\]/); assert.match(r, /не бери их в руку/);
    const after = G.rounds.after(cx(4), 1).join(" ");
    assert.match(after, /\*10\* ходов/); assert.match(after, /\*104\* карточки/); assert.match(after, /\*66\*/);
    assert.match(G.rounds.after(cx(3, { tactic: true }), 1).join(" "), /с \*1\* по \*34\*/);
    assert.ok(!/(^|[^а-яё])(набрал|забрал|сыграл|положил|выбрал)([^а-яё]|$)/i.test(BH.plainText(r + after)), "neutral, without -л");
  });
  t("korova p.1: the game ends once someone has 66 or more; the fewest points wins; the book says nothing of a tie", () => {
    assert.strictEqual(G.scoring.target, 66); assert.ok(G.scoring.lowerWins); assert.ok(!G.scoring.tieShare);
    const s = sess(3); s.status = "playing";
    s.rounds.push({ scores: { a: 20, b: 30, c: 10 } }); assert.strictEqual(BH.checkEnd(s).over, false);
    s.rounds.push({ scores: { a: 10, b: 36, c: 15 } });
    const e = BH.checkEnd(s); assert.strictEqual(e.over, true, "b: 66"); assert.strictEqual(e.winners.join(), "c", "the fewest: c with 25");
    s.rounds[1] = { scores: { a: 5, b: 36, c: 15 } }; assert.strictEqual(BH.checkEnd(s).tie, true, "a and c both 25");
    assert.match(G.scoring.roundHint, /головы коров/);
  });
  t("korova: rules, groups, questions refer to real sections; pages 1–2", () => {
    const rid = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(rid.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(rid.has(id), "faq group " + id);
    for (const f of G.faq) { assert.ok(rid.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], f.src); }
    assert.ok(G.rules.every(r => r.page >= 1 && r.page <= 2));
    const grouped = G.ruleGroups.flatMap(gr => gr.ids); for (const id of rid) assert.strictEqual(grouped.filter(x => x === id).length, 1, "rule in one group: " + id);
    assert.ok(BH.searchRules(G, "шестая корова").slice(0, 3).some(h => /правил|шест/i.test((h.title || "") + (h.q || ""))));
  });
  t("korova: every picture is in the repository and in the offline cache", () => {
    const html = [G.cover, ...BH.setupSteps(sess(4)).map(s => s.art), ...BH.setupSteps(sess(3, { tactic: true })).map(s => s.art), ...BH.stagesOf(G, cx(4), 0, 0).map(p => p.art || ""),
      ...G.rules.map(r => r.art || ""), ...Object.values(G.terms).map(tm => tm.art || "")].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    assert.strictEqual(srcs.length, 12);
    const list = (sw.match(/const KOROVA_ART = \[([^\]]*)\]/) || [])[1] || "";
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src);
      assert.ok(src.includes("covers/") ? sw.includes(`"korova"`) : list.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
    assert.match(sw, /"games\/korova\.js"/); assert.match(fs.readFileSync(path.join(__dirname, "../app/index.html"), "utf8"), /games\/korova\.js/);
  });
  console.log(`korova: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // «Совпадение» (SiXeS, Hobby World): docs/rules-check.md, section «Совпадение»; pages 1–6 of the book
  const G = BH.game("sixes"), before = passed;
  const ids = ["a", "b", "c", "d", "e", "f", "g", "h"];
  const sess = n => ({ gameId: "sixes", players: ids.slice(0, n), exp: [], opts: {}, rounds: [], setupDone: {} });
  const cx = (n, round) => Object.assign(BH.ctxOf(sess(n)), { round });
  const pick = (k, n) => ({ picks: { [k]: [n] }, flags: {} });
  t("sixes p.1: 3–8 players, 10+; three stacks, a sheet each, the criterion chosen before the game; the first leader at random", () => {
    assert.strictEqual(G.players.min, 3); assert.strictEqual(G.players.max, 8); assert.strictEqual(G.age, "10+");
    const txt = BH.setupSteps(sess(4)).map(x => x.text).join(" ");
    assert.match(txt, /листу из блокнота/); assert.match(txt, /ручку или карандаш/); assert.match(txt, /\*1 минуту\*/);
    assert.match(txt, /три стопки/); assert.match(txt, /каждую стопку отдельно/); assert.match(txt, /высокий, средний или низкий/);
    assert.strictEqual(BH.setupSteps(sess(4)).map(s => s.id).join(), "sheets,decks,levels");
    assert.ok(BH.firstOf(G, sess(4)), "the wheel chooses the first leader"); assert.strictEqual(G.rounds.rotate, "left"); assert.strictEqual(G.rounds.leaderLabel, "Ведущий");
  });
  t("sixes p.1: six rounds — 1 and 4 «Совы», 2 and 5 «Жаворонки», 3 and 6 «Блиц»; the stages follow the kind", () => {
    assert.strictEqual(BH.roundsOf(G, cx(4)), 6);
    assert.strictEqual([1, 2, 3, 4, 5, 6].map(BH.sixesKind).join(), "owls,larks,blitz,owls,larks,blitz");
    assert.strictEqual([1, 2, 3, 4, 5, 6].map(r => G.rounds.kind(cx(4), r)).join(), "«Совы»,«Жаворонки»,«Блиц»,«Совы»,«Жаворонки»,«Блиц»");
    const firstStageArt = [1, 2, 3, 4, 5, 6].map(r => BH.stagesOf(G, cx(4), r, 6)[0].art);
    for (const [i, key] of ["card", "decks", "decks", "card", "decks", "decks"].entries()) {
      assert.ok(firstStageArt[i].includes("sixes-art/" + key + ".webp"));
    }
    const st = r => BH.stagesOf(G, cx(4), r, 6).map(p => p.steps.join(" ")).join(" | ");
    assert.strictEqual(BH.stagesOf(G, cx(4), 1, 6).map(p => p.short).join(), "Карта,Ответы,Очки");
    assert.match(st(1), /\[«Совы»\|owls\]/); assert.match(st(1), /\*обводят\*/); assert.match(st(1), /\*необведённые\*/); assert.match(st(1), /самых популярных/);
    assert.match(st(2), /\[«Жаворонки»\|larks\]/); assert.match(st(2), /\*зачёркивают\*/); assert.match(st(2), /\*незачёркнутые\*/); assert.match(st(2), /из этой категории/);
    assert.match(st(3), /\[«Блиц»\|blitz\]/); assert.match(st(3), /все \*6\* категорий/); assert.match(st(3), /по \*1\*/); assert.match(st(3), /\*обводят\*/);
    for (const r of [1, 2, 3]) { assert.match(st(r), /\*1 минуту\*/); assert.match(st(r), /однокоренные/); assert.match(st(r), /по часовой стрелке/); }
    assert.match(G.rounds.after(cx(4), 1).join(" "), /«Жаворонки»/); assert.match(G.rounds.after(cx(4), 2).join(" "), /не зачёркнуто/);
    assert.match(G.rounds.after(cx(4), 6).join(" "), /\*последний\*/); assert.ok(!/сосед слева/.test(G.rounds.after(cx(4), 6).join(" ")));
    const all = [1, 2, 3, 4, 5, 6].map(r => st(r) + " " + G.rounds.after(cx(4), r).join(" ")).join(" ");
    assert.ok(!/(^|[^а-яё])(набрал|выбрал|прочитал|написал)([^а-яё]|$)/i.test(BH.plainText(all)), "neutral, without -л");
  });
  t("sixes pp.3–4: a point for each answer that counts; all six — one more; «Жаворонки» count what is not crossed out", () => {
    const sc = (r, sel) => BH.calcScore(G, sel, cx(4, r));
    assert.strictEqual(sc(1, pick("hit", 4)).score, 4); assert.strictEqual(sc(1, pick("hit", 0)).score, 0);
    const six = sc(1, pick("hit", 6)); assert.strictEqual(six.score, 7); assert.ok(six.bonus);
    assert.strictEqual(sc(3, pick("hit", 6)).score, 7, "«Блиц» as «Совы»"); assert.strictEqual(sc(3, pick("hit", 5)).score, 5);
    assert.strictEqual(sc(2, pick("keep", 6)).score, 7, "«Жаворонки»: none matched — +1"); assert.strictEqual(sc(2, pick("keep", 3)).score, 3);
    assert.strictEqual(sc(2, pick("hit", 6)).score, 0, "«Жаворонки» do not read the circled count");
    const groups = r => BH.calcGroups(G, cx(4, r)).map(g => g.id).join();
    assert.strictEqual(groups(1), "hit"); assert.strictEqual(groups(2), "keep"); assert.strictEqual(groups(3), "hit"); assert.strictEqual(groups(5), "keep");
    assert.ok(G.calc.groups.every(g => g.single && g.next && g.items.join() === "0,1,2,3,4,5,6"));
    assert.match(G.calc.hint(cx(4, 2)), /не зачёркнуто/); assert.match(G.calc.hint(cx(4, 3)), /«Блиц».*обведено/);
    // one player alone cannot have matches in «Совы» and «Блиц»; in «Жаворонки» nothing to warn
    const warn = (r, ns) => G.calc.roundWarnings([], ns.map(n => pick(r === 2 ? "keep" : "hit", n)), cx(ns.length, r));
    assert.strictEqual(warn(1, [3, 0, 0]).length, 1); assert.strictEqual(warn(1, [3, 2, 0]).length, 0); assert.strictEqual(warn(1, [0, 0, 0]).length, 0); assert.strictEqual(warn(2, [3, 0, 0]).length, 0);
  });
  t("sixes p.6: after 6 rounds the most points wins; a tie — the most extra points; still equal — all of them win", () => {
    const play = last => { const s = sess(3); s.status = "playing";
      // five rounds: a 20 (one round of 7), b 21 (one round of 7), c 10
      [{ a: 3, b: 4, c: 2 }, { a: 4, b: 3, c: 2 }, { a: 7, b: 5, c: 1 }, { a: 2, b: 7, c: 3 }, { a: 4, b: 2, c: 2 }].forEach(r => s.rounds.push({ scores: r }));
      if (last) s.rounds.push({ scores: last }); return s; };
    assert.strictEqual(BH.checkEnd(play(null)).over, false, "5 rounds — not over");
    let e = BH.checkEnd(play({ a: 5, b: 3, c: 1 })); assert.ok(e.over); assert.strictEqual(e.winners.join(), "a"); assert.ok(!e.byTie);
    e = BH.checkEnd(play({ a: 7, b: 6, c: 1 })); assert.strictEqual(e.winners.join(), "a", "27 each, a has two extra points"); assert.ok(e.byTie && !e.shared && !e.tie);
    const st = BH.standings(play({ a: 7, b: 6, c: 1 })); assert.strictEqual(st.map(x => x.id + x.place).join(), "a1,b2,c3");
    e = BH.checkEnd(play({ a: 4, b: 3, c: 1 })); assert.strictEqual(e.winners.join(), "a,b", "24 each, one extra point each — both win"); assert.ok(e.shared && !e.tie);
    assert.ok(BH.manyWin(play({ a: 4, b: 3, c: 1 })), "a shared victory, not a draw");
    const ss = play({ a: 7, b: 6, c: 1 });
    assert.match(String((G.finishNote(ss) || {}).text || ""), /больше дополнительных очков/);
  });
  t("sixes: rules, groups, questions refer to real sections; pages 1–6; the disputed extra point is marked", () => {
    const rid = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(rid.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(rid.has(id), "faq group " + id);
    for (const f of G.faq) { assert.ok(rid.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], f.src); }
    assert.ok(G.rules.every(r => r.page >= 1 && r.page <= 6));
    const grouped = G.ruleGroups.flatMap(gr => gr.ids); for (const id of rid) assert.strictEqual(grouped.filter(x => x === id).length, 1, "rule in one group: " + id);
    assert.ok(G.faq.some(f => f.src === "disputed" && /меньше 6/.test(f.q)));
    assert.ok(BH.searchRules(G, "томат помидор").length > 0);
  });
  t("sixes: every picture is in the repository and in the offline cache", () => {
    const html = [G.cover, ...BH.setupSteps(sess(4)).map(s => s.art), ...[1, 2, 3].flatMap(r => BH.stagesOf(G, cx(4), r, 6).map(p => p.art || "")),
      ...G.rules.map(r => r.art || ""), ...Object.values(G.terms).map(tm => tm.art || "")].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    assert.strictEqual(srcs.length, 14);
    const list = (sw.match(/const SIXES_ART = \[([^\]]*)\]/) || [])[1] || "";
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src);
      assert.ok(src.includes("covers/") ? sw.includes(`"sixes"`) : list.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
    assert.match(sw, /"games\/sixes\.js"/); assert.match(fs.readFileSync(path.join(__dirname, "../app/index.html"), "utf8"), /games\/sixes\.js/);
  });
  console.log(`sixes: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // «Саграда» (Crowd Games, first edition 2018): docs/rules-check.md, section «Саграда»; pages 1–4 of the book
  const G = BH.game("sagrada"), before = passed;
  const ids = ["a", "b", "c", "d"];
  const sess = (n, first) => ({ gameId: "sagrada", players: ids.slice(0, n), exp: [], opts: {}, rounds: [], setupDone: {}, first: first || null });
  const words = s => BH.plainText(String(s)).split(/\s+/).filter(Boolean).length;
  const sheet = o => Object.assign({ cards: [] }, o);
  const textOf = (n, st) => BH.plainText(typeof st.text === "function" ? st.text(BH.ctxOf(sess(n))) : st.text);
  t("sagrada p.2: 1–4 players, 13+; all 90 dice in the bag for any player count; solo has 2 public, 2 private, no favor tokens", () => {
    assert.strictEqual(G.players.min, 1); assert.strictEqual(G.players.max, 4); assert.strictEqual(G.age, "13+"); assert.strictEqual(G.year, 2018);
    assert.strictEqual(BH.setupSteps(sess(3)).map(s => s.id).join(), "track,tools,goals,dice,frame,private,window,favor");
    assert.strictEqual(BH.setupSteps(sess(1)).map(s => s.id).join(), "track,tools,goals,dice,frame,private,window", "alone: no favor tokens step");
    assert.strictEqual(BH.setupSteps(sess(3)).filter(s => s.part === "players").length, 4);
    const txt = n => BH.setupSteps(sess(n)).map(st => textOf(n, st)).join(" ");
    for (const n of [1, 2, 3, 4]) assert.match(txt(n), /все 90 кубиков — по 18/);
    assert.match(txt(1), /от 1 до 5/); assert.match(txt(1), /2 лицом вверх/); assert.match(txt(1), /2 случайные карты личных целей/);
    assert.match(txt(3), /выложите 3 лицом вверх/);
    assert.match(txt(4), /уровню сложности/); assert.match(txt(4), /2 случайные карты витражей/); assert.match(txt(4), /1 из 4 сторон/);
    assert.ok(BH.firstOf(G, sess(3)), "the wheel chooses the first player"); assert.ok(!BH.firstOf(G, sess(1)), "alone: nobody to choose");
    for (const n of [1, 2, 3, 4]) for (const st of BH.setupSteps(sess(n))) assert.ok(words(textOf(n, st)) <= 30, `setup ${st.id} for ${n}`);
  });
  t("sagrada pp.3–4: 10 rounds, the reserve of 2 a player + 1 (alone 4), two turns in a snake, the bag passes clockwise", () => {
    assert.strictEqual(G.rounds.count, 10); assert.strictEqual(G.rounds.rotate, "left"); assert.ok(BH.isEndScored(G));
    const st = (n, r) => BH.stagesOf(G, BH.ctxOf(sess(n)), r || 1, 10);
    assert.strictEqual(st(3).map(p => p.short).join(), "Резерв,Ходы,Кубик");
    const flat = (n, r) => st(n, r).map(p => BH.plainText(p.steps.join(" "))).join(" | ");
    assert.match(flat(2), /достаёт из мешочка 5 случайных/); assert.match(flat(3), / 7 случайных/); assert.match(flat(4), / 9 случайных/); assert.match(flat(1), /4 случайных кубика/);
    assert.match(flat(3), /по часовой стрелке/); assert.match(flat(3), /в обратном порядке/); assert.match(flat(3), /дважды подряд/); assert.match(flat(1), /кубиком резерва/);
    assert.match(flat(3), /крайнюю или угловую/); assert.match(flat(3), /по диагонали/); assert.match(flat(3), /не касаются сторонами/);
    for (const n of [1, 2, 3, 4]) for (let r = 1; r <= 10; r++) {
      for (const p of st(n, r)) { assert.ok(p.steps.length <= 4); for (const l of p.steps) assert.ok(words(l) <= 16, l); }
      for (const l of G.rounds.after(BH.ctxOf(sess(n)), r)) assert.ok(words(l) <= 16, l);
    }
    const after = (n, r) => BH.plainText(G.rounds.after(BH.ctxOf(sess(n)), r).join(" "));
    assert.match(after(3, 4), /накрыв номер 4/); assert.match(after(3, 4), /по часовой стрелке/); assert.match(after(3, 10), /последний/);
    assert.ok(!/часовой/.test(after(3, 10))); assert.match(after(1, 4), /один из маркеров очков/); assert.ok(!/часовой/.test(after(1, 4)));
    // the order of round 10 from the first player chosen by the wheel and the bag passing left (p. 4)
    assert.strictEqual(BH.ctxOf(sess(3, "b")).turnOrder(10).join(), "b,c,a", "round 10: 9 passes of 3 seats — b leads again");
    assert.strictEqual(BH.ctxOf(sess(4, "a")).turnOrder(10).join(), "b,c,d,a");
    assert.strictEqual(BH.ctxOf(sess(3)).turnOrder(10), null, "no first player — no order");
    const all = [1, 4, 10].map(r => flat(3, r) + " " + after(3, r)).join(" ");
    assert.ok(!/(^|[^а-яё])(взял|положил|сделал|выбрал)([^а-яё]|$)/i.test(all), "neutral, without -л");
  });
  t("sagrada p.4: public objectives marked on the table, sum of values for private colour, 1 a favor token, −1 an empty cell; book example is 40", () => {
    const ctx = table => Object.assign(BH.ctxOf(sess(2)), { table });
    assert.strictEqual(BH.endExtra(G, ctx([])).map(x => x.id).join(), "private,favor,empty", "no objective marked — no rows");
    const c3 = ctx(["colColor", "light", "colors"]);
    assert.strictEqual(BH.endExtra(G, c3).map(x => x.id).join(), "colColor,light,colors,private,favor,empty");
    assert.strictEqual(BH.endTotal(G, sheet({ colColor: 2, light: 2, colors: 3, private: 17, favor: 0, empty: 3 }), c3), 40, "10 + 4 + 12 + 17 − 3");
    assert.strictEqual(BH.endTotal(G, sheet({ colColor: 2, light: 2, colors: 3, private: 17, favor: 2, empty: 0 }), c3), 45);
    const vp = Object.fromEntries(G.endScore.table.items.map(it => [it.id, it.pts]));
    assert.deepStrictEqual(vp, { rowColor: "6 ПО", colColor: "5 ПО", rowShade: "5 ПО", colShade: "4 ПО", light: "2 ПО", medium: "2 ПО", deep: "2 ПО", shades: "5 ПО", colors: "4 ПО", diag: "1 ПО за кубик" });
    const cd = ctx(["rowColor", "diag", "shades"]);
    assert.strictEqual(BH.endTotal(G, sheet({ rowColor: 1, diag: 7, shades: 2, private: 14, favor: 1, empty: 2 }), cd), 6 + 7 + 10 + 14 + 1 - 2);
    assert.ok(BH.endProblems(G, sheet({ rowColor: 5 }), {}, cd).length, "only 4 rows");
    assert.strictEqual(BH.endProblems(G, sheet({ colColor: 5 }), {}, c3).length, 0, "5 columns");
    assert.strictEqual(G.endScore.table.count(BH.ctxOf(sess(3))), 3);
    assert.strictEqual(G.endScore.table.count(BH.ctxOf(sess(1))), 2);
  });
  t("sagrada p.4: equal points — the private objective, then the favor tokens, then the later first turn in round 10", () => {
    const s = sess(3, "a"), c = Object.assign(BH.ctxOf(s), { table: ["colColor"] });
    const w = sheets => BH.endWinners(G, s.players, sheets, c);
    // a 5 + 12 + 3 = 20, b 5 + 15 + 0 = 20, c 6 + 4 = 10
    let r = w({ a: sheet({ colColor: 1, private: 12, favor: 3 }), b: sheet({ colColor: 1, private: 15, favor: 0 }), c: sheet({ private: 6, favor: 4 }) });
    assert.strictEqual(r.totals.a, 20); assert.strictEqual(r.totals.b, 20); assert.strictEqual(r.winners.join(), "b"); assert.strictEqual(r.decidedBy, "private");
    // a 10 + 12 + 2 = 24, b 10 + 12 + 1 = 23 — no tie
    r = w({ a: sheet({ colColor: 2, private: 12, favor: 2 }), b: sheet({ colColor: 2, private: 12, favor: 1 }), c: sheet({}) });
    assert.strictEqual(r.winners.join(), "a"); assert.ok(!r.byTie);
    // 24 each, the private objective equal — b has more favor tokens
    r = w({ a: sheet({ colColor: 2, private: 12, favor: 2 }), b: sheet({ colColor: 2, private: 12, favor: 3, empty: 1 }), c: sheet({}) });
    assert.strictEqual(r.winners.join(), "b"); assert.strictEqual(r.decidedBy, "favor");
    // all equal: three players, the bag goes left 9 times — round 10 starts with a again, the order a, b, c: c is the latest
    r = w({ a: sheet({ colColor: 2, private: 12, favor: 2 }), b: sheet({ colColor: 2, private: 12, favor: 2 }), c: sheet({ colColor: 2, private: 12, favor: 2 }) });
    assert.strictEqual(r.winners.join(), "c"); assert.strictEqual(r.decidedBy, "turn");
    r = BH.endWinners(G, s.players, { a: sheet({ private: 12 }), b: sheet({ private: 12 }), c: sheet({}) }, c);
    assert.strictEqual(r.winners.join(), "b", "of a and b, b moves later in round 10");
    const s2 = sess(3); r = BH.endWinners(G, s2.players, { a: sheet({ private: 12 }), b: sheet({ private: 12 }), c: sheet({}) }, BH.ctxOf(s2));
    assert.strictEqual(r.winners.join(), "a,b", "no first player: still equal"); assert.ok(r.shared);
    // the places of a finished game: the winner first, alone
    const done = Object.assign(sess(3, "a"), { status: "finished", endTable: ["colColor"], winners: ["b"], final: { a: 20, b: 20, c: 10 },
      finalDetail: { a: { cards: [], colColor: 1, private: 12, favor: 3 }, b: { cards: [], colColor: 1, private: 15, favor: 0 }, c: { cards: [], private: 6, favor: 4 } } });
    assert.strictEqual(BH.standings(done).map(x => x.id + x.place).join(), "b1,a2,c3");
    assert.match(String((G.finishNote(done) || {}).text || ""), /по личной цели больше/);
  });
  t("sagrada p.4: alone — beat the neutral score, 2 public objectives, no favor tokens, −3 VP an empty cell", () => {
    const s = sess(1), c = Object.assign(BH.ctxOf(s), { table: ["colColor", "light"] });
    assert.strictEqual(BH.endExtra(G, c).map(x => x.id).join(), "colColor,light,private,emptySolo,master");
    const me = o => ({ a: sheet(o) });
    let r = BH.endWinners(G, ["a"], me({ colColor: 3, light: 2, private: 18, emptySolo: 2, master: 38 }), c);
    assert.strictEqual(r.totals.a, 15 + 4 + 18 - 6, "the neutral score brings nothing to the total"); assert.strictEqual(r.winners.join(), ""); assert.ok(!r.solo.won);
    r = BH.endWinners(G, ["a"], me({ colColor: 3, light: 2, private: 18, emptySolo: 0, master: 36 }), c);
    assert.strictEqual(r.totals.a, 37); assert.strictEqual(r.winners.join(), "a"); assert.ok(r.solo.won);
    r = BH.endWinners(G, ["a"], me({ colColor: 3, light: 2, private: 18, emptySolo: 1, master: 34 }), c);
    assert.strictEqual(r.totals.a, 34); assert.strictEqual(r.winners.join(), "", "equal is not more");
    r = BH.endWinners(G, ["a"], me({ colColor: 3, private: 18 }), c);
    assert.strictEqual(r.winners.join(), "", "neutral score not typed — nobody to compare with, no winner");
    // the marked objectives survive the storage (reload and sync go through normalize)
    const st = BH._normalize({ players: [{ id: "a", name: "Аня" }], sessions: [Object.assign(sess(1), { id: "sg1", status: "finished", endTable: ["colColor", "light", "bad id"], finalDetail: { a: { cards: [], colColor: 2 } } })] });
    assert.strictEqual((st.sessions[0].endTable || []).join(), "colColor,light");
    assert.match(G.endScore.solo.say(41, 38), /Победа/); assert.match(G.endScore.solo.say(30, 38), /нейтральный результат 38/);
    assert.match(G.endScore.steps(BH.ctxOf(s)).join(" "), /нейтральный результат/); assert.ok(!/нейтральн/.test(G.endScore.steps(BH.ctxOf(sess(3))).join(" ")));
  });
  t("sagrada: rules, groups, questions refer to real sections; pages 1–4", () => {
    const rid = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(rid.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(rid.has(id), "faq group " + id);
    for (const f of G.faq) { assert.ok(rid.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], f.src); }
    assert.ok(G.rules.every(r => r.page >= 1 && r.page <= 4));
    const grouped = G.ruleGroups.flatMap(gr => gr.ids); for (const id of rid) assert.strictEqual(grouped.filter(x => x === id).length, 1, "rule in one group: " + id);
    assert.ok(BH.searchRules(G, "диагональ красный").length > 0);
  });
  t("sagrada: every picture is in the repository and in the offline cache", () => {
    const html = [G.cover, ...[1, 3].flatMap(n => BH.setupSteps(sess(n)).map(s => s.art)), ...[1, 3].flatMap(n => BH.stagesOf(G, BH.ctxOf(sess(n)), 1, 10).map(p => p.art || "")),
      ...G.rules.map(r => r.art || ""), ...Object.values(G.terms).map(tm => tm.art || "")].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    assert.strictEqual(srcs.length, 15);
    const list = (sw.match(/const SAGRADA_ART = \[([^\]]*)\]/) || [])[1] || "";
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src);
      assert.ok(src.includes("covers/") ? sw.includes(`"sagrada"`) : list.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
    assert.match(sw, /"games\/sagrada\.js"/); assert.match(fs.readFileSync(path.join(__dirname, "../app/index.html"), "utf8"), /games\/sagrada\.js/);
  });
  console.log(`sagrada: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // «Zoollywood. Полярное приключение» («Низа Гамс»): docs/rules-check.md, section «Zoollywood»; pages 2–15 of the book
  const G = BH.game("zoollywood"), before = passed;
  const ids = ["a", "b", "c", "d"];
  const sess = (n, opts, first, exp) => ({ gameId: "zoollywood", players: ids.slice(0, n), exp: exp || [], opts: opts || {}, rounds: [], setupDone: {}, first: first || null });
  const words = s => BH.plainText(String(s)).split(/\s+/).filter(Boolean).length;
  const textOf = (s, st) => BH.plainText(typeof st.text === "function" ? st.text(BH.ctxOf(s)) : st.text);
  t("zoollywood p.3: 2 or 4 players, 14+; the wheel before the scene, the second one chooses it; free mode only for two", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 4); assert.deepStrictEqual([...G.players.only], [2, 4]); assert.strictEqual(G.age, "14+");
    assert.strictEqual(BH.setupSteps(sess(2)).map(s => s.id).join(), "board,sets,scene,deck,hand,eggs");
    assert.strictEqual(G.first.at, "scene"); assert.ok(BH.firstOf(G, sess(2)));
    assert.ok(BH.gameOptions(G, { players: 2 }).some(o => o.id === "free")); assert.ok(!BH.gameOptions(G, { players: 4 }).some(o => o.id === "free"));
    const s = sess(2, {}, "b"), txt = BH.setupSteps(s).map(st => textOf(s, st)).join(" ");
    assert.match(txt, /4 пингвина \(кинозвезду и 3 статиста\) и 16 яиц/); assert.match(txt, /20 карт импровизации/); assert.match(txt, /8 золотых и 12 серебряных/);
    assert.match(txt, /4 разные серебряные карты, тайно оставляет 2/); assert.match(txt, /яйцу из запаса соперника/);
    for (const opts of [{}, { free: true }]) for (const n of [2, 4]) { const ss = sess(n, n === 2 ? opts : {}); for (const st of BH.setupSteps(ss)) assert.ok(words(textOf(ss, st)) <= 30, `setup ${st.id} for ${n}`); }
    const fr = sess(2, { free: true }), ftxt = BH.setupSteps(fr).map(st => textOf(fr, st)).join(" ");
    assert.match(ftxt, /Договоритесь, сколько пингвинов/); assert.match(ftxt, /компонент из списка свободного режима/); assert.match(ftxt, /без карт/);
  });
  t("zoollywood p.11: four players play in pairs across the table — one colour, a hand of 3, a team wins together", () => {
    const s = sess(4, {}, "a");
    assert.strictEqual(JSON.stringify(BH.sidesOf(s)), JSON.stringify([["a", "c"], ["b", "d"]])); assert.ok(BH.isTeamGame(s)); assert.ok(!BH.isTeamGame(sess(2)));
    const txt = BH.setupSteps(s).map(st => textOf(s, st)).join(" ");
    assert.match(txt, /друг напротив друга/); assert.match(txt, /Каждая команда берёт/); assert.match(txt, /передаёт 3 партнёру/);
    const st = BH.stagesOf(G, BH.ctxOf(s), 1, 8).map(p => BH.plainText(p.steps.join(" "))).join(" ");
    assert.match(st, /больше 3 карт/); assert.match(st, /партнёру не раскрывай/); assert.match(txt, /Первым тайно берёт 1 карту/); assert.match(txt, /по часовой стрелке/);
    assert.match(BH.stagesOf(G, BH.ctxOf(sess(2)), 1, 8).map(p => BH.plainText(p.steps.join(" "))).join(" "), /больше 4 карт/);
  });
  t("zoollywood pp.5–10: one action a turn — placing, hatching, moving; obstacles and tiles; stages of at most 4 lines", () => {
    const st = BH.stagesOf(G, BH.ctxOf(sess(2)), 1, 8);
    assert.strictEqual(st.map(p => p.short).join(), "Ход,Птенец,По льду,Сцена");
    const all = st.map(p => BH.plainText(p.steps.join(" "))).join(" | ");
    assert.match(all, /одно действие: размещение, появление или движение/); assert.match(all, /только когда все 3 статиста/);
    assert.match(all, /2 верхние карты/); assert.match(all, /включая старт/); assert.match(all, /В чужого пингвина въезжать нельзя/);
    assert.match(all, /выплывает с другой стороны/); assert.match(all, /вопреки правилам/);
    const marked = st.flatMap(p => p.steps.flatMap(BH.termsIn));
    for (const term of ["seagull", "emperor", "nest", "storm", "tent", "obstacle", "impro", "star", "extras", "supply", "crossing"]) assert.ok(marked.includes(term), term);
    assert.ok(!/(^|[^а-яё])(взял|поставил|двигал)([^а-яё]|$)/i.test(all), "neutral, without -л");
    assert.match(all, /При размещении и движении можно/, "the book allows a card at placing and moving only (pp. 5, 7)");
  });
  t("zoollywood p.8: two ways to win at once — all 16 eggs, or the opponent cannot act", () => {
    assert.ok(BH.isRace(G));
    const goals = BH.raceGoals(G, sess(2));
    assert.strictEqual(goals.map(x => x.how).join(), "eggs,stuck"); assert.ok(goals.every(x => !x.many));
    assert.match(G.scoring.end().join(" "), /16/); assert.match(G.scoring.end().join(" "), /ни одного действия/);
  });
  t("zoollywood: rules, groups, questions refer to real sections; pages 2–12; the 12 questions of the book are there", () => {
    const rid = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(rid.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(rid.has(id), "faq group " + id);
    for (const f of G.faq) { assert.ok(rid.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], f.src); }
    assert.ok(G.rules.every(r => (typeof r.page === "number" && r.page >= 2 && r.page <= 12) || (typeof r.page === "string" && r.page.includes("доп."))));
    const grouped = G.ruleGroups.flatMap(gr => gr.ids); for (const id of rid) assert.strictEqual(grouped.filter(x => x === id).length, 1, "rule in one group: " + id);
    for (const k of ["№ 9", "№ 10", "№ 11", "треугольная", "чайкой", "буря", "В1 «Дополнение»", "В6 «Дополнение»"]) assert.ok(G.faq.some(f => (f.q + f.a).includes(k)), k);
    assert.ok(BH.searchRules(G, "яйцо соперника проехать").length > 0);
    assert.ok(BH.searchRules(G, "тюлень").length > 0);
  });
  t("zoollywood expansion: 65 cards in deck setup, 8 new scene tiles, expansion terms & stages", () => {
    const sExp = sess(2, {}, "a", ["exp"]);
    assert.strictEqual(BH.raceCards(G, sess(2)).length, 6);
    assert.strictEqual(BH.raceCards(G, sExp).length, 14);
    assert.match(BH.setupSteps(sExp).map(st => textOf(sExp, st)).join(" "), /из 65/);
    assert.match(BH.setupSteps(sess(2)).map(st => textOf(sess(2), st)).join(" "), /из 30/);
    const stExp = BH.stagesOf(G, BH.ctxOf(sExp), 1, 8);
    assert.ok(stExp.every(p => p.steps.length <= 4));
    const markedExp = stExp.flatMap(p => p.steps.flatMap(BH.termsIn));
    for (const term of ["seal", "river", "hole", "freeze", "radiation", "algae", "flare", "krill"]) assert.ok(markedExp.includes(term), term);
  });
  t("zoollywood: every picture is in the repository and in the offline cache", () => {
    const html = [G.cover, ...[2, 4].flatMap(n => BH.setupSteps(sess(n)).map(s => s.art)), ...BH.setupSteps(sess(2, { free: true })).map(s => s.art),
      ...BH.stagesOf(G, BH.ctxOf(sess(2)), 1, 8).map(p => p.art || ""), ...G.rules.map(r => r.art || ""), ...Object.values(G.terms).map(tm => tm.art || "")].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    assert.strictEqual(srcs.length, 26);
    const list = (sw.match(/const ZOOLLYWOOD_ART = \[([^\]]*)\]/) || [])[1] || "";
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src);
      assert.ok(src.includes("covers/") ? sw.includes(`"zoollywood"`) : list.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
    assert.match(sw, /"games\/zoollywood\.js"/); assert.match(fs.readFileSync(path.join(__dirname, "../app/index.html"), "utf8"), /games\/zoollywood\.js/);
  });
  console.log(`zoollywood: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // «Ticket to Ride: Европа» («Мир Хобби», rules 2.0): docs/rules-check.md, section «Ticket to Ride: Европа»; pages 1–4
  const G = BH.game("ttreurope"), before = passed;
  const ids = ["a", "b", "c", "d", "e"];
  const sess = (n, first) => ({ gameId: "ttreurope", players: ids.slice(0, n), exp: [], opts: {}, rounds: [], setupDone: {}, first: first || null });
  const words = s => BH.plainText(String(s)).split(/\s+/).filter(Boolean).length;
  const sheet = o => Object.assign({ cards: [] }, o);
  t("ttreurope p.2: 2–5 players, 8+; trains, stations, markers; 4 cards and 5 open; 1 long and 3 regular tickets, keep 2+", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 5); assert.strictEqual(G.age, "8+");
    assert.strictEqual(BH.setupSteps(sess(3)).map(s => s.id).join(), "board,cards,aid,long,tickets,keep");
    const txt = BH.setupSteps(sess(3)).map(s => BH.plainText(s.text)).join(" ");
    assert.match(txt, /45 вагончиков, 3 станции/); assert.match(txt, /по 4/); assert.match(txt, /5 верхних карт/); assert.match(txt, /6 длинных/); assert.match(txt, /по 3/); assert.match(txt, /оставляет 2, 3 или все 4/);
    for (const st of BH.setupSteps(sess(5))) assert.ok(words(st.text) <= 30, st.id);
    assert.ok(BH.firstOf(G, sess(3)));
  });
  t("ttreurope pp.2–4: a turn is one of four actions; routes, double routes (one path for 2–3), ferries, tunnels, stations", () => {
    assert.ok(BH.isEndScored(G)); assert.ok(G.rounds.turns);
    const st = n => BH.stagesOf(G, BH.ctxOf(sess(n)), 0, 0);
    assert.strictEqual(st(3).map(p => p.short).join(), "Ход,Перегон,Туннель,Цели");
    const all = n => st(n).map(p => BH.plainText(p.steps.join(" "))).join(" | ");
    assert.match(all(3), /одно: возьми карты, пройди перегон, возьми маршруты или построй станцию/); assert.match(all(3), /вторую карту не берёшь/);
    assert.match(all(3), /3 локомотива, сбрось все пять/); assert.match(all(3), /серый — любым одним цветом/);
    assert.match(all(3), /проходят только один путь/); assert.ok(!/проходят только один путь/.test(all(4)), "4–5 players: both paths of a double route");
    assert.match(all(3), /открой 3 верхние карты колоды/); assert.match(all(3), /оставь хотя бы 1/); assert.match(all(3), /Первая станция стоит 1 карту, вторая — 2, третья — 3 карты одного цвета/);
    for (const n of [2, 3, 4, 5]) for (const p of st(n)) { assert.ok(p.steps.length <= 4); for (const l of p.steps) assert.ok(words(l) <= 16, l); }
    assert.ok(!/(^|[^а-яё])(взял|прошёл|построил|доплатил)([^а-яё]|$)/i.test(all(3)), "neutral, without -л");
    assert.match(BH.plainText(G.endScore.end.join(" ")), /2 вагончика или меньше/);
  });
  t("ttreurope p.4: the track, tickets + and −, 4 a station left, 10 for the European Express", () => {
    const c = BH.ctxOf(sess(3));
    assert.strictEqual(BH.endExtra(G, c).map(x => x.id).join(), "track,done,failed,stations,express");
    assert.strictEqual(BH.endTotal(G, sheet({ track: 82, done: [8, 20], failed: [8], stations: 1, express: 1 }), c), 82 + 28 - 8 + 4 + 10, "the example of the diagram: 116");
    assert.strictEqual(BH.endTotal(G, sheet({ track: 50, failed: [21], stations: 3 }), c), 50 - 21 + 12);
    assert.strictEqual(BH.endCells(G, c), 2, "the track and the stations are typed; the tickets are tapped");
    const st2 = BH._normalize({ players: [{ id: "a", name: "Аня" }], sessions: [Object.assign(sess(1), { id: "tt1", players: ["a"], status: "finished", finalDetail: { a: { cards: [], done: [8, 20], failed: [] } } })] });
    assert.strictEqual(JSON.stringify(st2.sessions[0].finalDetail.a.done), "[8,20]", "the list of tickets survives the storage");
    assert.ok(BH.endProblems(G, sheet({ stations: 4 }), {}, c).length, "only 3 stations");
  });
  t("ttreurope p.4: equal points — more tickets complete, then fewer stations built, then the European Express", () => {
    const s = sess(3), c = BH.ctxOf(s), w = sh => BH.endWinners(G, s.players, sh, c);
    // a: 40 + 4 tickets (5 each) = 60; b: 40 + 2 tickets (10 each) = 60 — a has more tickets complete
    let r = w({ a: sheet({ track: 40, done: [5, 5, 5, 5] }), b: sheet({ track: 40, done: [10, 10] }), c: sheet({ track: 10 }) });
    assert.strictEqual(r.totals.a, 60); assert.strictEqual(r.totals.b, 60); assert.strictEqual(r.winners.join(), "a"); assert.strictEqual(r.decidedBy, "done");
    // the same tickets; b kept 2 stations (8), a kept 1 (4) and has 4 more on the track
    r = w({ a: sheet({ track: 64, done: [1, 1, 1], stations: 1 }), b: sheet({ track: 60, done: [1, 1, 1], stations: 2 }), c: sheet({}) });
    assert.strictEqual(r.totals.a, 71); assert.strictEqual(r.totals.b, 71); assert.strictEqual(r.winners.join(), "b"); assert.strictEqual(r.decidedBy, "stations");
    r = w({ a: sheet({ track: 50, done: [3], stations: 1, express: 1 }), b: sheet({ track: 60, done: [3], stations: 1 }), c: sheet({}) });
    assert.strictEqual(r.winners.join(), "a"); assert.strictEqual(r.decidedBy, "express");
    r = w({ a: sheet({ track: 60, done: [3] }), b: sheet({ track: 60, done: [3] }), c: sheet({}) });
    assert.strictEqual(r.winners.join(), "a,b"); assert.ok(r.shared);
    const done = Object.assign(sess(3), { status: "finished", winners: ["b"], final: { a: 71, b: 71, c: 0 },
      finalDetail: { a: { cards: [], track: 64, done: [1, 1, 1], stations: 1 }, b: { cards: [], track: 60, done: [1, 1, 1], stations: 2 }, c: { cards: [] } } });
    assert.strictEqual(BH.standings(done).map(x => x.id + x.place).join(), "b1,a2,c3");
    assert.match(String((G.finishNote(done) || {}).text || ""), /станций построено меньше/);
  });
  t("ttreurope: rules, groups, questions refer to real sections; pages 2–4", () => {
    const rid = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(rid.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(rid.has(id), "faq group " + id);
    for (const f of G.faq) { assert.ok(rid.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], f.src); }
    assert.ok(G.rules.every(r => r.page >= 2 && r.page <= 4));
    const grouped = G.ruleGroups.flatMap(gr => gr.ids); for (const id of rid) assert.strictEqual(grouped.filter(x => x === id).length, 1, "rule in one group: " + id);
    assert.ok(BH.searchRules(G, "туннель доплатить").length > 0);
  });
  t("ttreurope: every picture is in the repository and in the offline cache", () => {
    const html = [G.cover, ...BH.setupSteps(sess(3)).map(s => s.art), ...BH.stagesOf(G, BH.ctxOf(sess(3)), 0, 0).map(p => p.art || ""), G.rounds.art,
      ...G.rules.map(r => r.art || ""), ...Object.values(G.terms).map(tm => tm.art || "")].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    assert.strictEqual(srcs.length, 12);
    const list = (sw.match(/const TTREUROPE_ART = \[([^\]]*)\]/) || [])[1] || "";
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src);
      assert.ok(src.includes("covers/") ? sw.includes(`"ttreurope"`) : list.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
    assert.match(sw, /"games\/ttreurope\.js"/); assert.match(fs.readFileSync(path.join(__dirname, "../app/index.html"), "utf8"), /games\/ttreurope\.js/);
  });
  console.log(`ttreurope: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // «Коварный волк и пропавшая нота» («Стиль Жизни»): docs/rules-check.md, section «Коварный волк»; pages 4–8 of the book
  const G = BH.game("slywolf"), before = passed;
  const ids = ["a", "b", "c", "d"];
  const sess = (n, opts) => ({ gameId: "slywolf", players: ids.slice(0, n), exp: [], opts: opts || {}, rounds: [], setupDone: {}, first: null });
  const words = s => BH.plainText(String(s)).split(/\s+/).filter(Boolean).length;
  const txt = (s, st) => BH.plainText(typeof st.text === "function" ? st.text(BH.ctxOf(s)) : st.text);
  t("slywolf pp.4–5: 2–4 players, 7+; one code card unseen; 4 stacks of 4 sheep; 16 wolves; the counter side by the option", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 4); assert.strictEqual(G.age, "7+");
    assert.strictEqual(BH.setupSteps(sess(3)).map(s => s.id).join(), "code,translator,sheep,wolves,bag,track");
    const all = o => BH.setupSteps(sess(3, o)).map(st => txt(sess(3, o), st)).join(" ");
    assert.match(all(), /простые кодовые карты/); assert.match(all({ hard: true }), /сложные кодовые карты/);
    assert.match(all(), /не глядя, вытяните одну/); assert.match(all(), /4 стопки по 4/); assert.match(all(), /16 карт волков/);
    assert.match(all(), /с одной звездой вверх/); assert.match(all({ short: true }), /с двумя звёздами вверх/); assert.ok(!/10 клет/.test(all({ short: true })), "the book gives no number for ★★");
    for (const o of [{}, { hard: true, short: true }]) for (const st of BH.setupSteps(sess(4, o))) assert.ok(words(txt(sess(4, o), st)) <= 30, st.id);
    assert.ok(BH.firstOf(G, sess(3)));
  });
  t("slywolf pp.5–6: the wolf moves 1, a sheep is called by a vegetable it likes, up to three; a rotten or wrong one ends the turn", () => {
    const st = o => BH.stagesOf(G, BH.ctxOf(sess(3, o)), 0, 0);
    assert.strictEqual(st().map(p => p.short).join(), "Вызов,Риск,Опрос,Думаем");
    const flat = o => st(o).map(p => BH.plainText(p.steps.join(" "))).join(" | ");
    assert.match(flat(), /на 1 клетку вперёд/); assert.match(flat(), /какую из 4 видимых овец/); assert.match(flat(), /Не глядя, нащупай/);
    assert.match(flat(), /Третья должна любить оба/); assert.match(flat(), /не тот или гнилой, ход сразу окончен/); assert.match(flat(), /гнилой оставь на столе/);
    assert.match(flat(), /блокнотом вверх и вставь стрелкой вперёд/); assert.match(flat(), /какой музыкант стоял на сцене перед этой овцой/); assert.match(flat({ hard: true }), /друг на друга/); assert.match(flat(), /Закрой крышку, потом вынь/); assert.match(flat(), /на сообщниц не указывает никто/);
    assert.match(flat({ special: true }), /каким овощем/); assert.match(flat({ picky: true }), /планшет этой овцы — в коробку/); assert.ok(!/(^|[^а-яё])(ошибся|достал|взял)([^а-яё]|$)/i.test(flat({ special: true, picky: true }) + flat()), "neutral, without -л");
    for (const o of [{}, { special: true, picky: true }]) for (const p of st(o)) { assert.ok(p.steps.length <= 4); for (const l of p.steps) assert.ok(words(l) <= 16, l); }
  });
  t("slywolf p.8: the team wins or loses together — one wolf left, or the last guess at the train", () => {
    assert.ok(BH.isRace(G)); assert.ok(BH.isTeamRace(G));
    const goals = BH.raceGoals(G, sess(3));
    assert.strictEqual(goals.map(x => x.how + (x.win ? "+" : "-")).join(), "last+,lastWrong-,train+,trainWrong-");
    const end = o => BH.plainText(G.scoring.end(null, BH.ctxOf(sess(3, o))).join(" "));
    assert.match(end(), /правом нижнем углу/); assert.match(end(), /на последней клетке, 14-й,/); assert.ok(!/10-й/.test(end({ short: true })));
    assert.match(end({ picky: true }), /Все свидетели опрошены/);
  });
  t("slywolf: rules, groups, questions refer to real sections; pages 4–8", () => {
    const rid = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(rid.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(rid.has(id), "faq group " + id);
    for (const f of G.faq) assert.ok(rid.has(f.ref), "faq ref " + f.ref);
    assert.ok(G.rules.every(r => r.page >= 4 && r.page <= 8));
    const grouped = G.ruleGroups.flatMap(gr => gr.ids); for (const id of rid) assert.strictEqual(grouped.filter(x => x === id).length, 1, "rule in one group: " + id);
    assert.ok(BH.searchRules(G, "гнилой овощ").length > 0);
  });
  t("slywolf: every picture is in the repository and in the offline cache", () => {
    const html = [G.cover, ...BH.setupSteps(sess(3)).map(s => s.art), ...BH.stagesOf(G, BH.ctxOf(sess(3)), 0, 0).map(p => p.art || ""), G.rounds.art,
      ...G.rules.map(r => r.art || ""), ...Object.values(G.terms).map(tm => tm.art || "")].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    assert.strictEqual(srcs.length, 12);
    const list = (sw.match(/const SLYWOLF_ART = \[([^\]]*)\]/) || [])[1] || "";
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src);
      assert.ok(src.includes("covers/") ? sw.includes(`"slywolf"`) : list.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
    assert.match(sw, /"games\/slywolf\.js"/); assert.match(fs.readFileSync(path.join(__dirname, "../app/index.html"), "utf8"), /games\/slywolf\.js/);
  });
  console.log(`slywolf: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // «Каркассон: Big Box» («Мир Хобби», rules 1.1): docs/rules-check.md, section «Каркассон»; pages 2–28 of the book
  const G = BH.game("carcassonne"), before = passed;
  const ids = ["a", "b", "c", "d", "e", "f"];
  const ALL = ["river", "abbot", "inns", "traders", "flyers", "messengers", "ferries", "gold", "magic", "robbers", "circles"];
  const sess = (n, exp, opts) => ({ gameId: "carcassonne", players: ids.slice(0, n), exp: exp || [], opts: opts || {}, rounds: [], setupDone: {}, first: null });
  const words = s => BH.plainText(String(s)).split(/\s+/).filter(Boolean).length;
  const txt = s => BH.setupSteps(s).map(st => BH.plainText(typeof st.text === "function" ? st.text(BH.ctxOf(s)) : st.text)).join(" ");
  const sheet = o => Object.assign({ cards: [] }, o);
  t("carcassonne pp.2–3, 9: 2–6 players; 11 expansions to choose; the start tile or the river; followers and pieces by the expansions", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 6);
    assert.strictEqual(G.expansions.map(e => e.id).join(), ALL.join());
    assert.strictEqual(BH.setupSteps(sess(3)).map(s => s.id).join(), "start,tiles,meeples,track");
    assert.strictEqual(BH.setupSteps(sess(3, ALL)).map(s => s.id).join(), "start,tiles,meeples,track,supply");
    assert.match(txt(sess(3)), /тёмный оборот/); assert.match(txt(sess(3)), /Квадраты реки уберите в коробку/); assert.match(txt(sess(3, ["gold"])), /значку/); assert.match(txt(sess(3, ["river"])), /источником/); assert.match(txt(sess(3, ["river"])), /озером — под низ/);
    assert.match(txt(sess(3)), /8 подданных своего цвета: 7 в запас/); assert.ok(!/крупного/.test(txt(sess(3))));
    const all = txt(sess(3, ALL));
    for (const k of ["крупного подданного", "аббата", "зодчего", "свинью и грабителя", "гонца", "жетоны товаров", "особый кубик", "паромы", "золотые слитки", "мага и ведьмы"]) assert.ok(all.includes(k), k);
    for (const s of [sess(6), sess(6, ALL)]) for (const st of BH.setupSteps(s)) assert.ok(words(typeof st.text === "function" ? st.text(BH.ctxOf(s)) : st.text) <= 30, st.id);
  });
  t("carcassonne pp.4–6, 28: a turn of three steps; the expansions add their lines; stages of at most 4 lines", () => {
    assert.ok(BH.isEndScored(G)); assert.ok(G.rounds.turns);
    const st = (exp, opts) => BH.stagesOf(G, BH.ctxOf(sess(3, exp, opts)), 0, 0);
    assert.strictEqual(st().map(p => p.short).join(), "Квадрат,Подданный,Очки");
    assert.strictEqual(st(ALL).map(p => p.short).join(), "Квадрат,Подданный,Очки,После");
    const flat = (exp, opts) => st(exp, opts).map(p => BH.plainText(p.steps.join(" "))).join(" | ");
    assert.match(flat(), /хотя бы одной стороной/); assert.match(flat(), /убери его в коробку/); assert.match(flat(), /или на поле/);
    assert.ok(!/или на поле/.test(flat([], { nofields: true })), "the first game without fields");
    assert.match(flat(), /Нельзя ставить на объект, где уже есть подданный/); assert.match(flat(), /поровну — все/);
    const a = flat(ALL);
    for (const k of ["реки", "слиток", "шляпа", "мешок", "аббата", "крупного подданного", "зодчего", "свинью", "аппарате", "паром", "таверна", "собор", "Товары", "послание", "ограбление", "круг на поле", "слитки"]) assert.ok(a.includes(k), k);
    for (const exp of [[], ALL]) for (const o of [{}, { nofields: true }]) for (const p of st(exp, o)) { assert.ok(p.steps.length <= 4, p.title); for (const l of p.steps) assert.ok(words(l) <= 16, l); }
  });
  t("carcassonne p.7 and the expansions: the final scoring — the track, unfinished objects, fields ×3 (+1 with a pig), goods 10 for a majority, gold by the table", () => {
    const c = exp => BH.ctxOf(sess(3, exp));
    assert.strictEqual(BH.endExtra(G, c([])).map(x => x.id).join(), "track,roads,cities,cloisters,fields");
    assert.strictEqual(BH.endExtra(G, BH.ctxOf(sess(3, [], { nofields: true }))).map(x => x.id).join(), "track,roads,cities,cloisters");
    assert.strictEqual(BH.endExtra(G, c(ALL)).map(x => x.id).join(), "track,roads,cities,cloisters,fields,pigs,mage,witch,wine,grain,cloth,gold");
    assert.strictEqual(BH.endTotal(G, sheet({ track: 60, roads: 3, cities: 3, cloisters: 4, fields: 3 }), c([])), 60 + 3 + 3 + 4 + 9, "the book's examples p. 7–8");
    // goods: a majority of each kind — 10; equal — each (p. 13: you 20, blue 30)
    const sheets = { a: sheet({ wine: 2, grain: 1, cloth: 1 }), b: sheet({ wine: 2, grain: 2, cloth: 1 }) };
    const tot = BH.endWinners(G, ["a", "b"], sheets, c(["traders"])).totals;
    assert.strictEqual(tot.a, 20); assert.strictEqual(tot.b, 30);
    assert.strictEqual(BH.endRowPoints(G, G.endScore.extra.find(x => x.id === "wine"), sheet({ wine: 0 }), { a: sheet({ wine: 0 }), b: sheet({ wine: 0 }) }), 0, "no tokens — no points");
    // gold (p. 20): 7 bars — 3 each, 21
    assert.strictEqual(BH.endTotal(G, sheet({ gold: 7 }), c(["gold"])), 21);
    assert.strictEqual(BH.endTotal(G, sheet({ gold: 3 }), c(["gold"])), 3); assert.strictEqual(BH.endTotal(G, sheet({ gold: 10 }), c(["gold"])), 40);
    // a pig: 2 cities with the pig — 8 instead of 6 (p. 15)
    assert.strictEqual(BH.endTotal(G, sheet({ fields: 2, pigs: 2 }), c(["traders"])), 8);
    assert.strictEqual(BH.endTotal(G, sheet({ witch: 5 }), c(["magic"])), -2, "the witch: 5 points become 3 (p. 21)"); assert.strictEqual(BH.endTotal(G, sheet({ mage: 3 }), c(["magic"])), 3);
  });
  t("carcassonne p.7: equal points — the victory is shared", () => {
    assert.ok(G.scoring.tieShare);
    const r = BH.endWinners(G, ["a", "b"], { a: sheet({ track: 50 }), b: sheet({ track: 50 }) }, BH.ctxOf(sess(2)));
    assert.strictEqual(r.winners.join(), "a,b");
    assert.ok(BH.manyWin({ gameId: "carcassonne", players: ["a", "b"], winners: ["a", "b"] }));
  });
  t("carcassonne: rules, groups, questions refer to real sections; the disputed gold table is marked", () => {
    const rid = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(rid.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(rid.has(id), "faq group " + id);
    for (const f of G.faq) { assert.ok(rid.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], f.src); }
    const grouped = G.ruleGroups.flatMap(gr => gr.ids); for (const id of rid) assert.strictEqual(grouped.filter(x => x === id).length, 1, "rule in one group: " + id);
    assert.ok(G.faq.some(f => f.src === "disputed" && /слитк/.test(f.q)));
    assert.ok(BH.searchRules(G, "рыцарь занят город").length > 0);
  });
  t("carcassonne: every picture is in the repository and in the offline cache", () => {
    const html = [G.cover, ...BH.setupSteps(sess(3)).map(s => s.art), ...BH.setupSteps(sess(3, ALL)).map(s => s.art), ...BH.stagesOf(G, BH.ctxOf(sess(3, ALL)), 0, 0).map(p => p.art || ""), G.rounds.art,
      ...G.rules.map(r => r.art || ""), ...Object.values(G.terms).map(tm => tm.art || "")].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    const list = (sw.match(/const CARCASSONNE_ART = \[([^\]]*)\]/) || [])[1] || "";
    assert.strictEqual(srcs.length, 25);
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src);
      assert.ok(src.includes("covers/") ? sw.includes(`"carcassonne"`) : list.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
    assert.match(sw, /"games\/carcassonne\.js"/); assert.match(fs.readFileSync(path.join(__dirname, "../app/index.html"), "utf8"), /games\/carcassonne\.js/);
  });
  console.log(`carcassonne: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}

{
  const G = BH.game("coffeerush"), before = passed;
  const ids = ["a", "b", "c", "d"];
  const sess = (n, opts, first) => ({ gameId: "coffeerush", players: ids.slice(0, n), exp: [], opts: opts || {}, rounds: [], setupDone: {}, first: first || null });
  const words = s => BH.plainText(String(s)).split(/\s+/).filter(Boolean).length;
  const txt = s => BH.setupSteps(s).map(st => BH.plainText(typeof st.text === "function" ? st.text(BH.ctxOf(s)) : st.text)).join(" ");
  const sheet = o => Object.assign({ cards: [] }, o);
  t("coffeerush pp.2, 7–8: 2–4 players; the setup for 3–4 and for two; the wheel before the café token; the option of p. 7", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 4);
    assert.strictEqual(BH.setupSteps(sess(3)).map(s => s.id).join(), "board,players,cafe,orders,pawns");
    assert.strictEqual(G.first.at, "cafe");
    assert.match(txt(sess(3)), /1 фишку, 4 жетона улучшений и 3 чашки/); assert.match(txt(sess(3)), /против часовой стрелки/);
    assert.match(txt(sess(3)), /2 заказа из стопки лицом вверх на стол 1 и 1 — на стол 2/);
    assert.match(txt(sess(2)), /2 фишки/); assert.match(txt(sess(2)), /пока не встанут все 4/);
    assert.match(txt(sess(3, { easy: true })), /ристретто и эспрессо/); assert.strictEqual(BH.setupSteps(sess(3, { easy: true })).map(s => s.id).join(), "board,players,cafe,easy,easy2,pawns");
    for (const n of [2, 3, 4]) for (const o of [{}, { easy: true }]) for (const st of BH.setupSteps(sess(n, o))) assert.ok(words(typeof st.text === "function" ? st.text(BH.ctxOf(sess(n, o))) : st.text) <= 30, st.id + " " + n);
  });
  t("coffeerush pp.3–6, 8: a turn of four steps; two players — one of two pawns, the opponent takes the new orders, 1 order a turn", () => {
    assert.ok(BH.isEndScored(G)); assert.ok(G.rounds.turns);
    const st = n => BH.stagesOf(G, BH.ctxOf(sess(n)), 0, 0);
    assert.strictEqual(st(3).map(p => p.short).join(), "Фишка,Чашки,Заказы,Конец");
    const flat = n => st(n).map(p => BH.plainText(p.steps.join(" "))).join(" | ");
    assert.match(flat(3), /до 3 шагов/); assert.match(flat(3), /по диагонали/); assert.match(flat(3), /Двое соседей слева/); assert.match(flat(3), /со стола 4/); assert.match(flat(3), /справа от первого/);
    assert.match(flat(2), /одной фишкой/); assert.match(flat(2), /Соперник берёт/); assert.match(flat(2), /1 заказ на свой стол 1/); assert.match(flat(2), /второго игрока/);
    for (const n of [2, 3, 4]) for (const p of st(n)) { assert.ok(p.steps.length <= 4, p.title); for (const l of p.steps) assert.ok(words(l) <= 16, l); }
  });
  t("coffeerush p.6: +1 an order, +2 an upgrade, −1 a penalty; hurry tokens bring nothing", () => {
    const c = BH.ctxOf(sess(3));
    assert.strictEqual(BH.endExtra(G, c).map(x => x.id).join(), "orders,upgrades,penalties,hurry");
    assert.strictEqual(BH.endTotal(G, sheet({ orders: 7, upgrades: 2, penalties: 3, hurry: 5 }), c), 8);
  });
  t("coffeerush p.6: equal — the most orders, then the most hurry tokens, then shared", () => {
    const c = BH.ctxOf(sess(3));
    let r = BH.endWinners(G, ["a", "b"], { a: sheet({ orders: 6, upgrades: 1, penalties: 0 }), b: sheet({ orders: 4, upgrades: 2, penalties: 0 }) }, c);
    assert.strictEqual(r.winners.join(), "a"); assert.strictEqual(r.decidedBy, "orders");
    r = BH.endWinners(G, ["a", "b"], { a: sheet({ orders: 5, hurry: 1 }), b: sheet({ orders: 5, hurry: 3 }) }, c);
    assert.strictEqual(r.winners.join(), "b"); assert.strictEqual(r.decidedBy, "hurry");
    r = BH.endWinners(G, ["a", "b"], { a: sheet({ orders: 5, hurry: 2 }), b: sheet({ orders: 5, hurry: 2 }) }, c);
    assert.strictEqual(r.winners.join(), "a,b"); assert.ok(r.shared);
  });
  t("coffeerush: rules, groups, questions refer to real sections; the disputed points are marked", () => {
    const ruleIds = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(ruleIds.has(id), id);
    assert.strictEqual(G.ruleGroups.flatMap(gr => gr.ids).length, G.rules.length);
    for (const f of G.faq) assert.ok(ruleIds.has(f.ref), f.q);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(ruleIds.has(id), id);
    assert.strictEqual(G.faq.filter(f => f.src === "disputed").length, 5);
    const termIds = new Set(Object.keys(G.terms));
    const all = [sess(2), sess(4), sess(3, { easy: true })].map(s => BH.setupSteps(s).map(st => typeof st.text === "function" ? st.text(BH.ctxOf(s)) : st.text).join(" ")).join(" ")
      + [2, 3].map(n => BH.stagesOf(G, BH.ctxOf(sess(n)), 0, 0).map(p => p.steps.join(" ")).join(" ")).join(" ")
      + Object.values(G.terms).map(x => x.text).join(" ") + G.endScore.steps.join(" ") + G.endScore.end(BH.ctxOf(sess(3))).join(" ");
    for (const id of BH.termsIn(all)) assert.ok(termIds.has(id), id);
  });
  console.log(`coffeerush: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}

{
  const G = BH.game("marrakech"), before = passed;
  const ids = ["a", "b", "c", "d"];
  const sess = n => ({ gameId: "marrakech", players: ids.slice(0, n), exp: [], opts: {}, rounds: [], setupDone: {}, first: null });
  const words = s => BH.plainText(String(s)).split(/\s+/).filter(Boolean).length;
  const txt = s => BH.setupSteps(s).map(st => BH.plainText(typeof st.text === "function" ? st.text(BH.ctxOf(s)) : st.text)).join(" ");
  const sheet = o => Object.assign({ cards: [] }, o);
  t("marrakech pp.2–3: 2–4 players; Assam in the centre, 30 dirhams; 15 carpets for 3, 12 for 4, 24 of two colours in a stack for 2", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 4);
    assert.strictEqual(BH.setupSteps(sess(3)).map(s => s.id).join(), "board,money,carpets");
    assert.match(txt(sess(3)), /центральную клетку/); assert.match(txt(sess(3)), /30 дирхамов: 5 монет по 1 дирхаму и 5 монет по 5/);
    assert.match(txt(sess(3)), /15 ковров одного цвета/); assert.match(txt(sess(4)), /12 ковров одного цвета/);
    assert.match(txt(sess(2)), /24 ковра — по 12 ковров двух цветов/); assert.match(txt(sess(2)), /одну стопку/);
    for (const n of [2, 3, 4]) for (const st of BH.setupSteps(sess(n))) assert.ok(words(typeof st.text === "function" ? st.text(BH.ctxOf(sess(n))) : st.text) <= 30, st.id);
  });
  t("marrakech pp.2–3: a turn of three actions — Assam, the payment, the carpet; two players take the top carpet", () => {
    assert.ok(BH.isEndScored(G)); assert.ok(G.rounds.turns);
    const st = n => BH.stagesOf(G, BH.ctxOf(sess(n)), 0, 0);
    assert.strictEqual(st(3).map(p => p.short).join(), "Ассам,Плата,Ковёр");
    const flat = n => st(n).map(p => BH.plainText(p.steps.join(" "))).join(" | ");
    assert.match(flat(3), /90°/); assert.match(flat(3), /До броска/); assert.match(flat(3), /Назад нельзя/); assert.match(flat(3), /выходит за край/); assert.match(flat(3), /стрелка за клетку не считается/);
    assert.match(flat(3), /по 1 дирхаму за каждую клетку группы/); assert.match(flat(3), /соединённые сторонами/);
    assert.match(flat(3), /Целиком накрыть ковёр противника/); assert.match(flat(3), /цепочкой/); assert.match(flat(2), /любого из двух твоих цветов/); assert.ok(!/верхний ковёр из своей стопки/.test(flat(3)));
    assert.match(flat(2), /верхний ковёр из своей стопки/);
    for (const n of [2, 3, 4]) for (const p of st(n)) { assert.ok(p.steps.length <= 4, p.title); for (const l of p.steps) assert.ok(words(l) <= 16, l); }
  });
  t("marrakech p.3: a visible half and a dirham are a point each; equal — the most dirhams, then a draw", () => {
    const c = BH.ctxOf(sess(3));
    assert.strictEqual(BH.endExtra(G, c).map(x => x.id).join(), "halves,coins");
    assert.strictEqual(BH.endTotal(G, sheet({ halves: 14, coins: 23 }), c), 37);
    let r = BH.endWinners(G, ["a", "b"], { a: sheet({ halves: 20, coins: 10 }), b: sheet({ halves: 12, coins: 18 }) }, c);
    assert.strictEqual(r.winners.join(), "b"); assert.strictEqual(r.decidedBy, "coins");
    r = BH.endWinners(G, ["a", "b"], { a: sheet({ halves: 15, coins: 15 }), b: sheet({ halves: 15, coins: 15 }) }, c);
    assert.strictEqual(r.winners.join(), "a,b"); assert.ok(r.shared);
  });
  t("marrakech: rules, groups, questions refer to real sections; the words exist; the disputed points are marked", () => {
    const ruleIds = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(ruleIds.has(id), id);
    assert.strictEqual(G.ruleGroups.flatMap(gr => gr.ids).length, G.rules.length);
    for (const f of G.faq) assert.ok(ruleIds.has(f.ref), f.q);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(ruleIds.has(id), id);
    assert.strictEqual(G.faq.filter(f => f.src === "disputed").length, 4);
    const termIds = new Set(Object.keys(G.terms));
    const all = [2, 3, 4].map(n => { const s = sess(n), c = BH.ctxOf(s); return BH.setupSteps(s).map(st => typeof st.text === "function" ? st.text(c) : st.text).join(" ") + BH.stagesOf(G, c, 0, 0).map(p => p.steps.join(" ")).join(" ") + G.endScore.steps(c).join(" ") + G.endScore.end(c).join(" "); }).join(" ")
      + Object.values(G.terms).map(x => x.text).join(" ");
    for (const id of BH.termsIn(all)) assert.ok(termIds.has(id), id);
  });
  console.log(`marrakech: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}

{
  const G = BH.game("azul"), before = passed;
  const ids = ["a", "b", "c", "d"];
  const sess = (n, opts) => ({ gameId: "azul", players: ids.slice(0, n), exp: [], opts: opts || {}, rounds: [], setupDone: {}, first: null });
  const words = s => BH.plainText(String(s)).split(/\s+/).filter(Boolean).length;
  const txt = s => BH.setupSteps(s).map(st => BH.plainText(typeof st.text === "function" ? st.text(BH.ctxOf(s)) : st.text)).join(" ");
  const sheet = o => Object.assign({ cards: [] }, o);
  t("azul p.2: 2–4 players; factories 5/7/9; 100 tiles; the wheel before the factories are filled; the grey side by the option", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 4);
    assert.strictEqual(BH.setupSteps(sess(3)).map(s => s.id).join(), "boards,factories,bag,fill");
    assert.strictEqual(G.first.at, "fill");
    assert.match(txt(sess(2)), /5 дисков складов/); assert.match(txt(sess(3)), /7 дисков складов/); assert.match(txt(sess(4)), /9 дисков складов/);
    assert.match(txt(sess(3)), /уберите в коробку/); assert.doesNotMatch(txt(sess(4)), /уберите в коробку/, "all boards and factories are used with 4 players");
    assert.match(txt(sess(3)), /100 плиток — по 20/); assert.match(txt(sess(3)), /по 4 плитки/);
    assert.match(txt(sess(3)), /цветной стеной/); assert.match(txt(sess(3, { grey: true })), /серой стеной/);
    assert.match(BH.setupSteps(sess(3, { grey: true }))[0].art, /grey\.webp/);
    for (const n of [2, 3, 4]) for (const st of BH.setupSteps(sess(n))) assert.ok(words(typeof st.text === "function" ? st.text(BH.ctxOf(sess(n))) : st.text) <= 30, st.id);
  });
  t("azul pp.3–6: a round — take, pattern line, wall tiling, next round; the grey wall changes the tiling", () => {
    assert.ok(BH.isEndScored(G)); assert.ok(G.rounds.turns);
    assert.strictEqual(G.rounds.tab, "Раунд"); assert.strictEqual(G.rounds.title, "Как идёт раунд");
    const st = o => BH.stagesOf(G, BH.ctxOf(sess(3, o)), 0, 0);
    assert.strictEqual(st().map(p => p.short).join(), "Взять,Узор,Стена,Раунд");
    const flat = o => st(o).map(p => BH.plainText(p.steps.join(" "))).join(" | ");
    assert.match(flat(), /все плитки одного цвета со склада/); assert.match(flat(), /справа налево/); assert.match(flat(), /слева направо/);
    assert.match(flat(), /клетку её цвета/); assert.match(flat(), /не ниже 0/); assert.match(flat(), /полный горизонтальный ряд/);
    assert.match(flat({ grey: true }), /на любую клетку ряда стены/); assert.match(flat({ grey: true }), /без повтора в столбце/); assert.match(flat({ grey: true }), /переложи все плитки этой линии на линию пола/); assert.match(flat(), /тот же ряд стены/);
    assert.match(st({ grey: true })[2].art, /grey\.webp/);
    { const g3 = st({ grey: true })[2].steps.map(BH.plainText); assert.ok(g3.findIndex(l => /переложи/.test(l)) < g3.findIndex(l => /штрафы/.test(l)), "the grey special case before the floor penalty (p. 6)"); }
    for (const o of [{}, { grey: true }]) for (const p of st(o)) { assert.ok(p.steps.length <= 4, p.title); for (const l of p.steps) assert.ok(words(l) <= 16, l); }
  });
  t("azul p.6: the track + 2 a row, 7 a column, 10 a colour; equal — the most rows, then a draw", () => {
    const c = BH.ctxOf(sess(3));
    assert.strictEqual(BH.endExtra(G, c).map(x => x.id).join(), "track,rows,cols,colors");
    assert.strictEqual(BH.endTotal(G, sheet({ track: 60, rows: 2, cols: 1, colors: 1 }), c), 60 + 4 + 7 + 10);
    let r = BH.endWinners(G, ["a", "b"], { a: sheet({ track: 70, rows: 1 }), b: sheet({ track: 68, rows: 2 }) }, c);
    assert.strictEqual(r.winners.join(), "b"); assert.strictEqual(r.decidedBy, "rows");
    r = BH.endWinners(G, ["a", "b"], { a: sheet({ track: 70, rows: 1 }), b: sheet({ track: 63, rows: 1, cols: 1 }) }, c);
    assert.strictEqual(r.winners.join(), "a,b", "only the rows decide: equal rows — a draw even with a column more");
    r = BH.endWinners(G, ["a", "b"], { a: sheet({ track: 70, rows: 1 }), b: sheet({ track: 70, rows: 1 }) }, c);
    assert.strictEqual(r.winners.join(), "a,b"); assert.ok(r.shared);
  });
  t("azul: rules, groups, questions refer to real sections; the words exist", () => {
    const ruleIds = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(ruleIds.has(id), id);
    assert.strictEqual(G.ruleGroups.flatMap(gr => gr.ids).length, G.rules.length);
    for (const f of G.faq) assert.ok(ruleIds.has(f.ref), f.q);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(ruleIds.has(id), id);
    const termIds = new Set(Object.keys(G.terms));
    const all = [[2, {}], [3, { grey: true }], [4, {}]].map(([n, o]) => { const s = sess(n, o), c = BH.ctxOf(s); return BH.setupSteps(s).map(st => typeof st.text === "function" ? st.text(c) : st.text).join(" ") + BH.stagesOf(G, c, 0, 0).map(p => p.steps.join(" ")).join(" "); }).join(" ")
      + G.endScore.steps.join(" ") + G.endScore.end.join(" ") + Object.values(G.terms).map(x => x.text).join(" ");
    for (const id of BH.termsIn(all)) assert.ok(termIds.has(id), id);
  });
  console.log(`azul: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  const G = BH.game("readysetbet"), before = passed;
  const sess = (n, opts = {}) => ({ gameId: "readysetbet", players: Array.from({ length: n }, (_, i) => "p" + i), exp: [], opts, rounds: [] });
  const ctx = (n, o) => BH.ctxOf(sess(n, o));
  const steps = (n, o) => BH.setupSteps(sess(n, o)), by = (n, id, o) => steps(n, o).find(s => s.id === id);
  const txt = (n, id, o) => { const st = by(n, id, o); return st ? BH.plainText(typeof st.text === "function" ? st.text(ctx(n, o)) : st.text) : ""; };
  const ph = (n, r, o) => BH.stagesOf(G, ctx(n, o), r, 4).map(p => p.title + ": " + p.steps.join(" ")).join(" | ");
  const after = (n, r, o) => G.rounds.after(ctx(n, o), r, 4).join(" ");
  const ids = (n, o) => [...BH.gameOptions(G, ctx(n, o)).map(o => o.id)];
  t("readysetbet p.2, p.7: 4 races scored at the end in money; 2–9 players; the session lists those who bet", () => {
    assert.ok(BH.isEndScored(G) && !BH.isRace(G) && !BH.isCoop(G)); assert.strictEqual(G.rounds.count, 4);
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 9);
    assert.strictEqual(BH.endW(G).title, "Подсчёт денег"); assert.strictEqual(BH.roundW(G).one, "Забег");
    assert.match(G.playersHint, /Дилер, который только проводит забеги, в партию не входит/);
    assert.deepStrictEqual([...BH.stagesOf(G, ctx(4), 1, 4).map(s => s.short || s.title)], ["Забег", "Ставки", "Финиш", "Выплаты"]);
    assert.deepStrictEqual([...BH.stagesOf(G, ctx(4), 1, 4).map(s => s.title)], ["Забег", "Ставки", "Конец забега", "Розыгрыш ставок"], "the book's names");
  });
  t("readysetbet p.8: the variants — the Dealer's bets (2–9; forced with nine: 8 colours), the changing Dealer and the app (2–8)", () => {
    assert.deepStrictEqual(ids(4), ["dealer", "rotate", "app", "noprop", "noexotic", "novip"]);
    assert.deepStrictEqual(ids(9), ["noprop", "noexotic", "novip"], "nine: the Dealer bets, nothing to choose");
    assert.ok(!ids(4, { dealer: true }).includes("app") && !ids(4, { rotate: true }).includes("dealer"));
    assert.ok(G.options.every(o => !o.default));
    assert.ok(!G.first.when(ctx(4)) && G.first.when(ctx(9)) && G.first.when(ctx(4, { dealer: true })) && G.first.when(ctx(4, { rotate: true })));
    assert.match(txt(4, "dealer", { dealer: true }), /6 жетонов дилерских ставок и 18 \$/);
    assert.match(txt(9, "dealer"), /6 жетонов дилерских ставок и 18 \$/);
    assert.ok(!/18 \$/.test(txt(4, "dealer", { rotate: true })), "the book gives $18 only to the Dealer of the Dealer's bets");
    assert.match(txt(4, "dealer", { app: true }), /приложение Ready Set Bet/); assert.ok(!/2 кубика|лошадей/.test(txt(4, "dealer", { app: true })));
    assert.match(ph(4, 1, { app: true }), /^Забег: Запусти забег в приложении/);
    const appText = [1, 2, 3].map(r => ph(4, r, { app: true }) + " " + after(4, r, { app: true })).join(" ");
    assert.ok(!/[Дд]илер (кричит|отмечает|возвращает|называет)/.test(appText), "with the app there is no Dealer: " + appText);
    assert.match(appText, /красную линию|redline], ставить больше нельзя/); assert.match(appText, /Отметь 1-е, 2-е и 3-е места/);
  });
  t("readysetbet p.3: setup — the board and supply, 5 prop cards, 1 exotic card, the VIP deck, the Dealer with 2 dice and 9 horses, tokens 2, 3, 3, 4, 5", () => {
    assert.deepStrictEqual([...steps(4).map(s => s.id)], ["board", "prop", "exotic", "dealer", "tokens"]);
    assert.match(txt(4, "prop"), /Откройте 5 верхних карт/); assert.match(txt(4, "exotic"), /откройте 1 карту в ячейку «Первый забег»/); assert.match(txt(4, "exotic"), /VIP-карты/);
    assert.match(txt(4, "dealer"), /2 кубика и 9 лошадей/); assert.match(txt(4, "tokens"), /5 жетонов ставок своего цвета: 2, 3, 3, 4 и 5/);
    assert.match(txt(4, "board"), /6 жетонов победы, приза и показа/);
    assert.deepStrictEqual([...steps(4, { noprop: true, noexotic: true, novip: true }).map(s => s.id)], ["board", "dealer", "tokens"], "simplified: without the cards");
    assert.strictEqual(by(4, "exotic", { noexotic: true }).title, "VIP-карты");
    assert.ok(!/экзотич/.test(txt(4, "exotic", { noexotic: true })));
  });
  t("readysetbet p.3, p.5: 7 or 8 betting without the Dealer return a «3»; 2 without the Dealer leave out the leftmost columns", () => {
    const back = (n, o) => /убирает в коробку один жетон 3/.test(txt(n, "tokens", o));
    assert.ok(!back(6) && back(7) && back(8)); assert.ok(back(9), "nine: 8 bet besides the Dealer");
    assert.ok(!back(7, { dealer: true }) && back(8, { dealer: true }) && back(8, { rotate: true }));
    const left = (n, o) => /крайние левые столбцы/.test(ph(n, 1, o));
    assert.ok(left(2) && !left(3) && left(3, { dealer: true }));
    assert.match(txt(4, "tokens", { dealer: true }), /кроме дилера/); assert.ok(!/кроме дилера/.test(txt(4, "tokens")));
  });
  t("readysetbet: texts are short with the default options and in every variant", () => {
    const words = x => BH.plainText(String(x)).split(/\s+/).filter(w => w && w !== "—").length;
    for (const n of [2, 4, 7, 8, 9]) for (const o of [{}, { dealer: true }, { rotate: true }, { app: true }, { novip: true }, { noexotic: true }]) {
      for (const st of steps(n, o)) assert.ok(words(txt(n, st.id, o)) <= 30, `${n} ${JSON.stringify(o)} setup ${st.id}: ${words(txt(n, st.id, o))}`);
      for (const r of [1, 2, 3, 4]) for (const stage of BH.stagesOf(G, ctx(n, o), r, 4)) {
        assert.ok(stage.steps.length <= 4, `${n} ${JSON.stringify(o)} race ${r} ${stage.title}: ${stage.steps.length} lines`);
        for (const line of stage.steps) assert.ok(words(line) <= 16, `${n} ${JSON.stringify(o)} «${BH.plainText(line)}»`);
      }
    }
  });
  t("readysetbet p.4: the race — 1 cell per sum, the bonus on twice in a row, «Ставки закрыты!» at 3 horses over the red line, the end at cell 15", () => {
    const p = ph(4, 1);
    assert.match(p, /«И — начали!»/); assert.match(p, /на \*1\* ячейку вправо/); assert.match(p, /\*2 раза подряд\*.*\+1, \+2 или \+3/);
    assert.match(p, /\*3\* лошади пересекут \[красную линию\|redline\].*«Ставки закрыты!»/); assert.match(p, /ячейку \*15\*/);
    assert.match(G.terms.bonus.text, /В 3-й раз подряд бонуса нет, в 4-й он снова есть/); assert.match(G.terms.bonus.text, /синие.*\*3\*.*оранжевые.*\*2\*.*красные.*\*1\*.*У лошади 7 бонуса нет/i);
    assert.match(ph(4, 2), /«Глаза змеи!».*«Дюжина!»/); assert.ok(!/Глаза змеи/.test(ph(4, 2, { novip: true }) + ph(4, 1)), "the calls matter only for VIP cards, from race 2");
    for (const o of [{ dealer: true }, { rotate: true }]) assert.match(ph(4, 3, o), /«Глаза змеи!»/, "the players have VIP cards in the Dealer's variants too");
    assert.match(ph(4, 1, { dealer: true }), /^Забег: До старта дилер кладёт \*6\*/); assert.ok(!/До старта/.test(ph(4, 2, { dealer: true })));
    for (const r of [1, 2, 3]) assert.match(after(4, r, { dealer: true }) + after(4, r, { rotate: true }), /Перед следующим забегом дилер кладёт \*6\*.*Перед следующим забегом/);
  });
  t("readysetbet p.5–6: free cells only, tokens stay; payouts — winnings first (token × multiplier), then the red circle; no debt; ties", () => {
    const p = ph(4, 1);
    assert.match(p, /\*свободную\* ячейку/); assert.match(p, /нельзя переложить или забрать/);
    assert.match(p, /Сначала забери.*выигрыш.*одновременно.*Потом забери.*красного кружка/); assert.match(p, /умноженное на число у знака «x»/); assert.match(p, /в минус не уходят/);
    assert.match(G.terms.tie.text, /делят \*2-е\* место, ставки на приз и показ всех этих лошадей играют, а ставки на показ лошадей за ними — нет/); assert.match(G.terms.tie.text, /\*3-е\* место, ставки на показ всех этих лошадей играют/);
    assert.match(G.terms.color.text, /не меньше 4 лошадей/); assert.match(G.terms.prop.text, /При ничьей между ними ставка не играет/);
    assert.match(G.terms.exotic.text, /один игрок кладёт на карту только 1 жетон/);
  });
  t("readysetbet p.7: after races 1–3 — new prop cards, a new exotic card, 2 VIP cards keep 1, horses back; the money after the 4th", () => {
    for (const r of [1, 2, 3]) {
      const a = after(4, r);
      assert.match(a, /Сбросьте \*5\* \[карт условных ставок\|prop\]/); assert.match(a, /новую \[карту экзотической ставки\|exotic\]/);
      assert.match(a, /по \*2\* \{vip\|VIP-карты\}: каждый оставляет одну лицом вверх, а вторую сбрасывает/); assert.match(a, /возвращает лошадей/);
      assert.match(a, new RegExp(`«Конец забега ${r}»`));
    }
    assert.match(after(4, 4), /Каждый считает свои деньги/); assert.ok(!/VIP|лошадей/.test(after(4, 4)));
    assert.ok(!/VIP/.test(after(4, 1, { novip: true })) && !/условных/.test(after(4, 1, { noprop: true })) && !/экзотич/.test(after(4, 1, { noexotic: true })));
    assert.match(after(4, 1, { dealer: true }), /кроме дилера/); assert.ok(!/кроме дилера/.test(after(4, 1, { rotate: true })));
  });
  t("readysetbet p.8: the changing Dealer — stays or hands over, $3, $6, $9 before races 2, 3, 4, no VIP cards in that race", () => {
    assert.match(after(4, 1, { rotate: true }), /остаться ли.*желающий.*сосед дилера слева/);
    [[1, 3], [2, 6], [3, 9]].forEach(([r, d]) => assert.match(after(4, r, { rotate: true }), new RegExp(`берёт из запаса \\*${d} \\$\\*\\. Новый дилер в этом забеге не пользуется своими VIP-картами`)));
    assert.ok(!/остаться ли/.test(after(4, 1) + after(4, 1, { dealer: true })));
  });
  t("readysetbet p.7: the money is written once — the most wins, equal money shares the win", () => {
    const players = ["a", "b", "c"], sheet = v => ({ cards: [], money: v });
    let r = BH.endWinners(G, players, { a: sheet("34"), b: sheet("151"), c: sheet("0") });
    assert.deepStrictEqual([...r.winners], ["b"]);
    r = BH.endWinners(G, players, { a: sheet("40"), b: sheet("40"), c: sheet("12") });
    assert.deepStrictEqual([...r.winners], ["a", "b"]); assert.strictEqual(r.tieOpen.length, 0);
    assert.match(G.scoring.tieNote, /делят победу/);
  });
  t("readysetbet: rules, groups, questions refer to real sections; every picture is in the repository and in the offline cache", () => {
    const rids = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(rids.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(rids.has(id), "faq group " + id);
    for (const f of G.faq) { assert.ok(rids.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], "faq src " + f.src); }
    const grouped = new Set(G.ruleGroups.flatMap(gr => gr.ids)); for (const id of rids) assert.ok(grouped.has(id), "rule in a group: " + id);
    assert.ok(G.rules.every(r => r.page >= 2 && r.page <= 8));
    const stageArt = [ctx(2), ctx(4), ctx(4, { dealer: true }), ctx(9)].flatMap(c => [1, 2, 3, 4].flatMap(r => BH.stagesOf(G, c, r, 4).map(stage => stage.art)));
    const html = [G.cover, ...stageArt, ...steps(4).map(s => s.art), ...G.rules.map(r => r.art || ""), ...Object.values(G.terms).map(x => x.art || "")].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))].concat(Object.values(G.inlineIcons)), sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    assert.strictEqual(srcs.length, 19);
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src); assert.ok(sw.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
  });
  t("readysetbet: all texts are neutral — no «-л» forms", () => {
    const os = [{}, { dealer: true }, { rotate: true }, { app: true }];
    const texts = [2, 4, 9].flatMap(n => os.flatMap(o => [1, 2, 3, 4].flatMap(r => [ph(n, r, o), after(n, r, o)]).concat(steps(n, o).map(x => txt(n, x.id, o)))))
      .concat(G.endScore.steps, G.first.hint, G.tagline, G.playersHint, G.first.hint, ...G.options.map(o => o.label), ...G.faq.map(f => f.q + " " + f.a), ...G.rules.map(r => r.body.replace(/<[^>]+>/g, " ")), ...Object.values(G.terms).map(x => x.text))
      .join(" ").replace(/[Кк]то [а-яё]+/g, "");
    const bad = texts.match(/[А-Яа-яё]+(?:ил|ыл|ал|ял|ёл|ел|ул|ла|ло)(?![А-Яа-яё])/g) || [];
    // a horse, a sum, a digit, an arrow, a bet — not people; and nouns
    const ok = /^(стол|стола|пол|сразу|было|правила?|чисел|числ[оа]|начало|сначала|выпала|выпало|финишировала|сыграла|была|пересекла|победила|заняла|указывала|пришла)$/i;
    assert.strictEqual(JSON.stringify([...new Set(bad.filter(w => !ok.test(w)))]), JSON.stringify([]));
  });
  console.log(`readysetbet: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  const G = BH.game("tiwanaku"), before = passed;
  const sess = (n, opts = {}) => ({ gameId: "tiwanaku", players: Array.from({ length: n }, (_, i) => "p" + i), exp: [], opts, rounds: [] });
  const ctx = (n, o) => BH.ctxOf(sess(n, o));
  const steps = (n, o) => BH.setupSteps(sess(n, o)), by = (n, id, o) => steps(n, o).find(s => s.id === id);
  const txt = (n, id, o) => { const st = by(n, id, o); return st ? BH.plainText(typeof st.text === "function" ? st.text(ctx(n, o)) : st.text) : ""; };
  const ph = (n, o) => BH.stagesOf(G, ctx(n, o), 1, 1).map(p => p.title + ": " + p.steps.join(" ")).join(" | ");
  const ids = (n, o) => [...BH.gameOptions(G, ctx(n, o)).map(o => o.id)];
  const words = x => BH.plainText(String(x)).split(/\s+/).filter(w => w && w !== "—").length;
  t("tiwanaku p.3, p.8: 1–4 players, turn after turn, points written at the end; the first player only with rivals", () => {
    assert.strictEqual(G.players.min, 1); assert.strictEqual(G.players.max, 4);
    assert.strictEqual(G.scoring.type, "end"); assert.ok(G.rounds.turns);
    assert.ok(G.first.when(ctx(2)) && !G.first.when(ctx(1)));
    assert.match(G.first.hint, /случайно/);
  });
  t("tiwanaku p.3: Quechua 5/4/3 (alone as for two: 5), score marker on 10, 4 diversity markers, offerings one set a player (alone one set)", () => {
    for (const [n, k] of [[1, 5], [2, 5], [3, 4], [4, 3]]) assert.match(txt(n, "players"), new RegExp("\\b" + k + " кечуа"), n + " players");
    assert.match(txt(3, "players"), /«10».*4 маркера разнообразия.*нижние ячейки/);
    for (const [n, k] of [[1, 1], [2, 2], [4, 4]]) assert.match(txt(n, "supply"), new RegExp("по " + k + " каждого типа"));
    assert.match(txt(1, "supply"), /Автома подношений не делает/);
    assert.match(txt(2, "supply"), /Закройте оба окошка/);
  });
  t("tiwanaku p.3: 25 or 45 sites; the scenario disc front is never seen; terrain exactly as the disc back; alone 45 and shuffled stacks arrow down", () => {
    assert.match(txt(2, "board"), /45 участков/); assert.match(txt(2, "board", { short: true }), /25 участков/);
    assert.match(txt(2, "board"), /лицевую сторону не должен видеть никто/); assert.match(txt(3, "start"), /как на обороте диска[^]*жетоны культур/);
    assert.match(txt(3, "terrain"), /ровно такие.*как на обороте диска[^]*стопками по типам на поле разнообразия/);
    assert.match(txt(1, "board"), /45 участков/); assert.ok(!/25/.test(txt(1, "board", { short: true })), "no short scenario alone");
    assert.match(txt(1, "terrain"), /Перемешайте их по типам и сложите в 4 стопки стороной со стрелкой вниз/);
    assert.ok(by(1, "automa") && by(1, "automa-start") && !by(2, "automa"));
    assert.match(txt(1, "automa"), /5 фигурок/);
    assert.match(txt(1, "automa-start"), /по столбцам сверху вниз, столбцы слева направо/);
  });
  t("tiwanaku: the short scenario only with rivals, the hard automa only alone", () => {
    assert.deepStrictEqual(ids(2), ["short"]); assert.deepStrictEqual(ids(1), ["hard"]);
    assert.ok(G.options.every(o => o.default === false));
  });
  t("tiwanaku p.4–5: the turn — explore or predict; move rules; discovery by the wheel; +1 VP a marker on the level; prediction; offering", () => {
    const a = ph(3);
    assert.deepStrictEqual([...BH.stagesOf(G, ctx(3), 1, 1).map(s => s.title)], ["Перемещение", "Открытие", "Предсказание", "Подношение"]);
    assert.match(a, /выбери одно: \[исследование\|explore\] или \[предсказание\|predict\]/);
    assert.match(a, /верни кечуа в запас/);
    assert.match(a, /Через \[жетоны культур\|crop\] и своих кечуа он проходит и может повернуть/);
    assert.match(a, /Через чужих кечуа не проходи\. Остановись на первом участке без культуры и без своего кечуа/);
    assert.match(a, /природный элемент участка с золотой стрелкой и его животное с белым указателем/);
    assert.match(a, /окошко \*открытия\*, назови местность всем и закрой окошко/);
    assert.match(a, /1 ПО за каждый свой маркер того же уровня/);
    assert.match(a, /Другой игрок открывает окошко \*предсказания\* и называет культуру\. Её жетон кладут на участок в любом случае/);
    assert.match(a, /При ошибке потеряй столько же ПО, не ниже нуля, и ход окончен\. Иначе можешь предсказывать дальше/);
    assert.match(a, /0, 1, 3, 6 и 10 ПО/);
    assert.match(G.terms.marker.text, /Если маркер уже наверху, получите 1 ПО/);
  });
  t("tiwanaku p.5: crop levels 1–5, offering points 0/1/3/6/10, one chip of a kind", () => {
    for (const [c, v] of [["батат", 1], ["мята", 2], ["чили", 3], ["кукуруза", 4], ["киноа", 5]]) assert.match(G.terms.crop.text, new RegExp(c + " \\*" + v + "\\*"));
    assert.match(G.terms.offering.text, /Очки за 1, 2, 3, 4 и 5 фишек: 0, 1, 3, 6 и 10 ПО/);
    assert.match(G.rules.find(r => r.id === "offering").body, /не может быть больше одной/);
  });
  t("tiwanaku p.6: regions of 1–5 sites with crops 1…N, regions of a type never touch, equal crops never touch", () => {
    assert.match(G.terms.region.text, /от 1 до 5 жетонов местности одного типа, соседних по сторонам.*не касаются даже углами/);
    assert.match(G.terms.region.text, /культуры уровней от 1 до N, все разные/);
    assert.match(G.terms.separation.text, /ни сторонами, ни углами, даже на разной местности/);
  });
  t("tiwanaku p.6: the end — the last terrain token, the turn finished, one Quechua at a time clockwise, a wrong one passes, the last offering", () => {
    const e = G.endScore.end(ctx(3)).join(" ");
    assert.match(e, /последний жетон местности, доигрывает свой ход/);
    assert.match(e, /начиная с него и по часовой стрелке, каждый предсказывает одним кечуа или пасует/);
    assert.match(e, /ошибается.*сразу пасует. Когда спасуют все, каждый может сделать последнее подношение/);
    const solo = G.endScore.end(ctx(1)).join(" ");
    assert.match(solo, /финальных предсказаний в одиночной игре нет/); assert.ok(!/подношение/.test(solo), "the book names no last offering alone");
  });
  t("tiwanaku p.6: the most VP; equal — the most terrain revealed; still equal — shared", () => {
    const players = ["a", "b", "c"], sh = (v, k) => ({ cards: [], points: String(v), revealed: k === null ? "" : String(k) });
    assert.deepStrictEqual([...BH.endWinners(G, players, { a: sh(40, 5), b: sh(52, 3), c: sh(10, 9) }, ctx(3)).winners], ["b"]);
    let r = BH.endWinners(G, players, { a: sh(40, 5), b: sh(40, 8), c: sh(10, 9) }, ctx(3));
    assert.deepStrictEqual([...r.winners], ["b"]); assert.strictEqual(r.decidedBy, "revealed");
    r = BH.endWinners(G, players, { a: sh(40, 6), b: sh(40, 6), c: sh(10, 9) }, ctx(3));
    assert.deepStrictEqual([...r.winners], ["a", "b"]); assert.ok(r.shared);
    assert.match(G.scoring.tieNote, /делят/);
  });
  t("tiwanaku p.9: alone — more VP than the automa; equal points — the automa wins", () => {
    const sh = (v, a) => ({ cards: [], points: String(v), automa: String(a) });
    assert.ok(BH.endWinners(G, ["a"], { a: sh(60, 55) }, ctx(1)).solo.won);
    assert.ok(!BH.endWinners(G, ["a"], { a: sh(55, 55) }, ctx(1)).solo.won);
    const rows = BH.endExtra(G, ctx(1)).map(x => x.id), rows3 = BH.endExtra(G, ctx(3)).map(x => x.id);
    assert.deepStrictEqual([...rows], ["points", "automa"]); assert.deepStrictEqual([...rows3], ["points", "revealed"]);
  });
  t("tiwanaku pp.8–9: alone — no return to the supply, the arrow's colour moves the automa, easy/hard, all Quechua predict, mistakes go on", () => {
    const a = ph(1), h = ph(1, { hard: true });
    assert.match(a, /Вернуть кечуа в запас нельзя/); assert.ok(!/верни кечуа в запас/.test(a));
    assert.match(a, /После предсказания можно сразу и исследовать/);
    assert.match(a, /в лёгком режиме ничего не происходит/); assert.match(h, /ход окончен, двинь по ней любую фигурку автомы/);
    assert.match(a, /фигурку автомы\|automa\] цвета стрелки: по прямой, через всё, за краем по \[тропе\|trail\]/); assert.match(a, /даже только что открытом/);
    assert.match(a, /назови культуру, открой колесом окошко/); assert.match(a, /после предсказаний и после исследования/);
    assert.match(a, /сразу все твои кечуа на жетонах местности без культуры/);
    assert.match(a, /Ошибка: потеряй ПО и продолжай/);
    assert.match(G.rules.find(r => r.id === "solo-predict").body, /При ничьей побеждает автома/);
  });
  t("tiwanaku: texts are short — setup ≤30 words, a stage ≤4 lines of ≤16 words, ≤4 stages", () => {
    for (const n of [1, 2, 3, 4]) for (const o of [{}, { short: true }, { hard: true }]) {
      for (const st of steps(n, o)) assert.ok(words(txt(n, st.id, o)) <= 30, n + " " + st.id + ": " + words(txt(n, st.id, o)));
      const stages = BH.stagesOf(G, ctx(n, o), 1, 1); assert.ok(stages.length <= 4);
      for (const stage of stages) { assert.ok(stage.steps.length <= 4, stage.title); for (const line of stage.steps) assert.ok(words(line) <= 16, "«" + BH.plainText(line) + "» " + words(line)); }
    }
  });
  t("tiwanaku: rules, groups, questions refer to real sections; every picture is in the repository and in the offline cache", () => {
    const rids = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(rids.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(rids.has(id), "faq group " + id);
    for (const f of G.faq) { assert.ok(rids.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], "faq src " + f.src); }
    const grouped = new Set(G.ruleGroups.flatMap(gr => gr.ids)); for (const id of rids) assert.ok(grouped.has(id), "rule in a group: " + id);
    const faqd = new Set(G.faqGroups.flatMap(gr => gr.refs)); for (const f of G.faq) assert.ok(faqd.has(f.ref), "faq in a group: " + f.ref);
    const stageArt = [ctx(1), ctx(3)].flatMap(c => BH.stagesOf(G, c, 1, 1).map(stage => stage.art));
    const html = [G.cover, G.rounds.art, ...stageArt, ...steps(1).map(s => s.art), ...steps(3).map(s => s.art), ...G.rules.map(r => r.art || ""), ...Object.values(G.terms).map(x => x.art || "")].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))].concat(Object.values(G.inlineIcons)), sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    assert.strictEqual(srcs.length, 16);
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src); assert.ok(sw.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
    const terms = new Set(Object.keys(G.terms)), all = [...steps(1), ...steps(3)].map(s => String(typeof s.text === "function" ? s.text(ctx(3)) : s.text)).concat(ph(1), ph(3), ph(1, { hard: true }), ...G.endScore.steps(ctx(3)), ...Object.values(G.terms).map(x => x.text)).join(" ");
    for (const m of all.matchAll(/\[[^\]|]+\|([a-z-]+)\]/g)) assert.ok(terms.has(m[1]), "term " + m[1]);
    for (const m of all.matchAll(/\{([a-z]+)\|/g)) assert.ok(G.inlineIcons[m[1]], "icon " + m[1]);
  });
  t("tiwanaku: all texts are neutral — no «-л» forms", () => {
    const os = [{}, { short: true }, { hard: true }];
    const texts = [1, 2, 4].flatMap(n => os.flatMap(o => [ph(n, o), ...G.endScore.end(ctx(n, o)), ...G.endScore.steps(ctx(n, o))].concat(steps(n, o).map(x => txt(n, x.id, o)))))
      .concat(G.first.hint, G.tagline, ...G.options.map(o => o.label), ...G.faq.map(f => f.q + " " + f.a), ...G.rules.map(r => r.body.replace(/<[^>]+>/g, " ")), ...Object.values(G.terms).map(x => x.text))
      .join(" ").replace(/[Кк]то [а-яё]+/g, "");
    const bad = texts.match(/[А-Яа-яё]+(?:ил|ыл|ал|ял|ёл|ел|ул|ла|ло)(?![А-Яа-яё])/g) || [];
    const ok = /^(было|правил[оа]?|чисел|числ[оа]|начал[оа]|сначала)$/i;
    assert.strictEqual(JSON.stringify([...new Set(bad.filter(w => !ok.test(w)))]), JSON.stringify([]));
  });
  console.log(`tiwanaku: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  const G = BH.game("fourtails"), before = passed;
  const sess = (n, opts = {}) => ({ gameId: "fourtails", players: Array.from({ length: n }, (_, i) => "p" + i), exp: [], opts, rounds: [] });
  const ctx = (n, o) => BH.ctxOf(sess(n, o));
  const DUEL = { duel: true };
  const by = (n, id, o) => BH.setupSteps(sess(n, o)).find(s => s.id === id);
  const txt = (n, id, o) => { const st = by(n, id, o); return st ? BH.plainText(typeof st.text === "function" ? st.text(ctx(n, o)) : st.text) : ""; };
  const ph = (n, o) => BH.stagesOf(G, ctx(n, o), 1, 1).map(p => p.title + ": " + p.steps.join(" ")).join(" | ");
  const rows = (n, o) => BH.endExtra(G, ctx(n, o));
  const row = (n, id, o) => rows(n, o).find(x => x.id === id);
  t("fourtails: 2–6 players, turn after turn, points counted at the end; for two — the duel box by default or the base box", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 6);
    assert.strictEqual(G.scoring.type, "end"); assert.ok(G.rounds.turns);
    assert.deepStrictEqual([...BH.gameOptions(G, ctx(2)).map(o => o.id)], ["duel", "one"]);
    assert.deepStrictEqual([...BH.gameOptions(G, ctx(2, DUEL)).map(o => o.id)], ["duel"]);
    assert.deepStrictEqual([...BH.gameOptions(G, ctx(4)).map(o => o.id)], []);
    assert.strictEqual(G.options.find(o => o.id === "duel").default, true);
  });
  t("fourtails base p.13, ГП p.10: the egg face down, spun and turned; each grows the python whose tail looks at them; 7 cards; the dealer plays first", () => {
    assert.match(txt(4, "egg"), /в центр рубашкой вверх, раскрутите и переверните/);
    assert.match(txt(4, "egg"), /Каждый растит питона, чей хвост смотрит на него/);
    assert.match(txt(2, "egg", DUEL), /«Гремучей пары»/);
    assert.match(txt(2, "egg"), /двух питонов: с хвостом, который смотрит на него, и с хвостом по левую руку/);
    assert.match(txt(2, "egg", { one: true }), /Договоритесь, какой из них идёт в зачёт/); assert.ok(!/зачёт/.test(txt(2, "egg")));
    assert.match(txt(3, "egg"), /Лишнего питона можно растить вне зачёта/);
    assert.match(txt(6, "egg"), /большое яйцо из двух тайлов/); assert.match(txt(5, "egg"), /Шестого питона можно растить вне зачёта/); assert.ok(!/Шестого/.test(txt(6, "egg")));
    for (const n of [2, 3, 6]) assert.match(txt(n, "deck"), /каждому по 7 карт/);
    assert.match(txt(4, "deck"), /базы и «Улётных кокосов»/); assert.match(txt(2, "deck", DUEL), /«Гремучей пары» и «Светлячков»/);
    assert.match(txt(6, "deck"), /обеих коробок с дополнениями/); assert.ok(!/Маленькие яйца/.test(txt(6, "deck")), "the books do not say which tiles make the big egg");
    assert.match(txt(4, "field"), /6 или 7 карт от яйца/);
    assert.strictEqual(G.first.at, "deck"); assert.match(G.first.hint, /Первым ходит тот, кто раздавал карты/);
  });
  t("fourtails base pp.4–14: the turn — a card to a tail of its colour, else to another python or take a bandage; draw to 7; bandage, cross, friends, end cards", () => {
    const a = ph(4), d = ph(2, DUEL);
    assert.deepStrictEqual([...BH.stagesOf(G, ctx(4), 1, 1).map(s => s.title)], ["Ход", "Бинт", "Рядом с питоном", "Голова"]);
    assert.match(a, /Положи 1 карту к \[концу хвоста\|tail\] питона её цвета: своего или чужого/);
    assert.match(a, /Положи карту другому питону/); assert.match(a, /забери \[бинт\|bandage\] из любого питона, положив вместо него карту цвета этого питона той же формы/);
    assert.match(a, /После хода возьми 1 карту из колоды\. Если в руке меньше \*7\*, добери до \*7\*/);
    assert.match(a, /Забрать его из питона нельзя/); assert.match(a, /Если есть бинт-перекрёсток, положи его, чтобы помочь сопернику/);
    assert.match(a, /Друг не должен перекрывать хвост/); assert.match(a, /Каждая сторона, которой касается питон: у друга \+2, у ежа −2/);
    assert.match(a, /\[Кокос\|coconut\] клади перед питоном или на любую карту, кроме головы/); assert.ok(!/coconut/.test(d), "no coconuts in the duel box");
    assert.match(a, /В руке только такие карты, а колода не пуста\? Пропусти ход и возьми 1 карту/);
    assert.match(a, /\[Голову\|head\], \[шляпу\|hat\] и \[москитов\|mosquito\] клади, только когда ходить больше нечем/); assert.ok(!/светлячков\|firefly\] клади/.test(d), "fireflies are not end-game cards (p. 14)");
    assert.match(a, /заменить крайний прямой бинт, но не наоборот/);
    assert.match(d, /светлячк/); assert.ok(!/светлячк/.test(a), "no fireflies in the base box");
  });
  t("fourtails base p.16, ГП p.12, the expansions: every card's points", () => {
    const sh = { plain: "10", rabbits: "2", friends: "3", travelers: [1, 3], bandages: "2", cross: "2", head: 1, hat: [6], badhat: [], thorns: "1", knots: "2", hedgehogs: "1", mosquitoes: [2] };
    // 10 + 6 + 6 + 4 + 4 + 4 + 10 + 6 − 3 − 4 − 2 − 2 = 39
    assert.strictEqual(BH.endTotal(G, sh, ctx(4), { a: sh }), 39);
    assert.strictEqual(BH.endTotal(G, Object.assign({}, sh, { badhat: [5] }), ctx(4), {}), 34);
    // the duel: hats +7/+8 (user's retail box), mosquitoes −5/−6, fireflies +5/+6, no minus hats; 5–6p combines all hats 3..8
    assert.deepStrictEqual([...row(2, "hat", DUEL).picks], [7, 8]); assert.deepStrictEqual([...row(2, "mosquitoes", DUEL).picks], [5, 6]);
    assert.deepStrictEqual([...row(2, "fireflies", DUEL).picks], [5, 6]); assert.ok(!row(2, "badhat", DUEL));
    assert.deepStrictEqual([...row(4, "hat").picks], [3, 4, 5, 6]); assert.deepStrictEqual([...row(4, "mosquitoes").picks], [1, 2, 3, 4]); assert.ok(!row(4, "fireflies"));
    assert.deepStrictEqual([...row(6, "hat").picks], [3, 4, 5, 6, 7, 8]);
    assert.deepStrictEqual([...row(6, "mosquitoes").picks], [1, 2, 3, 4, 5, 6]); assert.ok(row(6, "fireflies") && row(6, "badhat"));
    assert.deepStrictEqual([...row(4, "travelers").picks], [1, 2, 3]);
    const fire = { plain: "0", head: 1, hat: [8], fireflies: [5, 6], mosquitoes: [5] };
    assert.strictEqual(BH.endTotal(G, fire, ctx(2, DUEL), {}), 24);
  });
  t("fourtails base p.15: two players with the base box add up two pythons (two heads), or one python counts", () => {
    assert.ok(row(2, "heads") && !row(2, "head")); assert.ok(row(2, "head", { one: true }) && !row(2, "heads", { one: true }));
    assert.strictEqual(BH.endTotal(G, { plain: "3", heads: "2" }, ctx(2), {}), 23);
    assert.match(G.endScore.end(ctx(2)).join(" "), /обоих питонов/); assert.ok(!/обоих/.test(G.endScore.end(ctx(4)).join(" ")));
  });
  t("fourtails base p.15: the game goes on while anyone can play; a python without a head counts too; the most points win, a tie is shared", () => {
    const e = G.endScore.end(ctx(4)).join(" ");
    assert.match(e, /Игра заканчивается, когда колода пуста, питоны выращены/); assert.match(e, /без головы и шляпы тоже участвует/);
    const w = BH.endWinners(G, ["a", "b"], { a: { plain: "9" }, b: { plain: "8", head: 1 } }, ctx(2, DUEL));
    assert.deepStrictEqual([...w.winners], ["b"]);
    assert.deepStrictEqual([...BH.endWinners(G, ["a", "b"], { a: { plain: "9" }, b: { plain: "9" } }, ctx(2, DUEL)).winners], ["a", "b"]);
    assert.match(G.scoring.tieNote, /делят/);
  });
  t("fourtails: the terms say what the books say — friend 2 a side up to 8, hedgehog −2 up to −8 and not through a bandage, cross 2 a direction up to 4, hats, coconut not on a head", () => {
    assert.match(G.terms.friend.text, /\*\+2\* за каждую сторону.*до \*8\*/); assert.match(G.terms.friend.text, /не должен перекрывать хвост/);
    assert.match(G.terms.hedgehog.text, /\*2\* очка за каждую сторону.*до \*8\*/); assert.match(G.terms.hedgehog.text, /через бинт ёж не колет/);
    assert.match(G.terms.cross.text, /\*\+2\* за каждое направление, всего до \*4\*/); assert.match(G.terms.cross.text, /забрать его из питона нельзя/);
    for (const v of ["Сомбреро *+3*", "шлем викинга *+4*", "роуч с перьями *+5*", "шляпа со стрелой *+6*", "*+7* и *+8*", "*−3*", "*−4*", "*−5*", "*−6*"]) assert.ok(G.terms.hat.text.includes(v), v);
    assert.match(G.terms.coconut.text, /кроме головы/); assert.match(G.terms.coconut.text, /не двигают и не меняют на бинт/);
    assert.match(G.terms.firefly.text, /москитов уже не положить/); assert.match(G.terms.traveler.text, /морковкой очков не даёт/);
    assert.match(G.terms.head.text, /бинтом голову заменить нельзя/i);
  });
  console.log(`fourtails: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  const G = BH.game("industryduel"), before = passed;
  const sess = (opts = {}) => ({ gameId: "industryduel", players: ["a", "b"], exp: [], opts, rounds: [] });
  const ctx = o => BH.ctxOf(sess(o));
  const ids = o => BH.setupSteps(sess(o)).map(s => s.id);
  const txt = (id, o) => { const st = BH.setupSteps(sess(o)).find(s => s.id === id); return st ? BH.plainText(st.text) : ""; };
  const ph = (o, r = 1) => BH.stagesOf(G, ctx(o), r, 4).map(p => p.title + ": " + p.steps.join(" ")).join(" | ");
  const row = (id, o) => BH.endExtra(G, ctx(o)).find(x => x.id === id);
  t("industryduel p.1, p.4: two players, four rounds, the richest wins; one board of six — none marked is Британия", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 2);
    assert.strictEqual(G.rounds.count, 4); assert.strictEqual(G.scoring.type, "end");
    const boards = [...G.options.filter(o => o.group === "board").map(o => o.id)];
    assert.deepStrictEqual(boards, ["alps", "baltic", "transc", "victoria", "newengland"]);
    assert.ok(G.options.every(o => !o.default));
    assert.match(txt("board"), /поле «Британия»/); assert.match(txt("board"), /Особых правил у этого поля нет/);
    assert.match(txt("board", { alps: true }), /поле «Альпы»/);
  });
  t("industryduel p.4: setup — the board's own steps, the colours, three pairs chosen by the second player first, 25 cards", () => {
    assert.deepStrictEqual([...ids()], ["board", "colors", "pairs", "deck"]);
    assert.deepStrictEqual([...ids({ baltic: true })], ["board", "ferries", "colors", "pairs", "deck"]);
    assert.deepStrictEqual([...ids({ transc: true })], ["board", "mainline", "colors", "pairs", "deck"]);
    assert.deepStrictEqual([...ids({ newengland: true })], ["board", "universities", "colors", "pairs", "deck"]);
    assert.match(txt("colors"), /диски капитала 1–4, 16 поездов и жетон игрока/);
    assert.match(txt("pairs"), /3 случайных промышленника, рядом с каждым — случайное стартовое предприятие\. Первым пару выбирает игрок без жетона первого игрока, потом его владелец/);
    assert.match(txt("pairs"), /ресурсы, указанные сверху стартового предприятия/);
    assert.match(txt("pairs", { randompairs: true }), /случайного промышленника и случайное стартовое предприятие/);
    assert.match(txt("pairs", { noind: true }), /без промышленников/i); assert.ok(!/жетон игрока/.test(txt("colors", { noind: true }))); assert.match(txt("colors"), /жетон игрока/);
    assert.match(txt("deck"), /колоду из 25 карт предприятий, вместе с портовыми/);
    assert.strictEqual(G.first.at, "colors");
    assert.match(txt("ferries", { baltic: true }), /чёрную переправу положите один рубашкой вверх, на белую — лицом вверх/);
    assert.match(txt("mainline", { transc: true }), /крайнее левое деление, другой на крайнее правое/);
    assert.match(txt("universities", { newengland: true }), /по одной над каждым из трёх университетских городов/);
  });
  t("industryduel pp.4–6: the round — 6 cards, a disc not where yours or the same value lies, 5 turns; results left to right, compensation first; the path; the production", () => {
    const a = ph();
    assert.deepStrictEqual([...BH.stagesOf(G, ctx(), 1, 4).map(s => s.title)], ["Аукцион", "Итоги аукциона", "Путь", "Производство"]);
    assert.match(a, /выкладывает \*6\* карт обычной стороной вверх под городами нижнего края/);
    assert.match(a, /Нельзя класть диск туда, где уже лежит твой диск или диск того же значения, даже \[нейтральный\|neutral\]/);
    assert.match(a, /Один из \*5\* ходов: положи \[жетон игрока\|token\]/); assert.match(ph({ noind: true }), /у тебя \*4\* хода/);
    assert.match(a, /Разбирай карты слева направо\. Старший диск забирает карту и кладёт её обычной стороной вверх/);
    assert.match(a, /Сначала получи \[компенсацию\|comp\]: путь \[здесь\|here\] силой, равной диску/);
    assert.match(a, /Сразу примени его эффект и сбрось карту/);
    assert.match(a, /примени эффекты двух его городов/); assert.match(a, /Дели её между городами как хочешь/); assert.match(a, /только если проложить его негде/);
    assert.match(a, /каждое своё предприятие один раз, по очереди\. Вернуться к предыдущей карте уже нельзя/);
    assert.match(a, /\[Добыча\|mining\] обязательна, а \[переработку\|processing\] можно пропустить/);
    assert.match(a, /Один раз за фазу можно провести \{modern\|модернизацию\} по эффекту \[стартового предприятия\|starter\]/);
    assert.match(ph({ alps: true }), /\[туннель\|tunnel\] стоит 1 \{tech\|жетон технологии\}/);
    assert.match(ph({ baltic: true }), /снижает силу на 1 за каждый \[якорь\|anchor\]/);
    assert.match(ph({ transc: true }), /\[Рельсы\|rail\] сразу двигают твой поезд по \[магистрали\|mainline\], а после её постройки дают по \*2\* монеты/);
    assert.match(ph({ victoria: true }), /второй поезд/); assert.match(ph({ newengland: true }), /\[университетском городе\|university\] плати 1/);
    assert.match(G.rounds.after(ctx(), 1).join(" "), /переворачивает \[жетон первого игрока\|firsttoken\] и передаёт его сопернику/);
    assert.match(G.rounds.after(ctx(), 4).join(" "), /последний/);
  });
  t("industryduel p.6, pp.8–10: money, 2 a technology token left, the board's rewards", () => {
    assert.strictEqual(BH.endTotal(G, { money: "57", tech: "3" }, ctx(), {}), 63);
    assert.ok(!row("anchors") && !row("mainline") && !row("mines"));
    assert.ok(row("anchors", { baltic: true }) && row("mainline", { transc: true }) && row("mines", { victoria: true }));
    assert.strictEqual(BH.endTotal(G, { money: "40", mainline: true }, ctx({ transc: true }), {}), 53);
    assert.strictEqual(BH.endTotal(G, { money: "40", mines: "2" }, ctx({ victoria: true }), {}), 60);
    assert.strictEqual(BH.endTotal(G, { money: "0", mines: "4" }, ctx({ victoria: true }), {}), 40, "p.10: four mines on the board");
    // the anchors: 10 to the one who has more; equal — nobody (p. 8 «на чьих паромах больше»)
    const A = { a: { money: "0", anchors: "5" }, b: { money: "0", anchors: "3" } };
    assert.strictEqual(BH.endTotal(G, A.a, ctx({ baltic: true }), A), 10); assert.strictEqual(BH.endTotal(G, A.b, ctx({ baltic: true }), A), 0);
    const E = { a: { anchors: "4" }, b: { anchors: "4" } };
    assert.strictEqual(BH.endTotal(G, E.a, ctx({ baltic: true }), E), 0);
    // the info rows bring nothing
    assert.strictEqual(BH.endTotal(G, { money: "10", enterprises: "7", res: "9", firsttoken: true }, ctx(), {}), 10);
  });
  t("industryduel p.6: a tie — more enterprise cards, then more resources, then the first player token", () => {
    const w = s => [...BH.endWinners(G, ["a", "b"], s, ctx()).winners];
    assert.deepStrictEqual(w({ a: { money: "30", enterprises: "6" }, b: { money: "30", enterprises: "7" } }), ["b"]);
    assert.deepStrictEqual(w({ a: { money: "30", enterprises: "7", res: "5" }, b: { money: "30", enterprises: "7", res: "4" } }), ["a"]);
    assert.deepStrictEqual(w({ a: { money: "30", enterprises: "7", res: "5" }, b: { money: "30", enterprises: "7", res: "5", firsttoken: true } }), ["b"]);
    assert.deepStrictEqual(w({ a: { money: "31" }, b: { money: "30", enterprises: "9" } }), ["a"]);
  });
  console.log(`industryduel: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
// Дюжина короля (King of 12): the Russian rulebook of Эврикус, 8 pages
{
  const G = BH.game("kingof12"), before = passed;
  const sess = (rounds, opts = {}, n = 3) => ({ gameId: "kingof12", players: ["a", "b", "c", "d"].slice(0, n), exp: [], opts,
    rounds: rounds.map(w => ({ scores: { a: w === "a" ? 1 : 0, b: w === "b" ? 1 : 0, c: w === "c" ? 1 : 0, d: w === "d" ? 1 : 0 } })) });
  const ph = opts => BH.stagesOf(G, BH.ctxOf(sess([], opts)), 1, 3).map(p => p.title + ": " + p.steps.join(" ")).join(" | ");
  const steps = opts => BH.setupSteps(sess([], opts));
  t("kingof12 p.1: 2–4 players, 8+, 20 min; everyone plays at once — nobody starts; the promo cards exclude each other", () => {
    assert.strictEqual(G.players.min, 2); assert.strictEqual(G.players.max, 4);
    assert.strictEqual(G.age, "8+"); assert.strictEqual(G.time, "20 мин"); assert.ok(!G.first); assert.strictEqual(G.rounds.leader, false);
    assert.ok(G.options.every(o => o.default === false));
    assert.deepStrictEqual([...G.options.filter(o => o.group === "promo").map(o => o.id)], ["collector", "faun"]);
  });
  t("kingof12 p.1: setup — 15 tokens; a set of 7 the same for all: the Knight and 6 more, at least 2 blue crystals; or the first game's set", () => {
    assert.deepStrictEqual([...steps({}).map(s => s.id)], ["tokens", "cards", "same", "dice"]);
    assert.deepStrictEqual([...steps({ first: true }).map(s => s.id)], ["tokens", "cards", "dice"]);
    assert.match(steps({})[0].text, /\*15\*.*\*9\* жетонов по \*1\* очку и \*6\* по \*2\*/);
    const card = o => steps(o).find(s => s.id === "cards").text;
    assert.match(card({}), /откладывает \[Рыцаря\|knight\], перемешивает остальные \*11\* разных карт и тянет \*6\*: хотя бы \*2\* из них/);
    assert.ok(!/12\* карт своего цвета|карт своего цвета|вензел/.test(card({}) + " " + card({ first: true }) + " " + card({ faun: true })), "all 4 card sets are identical: players take an identical set of 7 cards without color/crest mentions");
    assert.match(card({ first: true }), /одинаковый набор из \*7\* карт/);
    for (const k of ["knight", "sorcerer", "oracle", "alchemist", "robot", "parasite", "golem"]) assert.match(card({ first: true }), new RegExp("\\|" + k + "\\]"));
    const same = o => steps(o).find(s => s.id === "same").text;
    assert.match(same({}), /\{crystal\|голубым кристаллом\} меньше \*2\*/); assert.match(same({}), /такой же набор из \*7\* карт/);
    assert.match(card({ faun: true }), /\[Рыцаря\|knight\] и промокарту \[Фавн\|faun\], перемешивает остальные \*11\* разных карт и тянет \*5\*/);
    assert.ok(!/промокарт/.test(card({ faun: true, first: true })), "no promo card with the first game's set");
    assert.match(steps({}).find(s => s.id === "dice").text, /кубики не перебрасывают/);
  });
  t("kingof12 pp.2–3: a play — cards at once, equal cards cancel, effects, equal values cancel, 2 and 1 tokens, discard; the round's end", () => {
    assert.deepStrictEqual([...BH.stagesOf(G, BH.ctxOf(sess([])), 1, 3).map(s => s.title)], ["Карты", "Эффекты", "Кубики", "Сброс"]);
    const r = ph({});
    assert.match(r, /все открывают карты одновременно/); assert.match(r, /Одинаковые карты \[отменяются\|cancel\]/);
    assert.match(r, /\[Торговцы\|merchants\] срабатывают первыми, \[Оракул\|oracle\] — последним/); assert.match(r, /на твой кубик действуют несколько эффектов, их порядок выбираешь ты/); assert.match(r, /меньше 1 или больше 12/);
    assert.match(r, /даже если твоя карта отменена/); assert.match(r, /Одинаковые значения отменяются: закрой такой кубик рукой/);
    assert.match(r, /\{token\|жетон\} \*2\*\. Следующий — жетон \*1\*/); assert.match(r, /значение 0/);
    assert.match(r, /\*8\* очков и больше или в руке осталась \*1\* карта/); assert.match(r, /\*не перебрасывай\*/);
    assert.match(ph({ collector: true }), /\[Коллекционер\|collector\] не отменён, а твой кубик отменён\? Ты \[победитель\|winner\], прежний победитель — второй/);
    assert.match(ph({ faun: true }), /\[Фавн\|faun\]\? Поверни его на наибольшую грань, которой нет у других/); assert.ok(!/Фавн/.test(ph({ faun: true, first: true })));
    for (const o of [{}, { collector: true }, { faun: true }]) for (const st of BH.stagesOf(G, BH.ctxOf(sess([], o)), 1, 3)) {
      assert.ok(st.steps.length <= 4, st.title); for (const l of st.steps) assert.ok(l.replace(/\*/g, "").split(/\s+/).filter(Boolean).length <= 16, l); }
    const after = G.rounds.after().join(" ");
    assert.match(after, /сыгранные карты в руку/); assert.match(after, /одинаковые суммы отменяются/);
    assert.match(after, /«Никто»/); assert.match(after, /\[под свой кубик\|under\]/); assert.match(after, /перебросьте кубики/);
  });
  t("kingof12 p.4: two won rounds win; a round may have no winner (all sums cancelled) — «Никто» counts for nobody", () => {
    assert.ok(BH.isPick(G) && !BH.isRace(G)); assert.strictEqual(G.scoring.target, 2); assert.strictEqual(G.scoring.pickNobody, "Никто");
    assert.strictEqual(BH.checkEnd(sess(["a"])).over, false);
    assert.strictEqual(BH.checkEnd(sess(["a", null, "b", null])).over, false, "rounds nobody won count for nobody");
    const e = BH.checkEnd(sess(["a", null, "b", "a"])); assert.ok(e.over && !e.tie); assert.deepStrictEqual([...e.winners], ["a"]);
  });
  t("kingof12: rules, groups, questions refer to real sections; every picture is in the repository and in the offline cache", () => {
    const ids = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(ids.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(ids.has(id), "faq group " + id);
    for (const f of G.faq) { assert.ok(ids.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], "faq src " + f.src); }
    const grouped = new Set(G.ruleGroups.flatMap(gr => gr.ids)); for (const id of ids) assert.ok(grouped.has(id), "rule in a group: " + id);
    const html = [G.cover, G.rounds.art, ...steps({}).map(s => s.art), ...G.rules.map(r => r.art || ""), ...Object.values(G.terms).map(x => x.art || ""), ...Object.values(G.inlineIcons).map(s => `src="${s}"`)].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    const list = (sw.match(/const KINGOF12_ART = \[([^\]]*)\]/) || [])[1] || "";
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src);
      assert.ok(src.includes("covers/") ? sw.includes(`"kingof12"`) : list.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
  });
  console.log(`kingof12: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
// Диксит: the Russian rules of Стиль Жизни, 2021 edition, 2 pages
{
  const G = BH.game("dixit"), before = passed;
  const P = ["a", "b", "c", "d", "e", "f"];
  const sess = (n = 5, opts = {}, rounds = []) => ({ gameId: "dixit", players: P.slice(0, n), first: "a", exp: [], opts, rounds });
  const ph = (n, opts) => BH.stagesOf(G, BH.ctxOf(sess(n, opts)), 1, 3).map(p => p.title + ": " + p.steps.join(" ")).join(" | ");
  const steps = (n, opts) => BH.setupSteps(sess(n, opts));
  t("dixit p.1: 3–6 players, 8+, 30–40 min; the storyteller moves to the left; the mime variant is off by default", () => {
    assert.strictEqual(G.players.min, 3); assert.strictEqual(G.players.max, 6); assert.strictEqual(G.age, "8+"); assert.strictEqual(G.time, "30–40 мин");
    assert.ok(G.first && /первым придумал ассоциацию/.test(G.first.hint)); assert.strictEqual(G.rounds.leaderLabel, "Рассказчик"); assert.strictEqual(G.rounds.rotate, "left");
    assert.strictEqual(BH.leaderAt(sess(5), 1), "b"); assert.deepStrictEqual([...G.options.map(o => o.id + ":" + o.default)], ["mime:false"]);
  });
  t("dixit p.1: setup — a rabbit on 0, 84 cards, 6 each (three players: 7), voting tokens 1…number of players (three: 1–5, an inference)", () => {
    assert.deepStrictEqual([...steps(5, {}).map(s => s.id)], ["track", "cards", "vote"]);
    assert.match(steps(5, {})[0].text, /клетку \*0\* \[счётчика очков\|track\]/);
    assert.match(steps(5, {})[1].text, /\*84\* \[карты\|cards\] и раздайте каждому по \*6\*/); assert.match(steps(3, {})[1].text, /по \*7\*/);
    for (const n of [4, 5, 6]) assert.match(steps(n, {})[2].text, new RegExp("от \\*1\\* до \\*" + n + "\\*"));
    assert.match(steps(3, {})[2].text, /от \*1\* до \*5\*: на столе будет \*5\* карт/);
    assert.ok(G.faq.some(f => f.src === "disputed" && /втроём/.test(f.keys)), "three players' tokens and refill are an inference");
  });
  t("dixit p.1: a turn — the phrase, the cards to the storyteller, the numbered row, the secret vote, the points; three players give 2 cards", () => {
    assert.deepStrictEqual([...BH.stagesOf(G, BH.ctxOf(sess(5)), 1, 3).map(s => s.title)], ["Фраза", "Карты", "Голосование", "Очки"]);
    const r = ph(5, {});
    assert.match(r, /говорит вслух \[фразу\|phrase\] о ней, но карту не показывает/); assert.match(r, /Самая левая карта — № \*1\*/);
    assert.match(r, /За свою карту голосовать нельзя\. Рассказчик не голосует/); assert.match(r, /все или не нашёл никто\? Рассказчику \*0\*, остальным по \*2\*/);
    assert.match(r, /нашёл его карту, получают по \*3\*/); assert.match(r, /ещё \*1\* очко за каждый голос за твою карту/);
    assert.match(ph(3, {}), /Выбери \*2\* свои карты/); assert.match(ph(3, {}), /нашёл один из двоих: он и рассказчик получают по \*4\*/); assert.ok(!/\*4\*/.test(r));
    assert.match(ph(5, { mime: true }), /напевает песню или изображает пантомиму, но карту не показывает/);
    for (const n of [3, 4, 5, 6]) for (const o of [{}, { mime: true }]) for (const st of BH.stagesOf(G, BH.ctxOf(sess(n, o)), 1, 3)) {
      assert.ok(st.steps.length <= 4, st.title); for (const l of st.steps) assert.ok(l.replace(/\*/g, "").split(/\s+/).filter(Boolean).length <= 16, l); }
    const after = G.rounds.after(BH.ctxOf(sess(5)), 1).join(" ");
    assert.match(after, /снова было по \*6\*/); assert.match(after, /сосед слева, по часовой стрелке/); assert.match(G.rounds.after(BH.ctxOf(sess(3)), 1).join(" "), /до \*7\* — это вывод/);
  });
  t("dixit p.1: the points of a turn from the votes; the book's example on p. 2 (Лена 5, Юра 3, Тимур 1); three players — a lone finder gets 4", () => {
    const [yura, masha, kolya, lena, timur] = ["a", "b", "c", "d", "e"], five = P.slice(0, 5);
    // p. 2: Лена found Юра's card; two voted for Лена's card, one for Тимур's (he cannot vote for his own)
    assert.deepStrictEqual({ ...BH.voteScores(five, yura, { [lena]: yura, [masha]: lena, [timur]: lena, [kolya]: timur }) }, { a: 3, b: 0, c: 0, d: 5, e: 1 });
    assert.deepStrictEqual({ ...BH.voteScores(five, "a", { b: "a", c: "a", d: "a", e: "a" }) }, { a: 0, b: 2, c: 2, d: 2, e: 2 }, "everybody found it");
    assert.deepStrictEqual({ ...BH.voteScores(five, "a", { b: "c", c: "b", d: "c", e: "c" }) }, { a: 0, b: 3, c: 5, d: 2, e: 2 }, "nobody found it: 2 each and the votes");
    assert.deepStrictEqual({ ...BH.voteScores(five, "a", { b: "a", c: "a", d: "b", e: "b" }) }, { a: 3, b: 5, c: 3, d: 0, e: 0 });
    assert.deepStrictEqual({ ...BH.voteScores(five, "a", { b: "b", c: "a", d: "a", e: "a" }) }, { a: 3, b: 0, c: 3, d: 3, e: 3 }, "a vote for oneself counts for nothing");
    const lone = G.scoring.vote.lone;
    assert.strictEqual(lone(BH.ctxOf(sess(3))), 4); assert.strictEqual(lone(BH.ctxOf(sess(4))), null);
    assert.deepStrictEqual({ ...BH.voteScores(["a", "b", "c"], "a", { b: "a", c: "b" }, 4) }, { a: 4, b: 5, c: 0 }, "three players: the lone finder and the storyteller 4");
    assert.deepStrictEqual({ ...BH.voteScores(["a", "b", "c", "d"], "a", { b: "a", c: "b", d: "b" }, null) }, { a: 3, b: 5, c: 0, d: 0 }, "four players: a lone finder still 3");
    assert.ok(BH.keepsLeader(G), "the written turns keep their storyteller");
    // the votes are kept on load: a written turn opens again with them
    const n = BH._normalize({ players: P.slice(0, 3).map(id => ({ id, name: id })), sessions: [{ id: "s1", gameId: "dixit", players: ["a", "b", "c"], status: "playing",
      rounds: [{ leader: "a", scores: { a: 4, b: 5, c: 0 }, detail: { b: { vote: "a" }, c: { vote: "b" }, a: { vote: "zz" } } }] }] });
    const de = n.sessions[0].rounds[0].detail;
    assert.strictEqual(de.b.vote, "a"); assert.strictEqual(de.c.vote, "b"); assert.ok(!de.a || !de.a.vote, "a vote for no player is dropped");
  });
  t("dixit p.1: the game ends at 30 or more; equal leaders all win", () => {
    assert.strictEqual(G.scoring.target, 30); assert.ok(G.scoring.tieShare);
    const rd = sc => ({ leader: "a", scores: sc });
    assert.strictEqual(BH.checkEnd(sess(3, {}, [rd({ a: 29, b: 10, c: 0 })])).over, false);
    const e = BH.checkEnd(sess(3, {}, [rd({ a: 27, b: 27, c: 0 }), rd({ a: 3, b: 3, c: 2 })]));
    assert.ok(e.over && e.shared); assert.deepStrictEqual([...e.winners].sort(), ["a", "b"]);
  });
  t("dixit: rules, groups, questions refer to real sections; every picture is in the repository and in the offline cache", () => {
    const ids = new Set(G.rules.map(r => r.id));
    for (const gr of G.ruleGroups) for (const id of gr.ids) assert.ok(ids.has(id), "group " + id);
    for (const gr of G.faqGroups) for (const id of gr.refs) assert.ok(ids.has(id), "faq group " + id);
    for (const f of G.faq) { assert.ok(ids.has(f.ref), "faq ref " + f.ref); if (f.src) assert.ok(BH.FAQ_SRC[f.src], "faq src " + f.src); }
    const grouped = new Set(G.ruleGroups.flatMap(gr => gr.ids)); for (const id of ids) assert.ok(grouped.has(id), "rule in a group: " + id);
    const html = [G.cover, ...steps(5, {}).map(s => s.art), ...G.rules.map(r => r.art || ""), ...Object.values(G.terms).map(x => x.art || "")].join("");
    const srcs = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]))], sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
    const list = (sw.match(/const DIXIT_ART = \[([^\]]*)\]/) || [])[1] || "";
    for (const src of srcs) { assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src);
      assert.ok(src.includes("covers/") ? sw.includes(`"dixit"`) : list.includes(`"${src.split("/").pop().replace(".webp", "")}"`), "sw: " + src); }
  });
  console.log(`dixit: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  const before = passed;
  t("every way a race game ends is kept on load (02.12.2026: Коварный волк lost «ошиблись» and became «партия окончена»)", () => {
    for (const g of BH.games.filter(x => x.scoring && x.scoring.type === "race")) {
      const sc = g.scoring, hows = [...(sc.goals || []).map(x => x.how), sc.goalHow, sc.count && sc.count.how, sc.count && sc.count.out && sc.count.out.how].filter(Boolean);
      for (const how of hows) {
        const st = BH._normalize({ players: [{ id: "a", name: "А" }, { id: "b", name: "Б" }], places: [], placesTouched: true,
          sessions: [{ id: "r1", gameId: g.id, players: ["a", "b"], status: "finished", rounds: [], winners: [], race: { how } }] });
        assert.strictEqual(st.sessions[0].race && st.sessions[0].race.how, how, g.id + " " + how);
      }
    }
    const st = BH._normalize({ players: [{ id: "a", name: "А" }], places: [], placesTouched: true,
      sessions: [{ id: "r2", gameId: "slywolf", players: ["a"], status: "finished", rounds: [], winners: [], race: { how: "banana" } }] });
    assert.ok(!st.sessions[0].race, "an unknown way is dropped");
  });
  console.log(`race outcomes: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}
{
  // the statistics charts (js/charts.js): the numbers behind the pictures
  const CH = BH.charts, before = passed, day = (y, m, d) => new Date(y, m - 1, d, 18).getTime();
  const play = (id, when, players, winners) => ({ id, gameId: "flip7", created: when, finishedAt: when + 3600000, players, winners, status: "finished", rounds: [] });
  const ss = [play("s3", day(2026, 3, 5), ["a", "b", "c"], ["c"]), play("s1", day(2026, 1, 10), ["a", "b"], ["a"]), play("s2", day(2026, 1, 20), ["a", "b", "c"], ["a", "b"]),
    play("s4", day(2026, 3, 9), ["a", "b"], ["b"])];
  t("charts: the race counts the wins after every game, in the order of the dates", () => {
    const r = CH.race(ss, ["a", "b", "c"]);
    assert.deepStrictEqual([...r.games.map(s => s.id)], ["s1", "s2", "s3", "s4"]);
    assert.deepStrictEqual([...r.series.a], [0, 1, 2, 2, 2]); assert.deepStrictEqual([...r.series.b], [0, 0, 1, 1, 2]); assert.deepStrictEqual([...r.series.c], [0, 0, 0, 1, 1]);
  });
  t("charts: the games per month — from the first month to now, empty months kept, at most 12", () => {
    const ms = CH.months(ss, day(2026, 4, 2));
    assert.deepStrictEqual([...ms.map(m => `${m.y}-${m.m + 1}:${m.n}`)], ["2026-1:2", "2026-2:0", "2026-3:2", "2026-4:0"]);
    const long = CH.months([play("x", day(2024, 5, 1), ["a"], ["a"])], day(2026, 4, 2));
    assert.strictEqual(long.length, 12); assert.strictEqual(long[0].y * 12 + long[0].m, 2025 * 12 + 4, "the last 12 months up to now");
    assert.deepStrictEqual([...CH.months([], day(2026, 4, 2))], []);
  });
  t("charts: who beats whom — only the games both played, a shared win counts for neither", () => {
    const m = CH.headToHead(ss, ["a", "b", "c"]);
    assert.deepStrictEqual({ ...m.a.b }, { shared: 4, won: 1, lost: 1 }, "s1 a, s4 b; s2 both won, s3 neither");
    assert.deepStrictEqual({ ...m.c.a }, { shared: 2, won: 1, lost: 1 });
    assert.deepStrictEqual({ ...m.b.c }, { shared: 2, won: 1, lost: 1 });
    const n = CH.headToHead([play("z", day(2026, 1, 1), ["a", "d"], ["a"])], ["a", "b", "d"]);
    assert.deepStrictEqual({ ...n.a.b }, { shared: 0, won: 0, lost: 0 }, "never played together");
    assert.deepStrictEqual({ ...n.d.a }, { shared: 1, won: 0, lost: 1 });
  });
  t("charts: the pictures — few games faded, at most six lines, nothing to draw with one player", () => {
    const P = (id, name, played, wins) => ({ p: { id, name, color: "#2F74D0" }, played, wins, rate: played ? wins / played : 0 });
    const html = CH.ratesHTML([P("a", "Аня", 12, 7), P("b", "Боря", 1, 1)]);
    assert.ok(html.indexOf("Аня") < html.indexOf("Боря"), "a sure rate before a faded one, whatever the per cent");
    assert.match(html, /ch-rate faint/); assert.match(html, /меньше 5 партий/); assert.match(html, /7 из 12/);
    assert.strictEqual(CH.ratesHTML([]), "");
    assert.strictEqual(CH.headToHeadHTML(ss, [P("a", "Аня", 4, 2)]), "", "one player — no table");
    assert.ok(!CH.ratesHTML([P("a", "<b>x", 6, 1)]).includes("<b>x"), "names are escaped");
  });
  t("charts: a cooperative game (The Gang) is left out of the race and of who beats whom", () => {
    const gang = { ...play("g1", day(2026, 2, 1), ["a", "b"], ["a", "b"]), gameId: "thegang" };
    assert.deepStrictEqual([...CH.race([...ss, gang], ["a"]).series.a], [0, 1, 2, 2, 2]);
    assert.deepStrictEqual({ ...CH.headToHead([gang], ["a", "b"]).a.b }, { shared: 0, won: 0, lost: 0 });
    assert.strictEqual(CH.months([gang], day(2026, 2, 5)).length, 1, "but it is a game played that month");
  });
  t("stats: the period — all, the last 30 days, a calendar year", () => {
    const now = day(2026, 3, 20);
    assert.ok(CH.inPeriod(ss[0], "all", now) && CH.inPeriod(ss[0], "y2026", now) && !CH.inPeriod(ss[0], "y2025", now));
    assert.ok(CH.inPeriod(ss[3], "30d", now) && !CH.inPeriod(ss[1], "30d", now), "9 March is within 30 days of 20 March, 10 January is not");
  });
  t("stats: the highlights — the most wins, the game played most, the best run, the last game, the evenings", () => {
    const h = CH.highlights(ss);
    assert.deepStrictEqual({ v: h.leader.value, ids: [...h.leader.ids].sort() }, { v: 2, ids: ["a", "b"] }, "a: s1, s2; b: s2, s4");
    assert.strictEqual(h.favorite.value, 4); assert.deepStrictEqual([...h.favorite.ids], ["flip7"]);
    assert.deepStrictEqual({ v: h.streak.value, ids: [...h.streak.ids] }, { v: 2, ids: ["a"] }, "a won s1 and s2 in a row; b lost s1");
    assert.strictEqual(h.last.id, "s4"); assert.strictEqual(h.evenings, 4); assert.strictEqual(h.time, 0, "no start time recorded — no time at the table");
    assert.strictEqual(CH.highlights([{ ...ss[0], startedAt: ss[0].created }]).time, 3600000);
    assert.strictEqual(CH.highlights([]).last, null);
  });
  t("stats: the rating — by wins, or by rate with few games last", () => {
    const P = (id, played, wins) => ({ p: { id, name: id.toUpperCase(), color: "#2F74D0" }, played, wins, rate: wins / played, best: null });
    const rows = [P("a", 10, 6), P("b", 2, 2), P("c", 10, 3)], order = html => [...html.matchAll(/#\/players\/(\w)/g)].map(m => m[1]).join("");
    assert.strictEqual(order(CH.ratesHTML(rows, "wins")), "acb");
    assert.strictEqual(order(CH.ratesHTML(rows, "rate")), "acb", "b has 100% but only 2 games — last");
    assert.match(CH.ratesHTML(rows, "rate"), /aria-pressed="true">% побед/);
    // equal wins share the place, and both get the gold of the first
    const tied = CH.ratesHTML([P("a", 10, 5), P("b", 8, 5), P("c", 9, 1)], "wins"), ranks = [...tied.matchAll(/ch-rank" aria-hidden="true">(\d)/g)].map(m => m[1]).join("");
    assert.strictEqual(ranks, "113"); assert.strictEqual((tied.match(/ch-rate first/g) || []).length, 2);
  });
  t("stats: a cooperative game counts for the games and the time, not for the leader and the run", () => {
    const gang = (id, d, won) => ({ ...play(id, day(2026, 2, d), ["a", "b"], won ? ["a", "b"] : []), gameId: "thegang" });
    const h = CH.highlights([gang("g1", 1, true), gang("g2", 2, true), gang("g3", 3, false)]);
    assert.strictEqual(h.leader.value, 0); assert.strictEqual(h.streak.value, 0); assert.strictEqual(h.favorite.value, 3); assert.strictEqual(h.evenings, 3);
    assert.match(CH.highlightsHTML(h, { icons: { trophy: "", clock: "", cards: "", streak: "", cal: "" } }), /команда проиграла/);
  });
  t("stats: one game chosen — no favourite tile; a past year — its own months", () => {
    const h = CH.highlights(ss), ic = { trophy: "", clock: "", cards: "", streak: "", cal: "" };
    assert.match(CH.highlightsHTML(h, { icons: ic }), /Любимая игра/);
    assert.doesNotMatch(CH.highlightsHTML(h, { icons: ic, oneGame: true }), /Любим/);
    assert.match(CH.highlightsHTML(h, { icons: ic, oneGame: true, avg: "40 мин", timed: 3 }), /Средняя партия.*по 3 партиям/s);
    const ms = CH.months(ss, new Date(2026, 11, 31, 12).getTime());
    assert.strictEqual(ms.length, 12); assert.strictEqual(ms[0].m, 0); assert.strictEqual(ms[11].m, 11);
  });
  console.log(`charts: ${passed - before} passed${process.exitCode ? ", some FAILED" : ""}`);
}

t("bundled inline icons retain readable words and legacy Faraway icons", () => {
  const app = fs.readFileSync(path.join(__dirname, "../app/js/app.js"), "utf8");
  const fragment = app.slice(app.indexOf("  const fmtStep ="), app.indexOf("  const stepsHTML ="));
  assert.ok(fragment.length > 0);
  const render = vm.runInNewContext(fragment + "\nfmtStep;", { BH, esc: BH.esc });
  const local = render("*1* {rice|мешок риса} и [на покое|retire]", "iki");
  assert.match(local, /games\/iki-art\/ic-rice\.webp/);
  assert.match(local, /мешок<\/span> риса/);
  assert.match(local, /data-term="retire"/);
  assert.doesNotMatch(local, /undefined|data-asset=/);
  assert.match(render("{clue|подсказку}", "faraway"), /data-asset="faraway\/ic-clue@icon"/);
  assert.strictEqual(render("{rice|мешок риса}", null), "мешок риса");
  assert.strictEqual(BH.plainText("*1* {rice|мешок риса}"), "1 мешок риса");
});
t("all bundled IKI inline icons are available offline", () => {
  const icons = BH.game("iki").inlineIcons, sw = fs.readFileSync(path.join(__dirname,"../app/sw.js"),"utf8");
  assert.strictEqual(Object.keys(icons).length, 11);
  for (const [name, src] of Object.entries(icons)) {
    assert.ok(fs.existsSync(path.join(__dirname, "../app", src)), src);
    assert.ok(sw.includes('"ic-' + name + '"'), name);
  }
});
t("a random pick fits the exact numbers of players", () => {
  const three = BH.games.filter(x => BH.fitsPlayers(x, 3)).map(x => x.id);
  for (const id of ["quoridor", "crokinole", "zoollywood", "fastrack"]) assert.ok(!three.includes(id), id);
  assert.ok(three.includes("azul"));
  for (const n of [2, 4]) assert.ok(BH.fitsPlayers(BH.game("quoridor"), n), n);
});
t("the options of the last game of this kind, not of one recorded afterwards", () => {
  const s = (created, opts, o) => Object.assign({ gameId: "flip7v", status: "finished", created, opts }, o);
  const list = [s(1, { brutal: false }), s(3, { brutal: true }), s(4, {}), s(5, { brutal: false }, { status: "playing" }), s(6, { brutal: false }, { gameId: "flip7" })];
  assert.strictEqual(JSON.stringify(BH.lastOpts(list, "flip7v")), '{"brutal":true}');
  BH.lastOpts(list, "flip7v").brutal = false; assert.strictEqual(list[1].opts.brutal, true);
  assert.strictEqual(JSON.stringify(BH.lastOpts([], "flip7v")), "{}");
});
t("a game taken up again keeps the time played", () => {
  const min = 60000, now = 100 * 3600000, s = { startedAt: 1000 * min, finishedAt: 1030 * min };
  assert.strictEqual(now - BH.resumeStart(s, now), 30 * min);
  assert.strictEqual(BH.resumeStart({ startedAt: 5, finishedAt: 5 }, now), now);
  assert.strictEqual(BH.resumeStart({ startedAt: 0, finishedAt: 0 }, now), 0);
  assert.strictEqual(BH.resumeStart({ startedAt: 0, finishedAt: 500 }, now), 0);
});
t("values compared loosely: written and read back are the same, a changed one is not", () => {
  const L = BH.looseText;
  assert.strictEqual(L({ b: 1, a: { x: false, y: [] } }), L({ a: {}, b: "1", c: null }));
  assert.notStrictEqual(L({ a: 0 }), L({ a: "" })); assert.notStrictEqual(L(["", "1"]), L(["1", ""])); assert.notStrictEqual(L(["1,2"]), L(["1", "2"]));
});
t("a sheet closed without saving is given back once, over the same game only", () => {
  const D = BH.sheetDrafts, sheet = { kind: "end", entries: { a: { track: "61" } } };
  D.keep("s1:end:new", "base", sheet);
  assert.strictEqual(D.take("s1:end:new", "base").entries.a.track, "61");
  assert.strictEqual(D.take("s1:end:new", "base"), null);
  D.keep("s1:end:new", "base", sheet); assert.strictEqual(D.take("s1:end:new", "other"), null); assert.strictEqual(D.take("s1:end:new", "base"), null);
  D.keep("s1:end:new", "base", sheet); assert.ok(D.take("s1:end:new", "base", 3600000));
  D.keep("s1:end:new", "base", sheet); assert.strictEqual(D.take("s1:end:new", "base", -1), null);
  for (let i = 0; i < 12; i++) D.keep("k" + i, "b", { i });
  assert.ok([...Array(12).keys()].filter(i => D.take("k" + i, "b")).length <= 8);
  assert.ok(!JSON.stringify(BH.state).includes("k11"));
});
t("a player changed for another one takes over everything written; two may change places", () => {
  const s = () => ({ id: "s", gameId: "dixit", placeId: "a", exp: ["a"], opts: { a: true }, players: ["a", "b", "c"], first: "a", winners: ["a"], final: { a: 5, b: 3 }, finalDetail: { a: { cards: [1], x: 2 } },
    rounds: [{ at: 1, leader: "a", scores: { a: 3, b: 1, c: 0 }, flags: { a: { bust: true } }, detail: { b: { vote: "a" } } }], race: { how: "goal", counts: { a: 2 }, out: "a" } });
  const x = JSON.parse(JSON.stringify(BH.swapPlayers(s(), { a: "z" })));
  assert.deepStrictEqual(x.players, ["z", "b", "c"]); assert.strictEqual(x.first, "z"); assert.deepStrictEqual(x.winners, ["z"]);
  assert.deepStrictEqual(x.final, { z: 5, b: 3 }); assert.deepStrictEqual(x.finalDetail, { z: { cards: [1], x: 2 } });
  assert.deepStrictEqual(x.rounds[0], { at: 1, leader: "z", scores: { z: 3, b: 1, c: 0 }, flags: { z: { bust: true } }, detail: { b: { vote: "z" } } });
  assert.deepStrictEqual(x.race, { how: "goal", counts: { z: 2 }, out: "z" });
  assert.strictEqual(x.placeId, "a"); assert.deepStrictEqual(x.exp, ["a"]); assert.deepStrictEqual(x.opts, { a: true });
  const y = JSON.parse(JSON.stringify(BH.swapPlayers(s(), { a: "b", b: "a" })));
  assert.deepStrictEqual(y.players, ["b", "a", "c"]); assert.deepStrictEqual(y.final, { b: 5, a: 3 }); assert.deepStrictEqual(y.rounds[0].scores, { b: 3, a: 1, c: 0 });
});
t("the variant of a game: the expansions and the mode; one recorded without its mode says so", () => {
  const v = (gameId, opts, exp = []) => BH.variantOf({ gameId, players: ["a", "b", "c"], exp, opts });
  assert.strictEqual(v("flip7v", { brutal: false }).name, "Обычная игра");
  assert.match(v("flip7v", { brutal: true }).name, /жесток/i);
  assert.strictEqual(v("flip7v", {}).name, "Режим не записан");
  assert.notStrictEqual(v("flip7v", {}).key, v("flip7v", { brutal: false }).key);
  assert.strictEqual(v(BH.games.find(g => !(g.options || []).length && !(g.expansions || []).length).id, {}).name, "Обычная игра", "a game without modes has nothing to lose");
});
t("the fair share of wins: by the sides at the table", () => {
  const s = (gameId, n, winners = ["p0"]) => ({ gameId, players: Array.from({ length: n }, (_, i) => "p" + i), exp: [], opts: {}, winners });
  assert.strictEqual(BH.fairShare(s("azul", 4)), 0.25); assert.strictEqual(BH.fairShare(s("crokinole", 4)), 0.5, "two pairs"); assert.strictEqual(BH.fairShare(s("crokinole", 2)), 0.5);
  assert.strictEqual(BH.fairShare(s("azul", 4, ["p0", "p1"])), 0.5, "a shared win"); assert.strictEqual(BH.fairShare(s("sagrada", 1, [])), 0, "alone and lost"); assert.strictEqual(BH.fairShare(s("sagrada", 1)), 1);
});
t("another number of players: the modes that still apply stay, new ones take their default", () => {
  const fit = (gameId, n, opts) => ({ ...BH.refitOpts({ gameId, exp: [], players: Array.from({ length: n }, (_, i) => "p" + i), opts }).opts });
  assert.strictEqual(fit("fourtails", 2, {}).duel, true); assert.ok(!("duel" in fit("fourtails", 3, { duel: true })));
  assert.ok(!("challenge" in fit("flip7", 3, { challenge: true }))); assert.strictEqual(fit("flip7", 2, { challenge: true }).challenge, true);
});
t("the challenge of Flip 7 is judged by its rounds only: a game recorded without them says nothing", () => {
  for (const id of ["flip7", "flip7v"]) assert.strictEqual(BH.game(id).finishNote({ gameId: id, players: ["a", "b"], exp: [], opts: { challenge: true }, rounds: [], winners: ["a"] }), "", id);
});
t("an evening goes on after midnight, not into another year", () => {
  const d = (...a) => new Date(...a).getTime();
  assert.strictEqual(BH.eveningOf(d(2026, 4, 10, 1, 30)), d(2026, 4, 9)); assert.strictEqual(BH.eveningOf(d(2026, 4, 10, 5, 0)), d(2026, 4, 10));
  assert.strictEqual(BH.eveningOf(d(2026, 4, 1, 0, 10)), d(2026, 3, 30)); assert.strictEqual(BH.eveningOf(d(2027, 0, 1, 1, 0)), d(2027, 0, 1));
  const s = (id, at) => ({ id, gameId: "azul", status: "finished", players: ["a"], winners: ["a"], created: at, rounds: [] });
  assert.strictEqual(BH.yearReview([s("1", d(2026, 4, 9, 22)), s("2", d(2026, 4, 10, 0, 40))], 2026).evenings, 1);
});
t("every game tells its longest time and fits the filter of the catalogue", () => {
  for (const g of BH.games) if (g.time) assert.ok(BH.maxMinutes(g) >= 5 && BH.maxMinutes(g) <= 240, g.id + " " + g.time);
  assert.strictEqual(BH.maxMinutes({ time: "30–45 мин" }), 45); assert.strictEqual(BH.maxMinutes({}), 0);
});
t("setup checklist mode: familiar games open as a list; brief and qty fit every pilot game", () => {
  const fin = (gameId, status = "finished") => ({ gameId, status });
  assert.strictEqual(BH.setupAutoView([], "azul"), "steps");
  assert.strictEqual(BH.setupAutoView([fin("azul")], "azul"), "steps");
  assert.strictEqual(BH.setupAutoView([fin("azul"), fin("azul", "playing")], "azul"), "steps");
  assert.strictEqual(BH.setupAutoView([fin("azul"), fin("azul")], "azul"), "list");
  assert.strictEqual(BH.setupAutoView([fin("iki"), fin("iki")], "azul"), "steps");
  assert.strictEqual(BH.setupBriefOf({ text: "Первая строка.\nВторая строка." }), "Первая строка.\nВторая строка.");
  assert.strictEqual(BH.setupBriefOf({ brief: "Коротко", text: "Длинно" }), "Коротко");
  const checks = [
    { gameId: "azul", players: ["a", "b", "c"], exp: [], opts: {}, first: "a", setupDone: {} },
    { gameId: "azul", players: ["a", "b", "c", "d"], exp: [], opts: { grey: true }, first: "a", setupDone: {} },
    { gameId: "sagrada", players: ["a"], exp: [], opts: {}, setupDone: {} },
    { gameId: "sagrada", players: ["a", "b", "c"], exp: [], opts: {}, setupDone: {} },
    { gameId: "iki", players: ["a", "b"], exp: ["akebono"], opts: { elder: true }, setupDone: {} },
    { gameId: "iki", players: ["a", "b", "c"], exp: ["akebono"], opts: {}, first: "a", setupDone: {} },
    { gameId: "iki", players: ["a", "b", "c", "d"], exp: ["akebono"], opts: {}, first: "a", setupDone: {} },
    { gameId: "iki", players: ["a", "b", "c", "d"], exp: [], opts: {}, first: "a", setupDone: {} },
    { gameId: "ttreurope", players: ["a", "b", "c"], exp: [], opts: {}, setupDone: {} },
    { gameId: "ttreurope", players: ["a", "b", "c", "d", "e"], exp: [], opts: {}, setupDone: {} },
    { gameId: "tiwanaku", players: ["a"], exp: [], opts: { hard: true }, setupDone: {} },
    { gameId: "tiwanaku", players: ["a", "b", "c"], exp: [], opts: { short: true }, setupDone: {} },
    { gameId: "tiwanaku", players: ["a", "b", "c", "d"], exp: [], opts: {}, setupDone: {} },
    { gameId: "marrakech", players: ["a", "b"], exp: [], opts: {}, setupDone: {} },
    { gameId: "marrakech", players: ["a", "b", "c", "d"], exp: [], opts: {}, setupDone: {} },
    { gameId: "cerberus", players: ["a", "b", "c"], exp: [], opts: {}, setupDone: {} },
    { gameId: "cerberus", players: ["a", "b", "c", "d"], exp: [], opts: {}, setupDone: {} },
    { gameId: "cerberus", players: ["a", "b", "c", "d", "e", "f", "g"], exp: [], opts: {}, setupDone: {} },
    { gameId: "dixit", players: ["a", "b", "c"], exp: [], opts: {}, setupDone: {} },
    { gameId: "dixit", players: ["a", "b", "c", "d", "e"], exp: [], opts: { mime: true }, setupDone: {} },
    { gameId: "kingof12", players: ["a", "b"], exp: [], opts: { first: true }, setupDone: {} },
    { gameId: "kingof12", players: ["a", "b", "c"], exp: [], opts: { collector: true }, setupDone: {} },
    { gameId: "kingof12", players: ["a", "b", "c", "d"], exp: [], opts: { faun: true }, setupDone: {} },
    { gameId: "kingof12", players: ["a", "b", "c", "d"], exp: [], opts: {}, setupDone: {} },
    { gameId: "quoridor", players: ["a", "b"], exp: [], opts: {}, setupDone: {} },
    { gameId: "quoridor", players: ["a", "b", "c", "d"], exp: [], opts: {}, setupDone: {} },
    { gameId: "coffeerush", players: ["a", "b"], exp: [], opts: {}, first: "a", setupDone: {} },
    { gameId: "coffeerush", players: ["a", "b", "c"], exp: [], opts: {}, first: "a", setupDone: {} },
    { gameId: "coffeerush", players: ["a", "b", "c", "d"], exp: [], opts: { easy: true }, first: "a", setupDone: {} },
    { gameId: "fourtails", players: ["a", "b"], exp: [], opts: { duel: true }, setupDone: {} },
    { gameId: "fourtails", players: ["a", "b"], exp: [], opts: {}, setupDone: {} },
    { gameId: "fourtails", players: ["a", "b"], exp: [], opts: { one: true }, setupDone: {} },
    { gameId: "fourtails", players: ["a", "b", "c", "d"], exp: [], opts: {}, setupDone: {} },
    { gameId: "fourtails", players: ["a", "b", "c", "d", "e"], exp: [], opts: {}, setupDone: {} },
    { gameId: "readysetbet", players: ["a", "b"], exp: [], opts: {}, setupDone: {} },
    { gameId: "readysetbet", players: ["a", "b", "c", "d", "e"], exp: [], opts: { rotate: true }, first: "a", setupDone: {} },
    { gameId: "readysetbet", players: ["a", "b", "c", "d", "e", "f", "g", "h"], exp: [], opts: { app: true }, setupDone: {} },
    { gameId: "readysetbet", players: ["a", "b", "c", "d", "e", "f", "g", "h", "i"], exp: [], opts: {}, first: "a", setupDone: {} },
    { gameId: "thunderroad", players: ["a", "b"], exp: [], opts: {}, setupDone: {} },
    { gameId: "thunderroad", players: ["a", "b", "c", "d"], exp: [], opts: {}, setupDone: {} },
    { gameId: "zoollywood", players: ["a", "b"], exp: [], opts: {}, first: "a", setupDone: {} },
    { gameId: "zoollywood", players: ["a", "b"], exp: [], opts: { free: true }, first: "a", setupDone: {} },
    { gameId: "zoollywood", players: ["a", "b", "c", "d"], exp: [], opts: {}, first: "a", setupDone: {} },
    { gameId: "carcassonne", players: ["a", "b", "c"], exp: [], opts: {}, setupDone: {} },
    { gameId: "carcassonne", players: ["a", "b", "c"], exp: ["river", "abbot", "inns", "traders", "flyers", "messengers", "ferries", "gold", "magic", "robbers", "circles"], opts: {}, setupDone: {} },
    { gameId: "industryduel", players: ["a", "b"], exp: [], opts: {}, setupDone: {} },
    { gameId: "industryduel", players: ["a", "b"], exp: [], opts: { baltic: true, noind: true }, setupDone: {} },
    { gameId: "industryduel", players: ["a", "b"], exp: [], opts: { transc: true, randompairs: true }, setupDone: {} },
    { gameId: "industryduel", players: ["a", "b"], exp: [], opts: { newengland: true }, setupDone: {} },
    { gameId: "splendorduel", players: ["a", "b"], exp: [], opts: {}, setupDone: {} },
    { gameId: "catinbox", players: ["a", "b"], exp: [], opts: {}, setupDone: {} },
    { gameId: "catinbox", players: ["a", "b", "c"], exp: [], opts: {}, setupDone: {} },
    { gameId: "catinbox", players: ["a", "b", "c", "d"], exp: [], opts: {}, setupDone: {} },
    { gameId: "catinbox", players: ["a", "b", "c", "d", "e"], exp: [], opts: {}, setupDone: {} },
    { gameId: "toyshop", players: ["a", "b", "c"], exp: [], opts: {}, setupDone: {} },
  ];
  for (const s of checks) {
    const g = BH.game(s.gameId), steps = BH.setupSteps(s);
    for (const st of steps) {
      assert.ok(st.brief && BH.plainText(st.brief).length <= 105, `${s.gameId}/${st.id}: brief too long (${st.brief})`);
      assert.ok(st.qty && st.qty.length <= 16, `${s.gameId}/${st.id}: qty too long (${st.qty})`);
      for (const tid of BH.termsIn(st.brief)) assert.ok(BH.termOf(s.gameId, tid), `${s.gameId}/${st.id}: unknown term ${tid} in brief`);
      for (const m of String(st.brief).matchAll(/\{([a-z0-9-]+)\|[^}]+\}/g)) assert.ok(g.inlineIcons && g.inlineIcons[m[1]], `${s.gameId}/${st.id}: unknown icon ${m[1]} in brief`);
    }
  }
  assert.strictEqual(BH.setupSteps(checks[0]).find(x => x.id === "factories").qty, "7 шт");
  assert.strictEqual(BH.setupSteps(checks[3]).find(x => x.id === "dice").qty, "90 шт");
  assert.strictEqual(BH.setupSteps(checks[5]).find(x => x.id === "start-open").qty, "4 пары");
  assert.strictEqual(BH.setupSteps(checks[6]).find(x => x.id === "start-open").qty, "5 пар");
});
t("round cheat card, round events, and endScore phone controls", () => {
  const fin = (gameId, status = "finished") => ({ gameId, status });
  assert.strictEqual(BH.roundAutoView([], "sagrada"), "stages");
  assert.strictEqual(BH.roundAutoView([fin("sagrada")], "sagrada"), "stages");
  assert.strictEqual(BH.roundAutoView([fin("sagrada"), fin("sagrada")], "sagrada"), "card");
  assert.strictEqual(BH.stageBriefOf({ steps: ["Первая.", "Вторая."] }), "Первая.\nВторая.");
  assert.strictEqual(BH.stageBriefOf({ brief: "Коротко", steps: ["Длинно"] }), "Коротко");

  // endControlOf auto-selects buttons (0..5), stepper (0..20), number (>20 or negative), check, picks
  assert.strictEqual(BH.endControlOf({ max: 5 }, 400), "buttons");
  assert.strictEqual(BH.endControlOf({ max: 4 }, 400), "buttons");
  assert.strictEqual(BH.endControlOf({ max: 3 }, 400), "buttons");
  assert.strictEqual(BH.endControlOf({ max: 10 }, 400), "stepper");
  assert.strictEqual(BH.endControlOf({ max: 20 }, 400), "stepper");
  assert.strictEqual(BH.endControlOf({ max: 120 }, 400), "number");
  assert.strictEqual(BH.endControlOf({ min: -5, max: 5 }, 400), "number");
  assert.strictEqual(BH.endControlOf({ check: true }), "check");
  assert.strictEqual(BH.endControlOf({ picks: [5, 10] }), "picks");
  assert.strictEqual(BH.endControlOf({ max: 10, input: "number" }, 400), "number");

  // Azul: 3 bonus rows use 0..5 buttons, track uses number; stage 1 has OR cards
  const az = BH.game("azul");
  assert.strictEqual(BH.endControlOf(az.endScore.extra.find(x => x.id === "track"), az.endScore.max), "number");
  for (const id of ["rows", "cols", "colors"]) assert.strictEqual(BH.endControlOf(az.endScore.extra.find(x => x.id === id), az.endScore.max), "buttons");
  const azSt = BH.stagesOf(az, { players: 3, opt: () => false, has: () => false, exp: new Set() }, 0, 0);
  assert.strictEqual(azSt[0].or.length, 2);
  assert.strictEqual(azSt[3].qty, "по 4");

  // Sagrada (2018): round 10 event, reserve qty per player count, objectives/favor/empty controls
  const sg = BH.game("sagrada");
  const sgCtx = n => ({ players: n, opt: () => false, has: () => false, exp: new Set() });
  assert.strictEqual(BH.roundEventOf(sg, sgCtx(3), 3, 10), null);
  assert.ok(BH.roundEventOf(sg, sgCtx(3), 10, 10).text.includes("Последний"));
  assert.strictEqual(BH.stagesOf(sg, sgCtx(1), 1, 10)[0].qty, "4 шт");
  assert.strictEqual(BH.stagesOf(sg, sgCtx(3), 1, 10)[0].qty, "7 шт");
  assert.strictEqual(BH.stagesOf(sg, sgCtx(4), 1, 10)[0].qty, "9 шт");
  assert.strictEqual(BH.endControlOf(sg.endScore.extra.find(x => x.id === "colColor"), sg.endScore.max), "buttons");
  assert.strictEqual(BH.endControlOf(sg.endScore.extra.find(x => x.id === "favor"), sg.endScore.max), "stepper");
  assert.strictEqual(BH.endControlOf(sg.endScore.extra.find(x => x.id === "empty"), sg.endScore.max), "stepper");
  assert.strictEqual(BH.endControlOf(sg.endScore.extra.find(x => x.id === "private"), sg.endScore.max), "number");

  // Iki: fire & payday events across months 1..13, duel vs 3-4 players fire strength, OR choice on hire
  const iki = BH.game("iki");
  const ikiCtx = (n, akeOn) => ({ players: n, opt: () => false, has: id => akeOn && id === "akebono", exp: new Set(akeOn ? ["akebono"] : []) });
  assert.strictEqual(BH.roundEventOf(iki, ikiCtx(3, true), 2, 13), null);
  assert.ok(BH.roundEventOf(iki, ikiCtx(3, true), 1, 13).text.includes("Первый месяц"));
  assert.ok(BH.roundEventOf(iki, ikiCtx(2, true), 1, 13).text.includes("Солнцем"));
  assert.ok(BH.roundEventOf(iki, ikiCtx(3, true), 3, 13).text.includes("день платы"));
  const fire5 = BH.roundEventOf(iki, ikiCtx(3, true), 5, 13);
  assert.strictEqual(fire5.tone, "bad"); assert.strictEqual(fire5.icon, "flame");
  assert.ok(fire5.text.includes("пожар силы 5") && fire5.text.includes("шкалы торговли"));
  assert.ok(BH.roundEventOf(iki, ikiCtx(2, false), 5, 13).text.includes("пожар силы 4"));
  assert.ok(!BH.roundEventOf(iki, ikiCtx(2, false), 5, 13).text.includes("торговли"));
  assert.ok(BH.roundEventOf(iki, ikiCtx(3, true), 13, 13).text.includes("Нового года"));
  const ikiM5 = BH.stagesOf(iki, ikiCtx(3, true), 5, 13);
  assert.strictEqual(ikiM5[1].or.length, 2);
  assert.strictEqual(ikiM5[3].qty, "сила 5");
  assert.strictEqual(ikiM5[3].tone, "bad");
  assert.strictEqual(BH.endControlOf(iki.endScore.extra.find(x => x.id === "types"), iki.endScore.max), "buttons");
  assert.strictEqual(BH.endControlOf(iki.endScore.extra.find(x => x.id === "fish"), iki.endScore.max), "buttons");
  assert.strictEqual(BH.endControlOf(iki.endScore.tie, iki.endScore.max), "stepper");
  // validate inline icons in every brief/or/event of pilot games
  for (const [gid, c, rounds] of [
    ["iki", ikiCtx(3, true), [1, 3, 5, 12, 13]], ["iki", ikiCtx(2, false), [1, 5, 8]],
    ["sagrada", sgCtx(3), [1, 10]], ["sagrada", sgCtx(1), [1, 10]],
    ["azul", { players: 3, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["ttreurope", { players: 3, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["ttreurope", { players: 5, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["tiwanaku", { players: 1, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["tiwanaku", { players: 1, opt: id => id === "hard", has: () => false, exp: new Set() }, [0]],
    ["tiwanaku", { players: 3, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["marrakech", { players: 2, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["marrakech", { players: 4, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["cerberus", { players: 3, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["cerberus", { players: 7, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["dixit", { players: 3, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["dixit", { players: 5, opt: id => id === "mime", has: () => false, exp: new Set() }, [0]],
    ["kingof12", { players: 2, opt: id => id === "first", has: () => false, exp: new Set() }, [0]],
    ["kingof12", { players: 3, opt: id => id === "collector", has: () => false, exp: new Set() }, [0]],
    ["kingof12", { players: 4, opt: id => id === "faun", has: () => false, exp: new Set() }, [0]],
    ["kingof12", { players: 4, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["quoridor", { players: 2, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["quoridor", { players: 4, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["coffeerush", { players: 2, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["coffeerush", { players: 4, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["fourtails", { players: 2, opt: id => id === "duel", has: () => false, exp: new Set() }, [0]],
    ["fourtails", { players: 4, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["readysetbet", { players: 4, opt: () => false, has: () => false, exp: new Set() }, [1, 2, 4]],
    ["readysetbet", { players: 5, opt: id => id === "rotate", has: () => false, exp: new Set() }, [1, 2, 3, 4]],
    ["readysetbet", { players: 2, opt: id => id === "app", has: () => false, exp: new Set() }, [1, 4]],
    ["thunderroad", { players: 2, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["thunderroad", { players: 4, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["zoollywood", { players: 2, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["zoollywood", { players: 2, opt: id => id === "free", has: () => false, exp: new Set() }, [0]],
    ["zoollywood", { players: 4, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["zoollywood", { players: 2, opt: () => false, has: id => id === "exp", exp: new Set(["exp"]) }, [0]],
    ["carcassonne", { players: 3, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["carcassonne", { players: 3, opt: () => false, has: () => true, exp: new Set(["river", "abbot", "inns", "traders", "flyers", "messengers", "ferries", "gold", "magic", "robbers", "circles"]) }, [0]],
    ["industryduel", { players: 2, opt: () => false, has: () => false, exp: new Set() }, [1, 4]],
    ["industryduel", { players: 2, opt: id => id === "baltic" || id === "noind", has: () => false, exp: new Set() }, [1, 4]],
    ["industryduel", { players: 2, opt: id => id === "newengland", has: () => false, exp: new Set() }, [1, 4]],
    ["splendorduel", { players: 2, opt: () => false, has: () => false, exp: new Set() }, [0]],
    ["catinbox", { players: 2, opt: () => false, has: () => false, exp: new Set() }, [1, 2]],
    ["catinbox", { players: 3, opt: () => false, has: () => false, exp: new Set() }, [1, 3]],
    ["catinbox", { players: 5, opt: () => false, has: () => false, exp: new Set() }, [1, 5]],
    ["toyshop", { players: 3, opt: () => false, has: () => false, exp: new Set() }, [1, 15]],
  ]) {
    const gg = BH.game(gid);
    for (const r of rounds) {
      const stList = BH.stagesOf(gg, c, r, rounds[rounds.length - 1]);
      for (const p of stList) {
        const strs = [p.brief, ...(p.or || []).flatMap(o => [o.title, o.text])].filter(Boolean);
        if (stList.length > 1) assert.ok(p.brief && BH.plainText(p.brief).length <= 125, `${gid} r${r}/${p.title}: brief missing or too long (${p.brief})`);
        for (const str of strs) {
          for (const m of String(str).matchAll(/\{([a-z0-9-]+)\|[^}]+\}/g)) assert.ok(gg.inlineIcons && gg.inlineIcons[m[1]], `${gid} r${r}: unknown icon ${m[1]}`);
          for (const tid of BH.termsIn(str)) assert.ok(BH.termOf(gid, tid), `${gid} r${r}: unknown term ${tid}`);
        }
      }
    }
  }
  assert.strictEqual(BH.stagesOf(BH.game("tiwanaku"), { players: 3, opt: () => false, has: () => false, exp: new Set() }, 0, 0)[0].or.length, 2);
  assert.strictEqual(BH.stagesOf(BH.game("tiwanaku"), { players: 1, opt: () => false, has: () => false, exp: new Set() }, 0, 0)[0].or.length, 2);
  assert.strictEqual(BH.stagesOf(BH.game("quoridor"), { players: 2, opt: () => false, has: () => false, exp: new Set() }, 0, 0)[0].or.length, 2);
  assert.strictEqual(BH.endControlOf(BH.game("ttreurope").endScore.extra.find(x => x.id === "stations"), 400), "buttons");
});
t("coffeerush: upgrades reference tab has 6 tiles, valid terms, and cached art", () => {
  const G = BH.game("coffeerush");
  const sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
  assert.strictEqual(G.cardsTab, "Улучшения");
  assert.strictEqual(G.cards.length, 6);
  assert.deepStrictEqual([...G.cards.map(c => c.id)], ["pawns", "diag", "corners", "toppings", "hurry", "seasonal"]);
  for (const card of G.cards) {
    const src = card.art.match(/src="([^"]+)"/);
    assert.ok(src && fs.existsSync(path.join(__dirname, "../app", src[1])), "missing coffeerush tile: " + card.id);
    const base = path.basename(src[1], ".webp");
    assert.ok(sw.includes('"' + base + '"'), "tile not in sw.js: " + base);
    for (const tid of BH.termsIn(card.does)) assert.ok(BH.termOf("coffeerush", tid), "unknown term " + tid + " in " + card.id);
  }
});
t("fourtails: cards reference tab has 9 cards (8 in duel without coconut), valid terms/icons, and cached art", () => {
  const G = BH.game("fourtails");
  const sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
  assert.strictEqual(G.cardsTab, "Карты");
  const baseCards = BH.raceCards(G, { gameId: "fourtails", players: ["a", "b", "c", "d"], exp: [], opts: {} });
  const duelCards = BH.raceCards(G, { gameId: "fourtails", players: ["a", "b"], exp: [], opts: { duel: true } });
  assert.strictEqual(baseCards.length, 9);
  assert.strictEqual(duelCards.length, 8);
  assert.ok(baseCards.some(c => c.id === "coconut") && !duelCards.some(c => c.id === "coconut"), "coconut only with base box");
  for (const card of G.cards) {
    const src = card.art.match(/src="([^"]+)"/);
    assert.ok(src && fs.existsSync(path.join(__dirname, "../app", src[1])), "missing fourtails tile: " + card.id);
    const base = path.basename(src[1], ".webp");
    assert.ok(sw.includes('"' + base + '"'), "tile not in sw.js: " + base);
    for (const tid of BH.termsIn(card.does)) assert.ok(BH.termOf("fourtails", tid), "unknown term " + tid + " in " + card.id);
    for (const m of String(card.does).matchAll(/\{([a-z0-9-]+)\|[^}]+\}/g)) assert.ok(G.inlineIcons && G.inlineIcons[m[1]], "unknown icon " + m[1]);
  }
});
t("readysetbet, thunderroad, zoollywood: reference tabs, events, and cached tiles", () => {
  const sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
  // Ready Set Bet: 6 tiles (4 when noprop + noexotic) + round events
  const rsb = BH.game("readysetbet");
  assert.strictEqual(rsb.cardsTab, "Ставки");
  assert.strictEqual(BH.raceCards(rsb, { gameId: "readysetbet", players: ["a", "b", "c"], exp: [], opts: {} }).length, 6);
  assert.strictEqual(BH.raceCards(rsb, { gameId: "readysetbet", players: ["a", "b", "c"], exp: [], opts: { noprop: true, noexotic: true } }).length, 4);
  const rsbRot = { players: 4, opt: id => id === "rotate", has: () => false, exp: new Set() };
  assert.ok(BH.roundEventOf(rsb, rsbRot, 1, 4).text.includes("жетонов дилерских ставок"));
  assert.strictEqual(BH.roundEventOf(rsb, { players: 4, opt: () => false, has: () => false, exp: new Set() }, 1, 4), null);
  assert.ok(BH.roundEventOf(rsb, rsbRot, 2, 4).text.includes("*3 $*"));
  assert.ok(BH.roundEventOf(rsb, rsbRot, 4, 4).text.includes("*9 $*"));
  assert.ok(BH.roundEventOf(rsb, { players: 4, opt: () => false, has: () => false, exp: new Set() }, 4, 4).text.includes("Последний забег"));
  // Thunder Road: 9 tiles
  const tr = BH.game("thunderroad");
  assert.strictEqual(tr.cardsTab, "Жетоны");
  assert.strictEqual(tr.cards.length, 9);
  // Zoollywood: 6 base tiles + 8 expansion tiles (14 total)
  const zoo = BH.game("zoollywood");
  assert.strictEqual(zoo.cardsTab, "Сцена");
  assert.strictEqual(zoo.cards.length, 14);
  assert.strictEqual(BH.raceCards(zoo, { gameId: "zoollywood", players: ["a", "b"], exp: [], opts: {} }).length, 6);
  assert.strictEqual(BH.raceCards(zoo, { gameId: "zoollywood", players: ["a", "b"], exp: ["exp"], opts: {} }).length, 14);
  for (const g of [rsb, tr, zoo]) {
    for (const card of g.cards) {
      const src = card.art.match(/src="([^"]+)"/);
      assert.ok(src && fs.existsSync(path.join(__dirname, "../app", src[1])), `missing ${g.id} tile: ${card.id}`);
      const base = path.basename(src[1], ".webp");
      assert.ok(sw.includes('"' + base + '"'), `tile not in sw.js: ${g.id}/${base}`);
      for (const tid of BH.termsIn(card.does)) assert.ok(BH.termOf(g.id, tid), `unknown term ${tid} in ${g.id}/${card.id}`);
    }
  }
});
t("list & card views preserve expansion and mode rules (0.118.0)", () => {
  // Carcassonne «Список» and «Памятка» keep all expansion components & actions
  const carcS = { id: "c1", gameId: "carcassonne", players: ["a", "b", "c"], exp: ["river", "abbot", "inns", "traders", "messengers", "robbers"], opts: {}, rounds: [], first: "a", setupDone: {} };
  const cSteps = BH.setupSteps(carcS);
  const meeplesBrief = BH.setupBriefOf(cSteps.find(x => x.id === "meeples"));
  for (const w of ["аббата", "крупного", "зодчего", "свинью", "грабителя"]) assert.ok(meeplesBrief.includes(w), "missing in carcassonne meeples list: " + w);
  assert.ok(BH.setupBriefOf(cSteps.find(x => x.id === "start")).includes("озеро"));
  assert.ok(BH.setupBriefOf(cSteps.find(x => x.id === "track")).includes("гонцов"));
  const cStages = BH.stagesOf(BH.game("carcassonne"), BH.ctxOf(carcS), 1, 1);
  assert.ok(BH.stageBriefOf(cStages[1]).includes("аббата"));
  assert.ok(BH.stageBriefOf(cStages[2]).includes("таверна"));

  // Ready Set Bet: Race 1 dealer bets visible in both roundEvent and stage[0].brief for dealer/rotate/9p
  const rsb = BH.game("readysetbet");
  for (const [n, opts] of [[4, { dealer: true }], [5, { rotate: true }], [9, {}]]) {
    const s = { id: "r1", gameId: "readysetbet", players: Array.from({ length: n }, (_, i) => "p" + i), exp: [], opts, rounds: [], first: "p0", setupDone: {} };
    const c = BH.ctxOf(s);
    assert.ok(BH.roundEventOf(rsb, c, 1, 4).text.includes("6"), `RSB ${n}p r1 event missing dealer bets`);
    assert.ok(BH.stageBriefOf(BH.stagesOf(rsb, c, 1, 4)[0]).includes("6"), `RSB ${n}p r1 stage brief missing dealer bets`);
  }
  const rsbDealerS = { id: "r2", gameId: "readysetbet", players: ["p0", "p1", "p2"], exp: [], opts: { dealer: true }, rounds: [], first: "p0", setupDone: {} };
  assert.ok(BH.setupBriefOf(BH.setupSteps(rsbDealerS).find(x => x.id === "tokens")).includes("кроме дилера"));

  // Iki, Four Tails, Zoollywood, Tiwanaku explicit briefs reflect expansions/modes
  const ikiS = { id: "i1", gameId: "iki", players: ["a", "b"], exp: ["akebono"], opts: { elder: true }, rounds: [], first: "a", setupDone: {} };
  assert.ok(BH.setupBriefOf(BH.setupSteps(ikiS).find(x => x.id === "start")).includes("starttile"));
  assert.ok(BH.stageBriefOf(BH.stagesOf(BH.game("iki"), BH.ctxOf(ikiS), 2, 13)[0]).includes("огнеупорности"));
  const ftS = { id: "f1", gameId: "fourtails", players: ["a", "b"], exp: [], opts: { duel: true }, rounds: [], first: "a", setupDone: {} };
  assert.ok(BH.stageBriefOf(BH.stagesOf(BH.game("fourtails"), BH.ctxOf(ftS), 1, 1)[3]).includes("светлячков"));
  const zooExp = { id: "z1", gameId: "zoollywood", players: ["a", "b", "c", "d"], exp: ["exp"], opts: {}, rounds: [], first: "a", setupDone: {} };
  assert.ok(BH.setupBriefOf(BH.setupSteps(zooExp).find(x => x.id === "deck")).includes("65"));
  assert.ok(BH.stageBriefOf(BH.stagesOf(BH.game("zoollywood"), BH.ctxOf(zooExp), 1, 1)[0]).includes("партнёру"));
  const tiwSolo = { id: "t1", gameId: "tiwanaku", players: ["a"], exp: [], opts: {}, rounds: [], first: "a", setupDone: {} };
  assert.ok(BH.setupBriefOf(BH.setupSteps(tiwSolo).find(x => x.id === "board")).includes("Соло"));

  // Carcassonne «Фишки» reference tab: 4 base roles (+ 14 expansion tiles filtered by chosen expansions & nofields)
  const carc = BH.game("carcassonne");
  assert.strictEqual(carc.cardsTab, "Фишки");
  assert.strictEqual(carc.cards.length, 18);
  assert.strictEqual(BH.raceCards(carc, { gameId: "carcassonne", players: ["a", "b"], exp: [], opts: {} }).length, 4);
  assert.strictEqual(BH.raceCards(carc, { gameId: "carcassonne", players: ["a", "b"], exp: [], opts: { nofields: true } }).length, 3);
  assert.strictEqual(BH.raceCards(carc, { gameId: "carcassonne", players: ["a", "b"], exp: ["abbot"], opts: {} }).length, 5);
  assert.ok(BH.raceCards(carc, { gameId: "carcassonne", players: ["a", "b"], exp: ["abbot"], opts: {} }).some(x => x.id === "abbot" && x.does.includes("в сад или в монастырь")));
  assert.strictEqual(BH.raceCards(carc, { gameId: "carcassonne", players: ["a", "b"], exp: carc.expansions.map(e => e.id), opts: {} }).length, 18);
  const swText = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
  for (const card of carc.cards) {
    const src = card.art.match(/src="([^"]+)"/);
    assert.ok(src && fs.existsSync(path.join(__dirname, "../app", src[1])), "missing carcassonne card art: " + card.id);
    assert.ok(swText.includes('"' + path.basename(src[1], ".webp") + '"'), "carcassonne card art not in sw.js: " + card.id);
    for (const tid of BH.termsIn(card.does)) assert.ok(BH.termOf("carcassonne", tid), `unknown term ${tid} in carcassonne/${card.id}`);
  }

  // Batch 0.119.0: King of 12 «Карты» tab (7 starter / 12 base / 13 with promo) & Industry Duel «Эффекты» tab (6 base / 7 special board)
  const k12 = BH.game("kingof12");
  assert.strictEqual(k12.cardsTab, "Карты");
  assert.strictEqual(BH.raceCards(k12, { gameId: "kingof12", players: ["a", "b"], exp: [], opts: { first: true } }).length, 7);
  assert.strictEqual(BH.raceCards(k12, { gameId: "kingof12", players: ["a", "b"], exp: [], opts: {} }).length, 12);
  assert.strictEqual(BH.raceCards(k12, { gameId: "kingof12", players: ["a", "b"], exp: [], opts: { collector: true } }).length, 13);
  assert.strictEqual(BH.raceCards(k12, { gameId: "kingof12", players: ["a", "b"], exp: [], opts: { faun: true } }).length, 13);
  const ind = BH.game("industryduel");
  assert.strictEqual(ind.cardsTab, "Эффекты");
  assert.strictEqual(BH.raceCards(ind, { gameId: "industryduel", players: ["a", "b"], exp: [], opts: {} }).length, 6);
  assert.strictEqual(BH.raceCards(ind, { gameId: "industryduel", players: ["a", "b"], exp: [], opts: { baltic: true } }).length, 7);
  assert.ok(BH.roundEventOf(ind, { players: 2, opt: id => id === "alps", has: () => false, exp: new Set() }, 1, 4).text.includes("Альпы"));
  assert.ok(BH.roundEventOf(ind, { players: 2, opt: () => false, has: () => false, exp: new Set() }, 4, 4).text.includes("4-й"));
  assert.strictEqual(BH.stagesOf(BH.game("splendorduel"), { players: 2, opt: () => false, has: () => false, exp: new Set() }, 0, 0)[1].or.length, 2);
  assert.ok(BH.roundEventOf(BH.game("catinbox"), { players: 2, opt: () => false, has: () => false, exp: new Set() }, 1, 2).text.includes("4"));
  assert.ok(BH.roundEventOf(BH.game("catinbox"), { players: 4, opt: () => false, has: () => false, exp: new Set() }, 4, 4).text.includes("Последний"));
  assert.ok(BH.roundEventOf(BH.game("toyshop"), { players: 3, opt: () => false, has: () => false, exp: new Set() }, 15, 15).text.includes("15-й"));
  for (const gg of [k12, ind]) {
    for (const card of gg.cards) {
      const src = card.art.match(/src="([^"]+)"/);
      assert.ok(src && fs.existsSync(path.join(__dirname, "../app", src[1])), `missing ${gg.id} card art: ${card.id}`);
      assert.ok(swText.includes('"' + path.basename(src[1], ".webp") + '"'), `${gg.id} card art not in sw.js: ${card.id}`);
      for (const tid of BH.termsIn(card.does)) assert.ok(BH.termOf(gg.id, tid), `unknown term ${tid} in ${gg.id}/${card.id}`);
    }
  }
});
