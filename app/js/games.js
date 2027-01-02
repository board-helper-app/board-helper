/* Game registry and the generic game engine: setup steps, who leads each round, totals, end of game.
   A game is a plain object (see games/flip7.js for the full shape). Nothing here knows any one game. */
(function () {
  "use strict";
  const BH = window.BH;
  BH.games = [];

  BH.registerGame = def => {
    if (!def || !def.id) throw new Error("game needs an id");
    def.expansions = def.expansions || [];
    def.setup = def.setup || [];
    def.rules = def.rules || [];
    def.faq = def.faq || [];
    def.players = Object.assign({ min: 1, max: 12 }, def.players || {});
    // a turn told in stages (rounds.stages) also reads as one list where a list is wanted (the tests, the voice cheat sheet)
    const R = def.rounds;
    if (R && R.stages && !R.reminder) R.reminder = typeof R.stages === "function" ? c => R.stages(c, 1, R.count || 1).flatMap(x => x.steps) : R.stages.flatMap(x => x.steps);
    BH.games = BH.games.filter(g => g.id !== def.id).concat(def);
  };
  BH.game = id => BH.games.find(g => g.id === id) || null;

  /* where a FAQ answer comes from, when it is not the rulebook itself */
  BH.FAQ_SRC = { author: "ответ автора игры", publisher: "ответ издателя", players: "так решают игроки", disputed: "спорный вопрос", house: "домашнее правило" };

  /* context handed to a game's conditions: how many players, which expansions */
  // firstName(k): the name of the player k seats clockwise from the chosen first player (null before the wheel)
  BH.ctxOf = s => ({ players: s.players.length, exp: new Set(s.exp), has: id => s.exp.includes(id), opt: id => !!(s.opts && s.opts[id]),
    firstName: k => {
      const i = s.first ? s.players.indexOf(s.first) : -1; if (i < 0) return null;
      const p = BH.player && BH.state ? BH.player(s.players[(i + k) % s.players.length]) : null;
      return p ? p.name : null;
    },
    // the cards on the table the end score depends on (Саграда: the 3 public objectives), marked in the score pad
    table: (s.endTable || []).slice(),
    // the last round played (0 for a game recorded afterwards)
    lastRound: (s.rounds || []).length,
    // the order of the turns in round r (1-based) from its first player; null when nobody was chosen as the first
    turnOrder: r => {
      if (!s.first || s.players.indexOf(s.first) < 0) return null;
      const i = BH.leaderIndex(s, r - 1), n = s.players.length;
      return s.players.map((_, k) => s.players[(i + k) % n]);
    } });

  /* game options offered when creating a game (e.g. Flip 7's solo challenge): the ones that apply now */
  /* another player in a seat of a game under way or finished (written down by mistake, or two mixed up): everything kept
     by the player's id — the rounds, the pad, the result — goes over to the new one. map: { oldId: newId }, all at once,
     so two players may change places */
  BH.swapPlayers = (s, map) => {
    const to = v => (typeof v === "string" && Object.prototype.hasOwnProperty.call(map, v) ? map[v] : v);
    const walk = v => (Array.isArray(v) ? v.map(walk) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [to(k), walk(x)])) : to(v));
    for (const k of ["players", "first", "winners", "rounds", "final", "finalDetail", "race", "coop"]) if (s[k] !== undefined) s[k] = walk(s[k]);
    return s;
  };
  /* what a game was played with — the expansions and the mode: its key and its name for the filter of the statistics.
     A game recorded afterwards by an older version kept no mode, although the game has some: «режим не записан» */
  BH.variantOf = s => {
    const g = BH.game(s.gameId), opts = s.opts || {}, on = ((g && g.options) || []).filter(o => opts[o.id]);
    const exp = ((g && g.expansions) || []).filter(e => (s.exp || []).includes(e.id));
    const lost = !!g && !Object.keys(opts).length && BH.gameOptions(g, BH.ctxOf(s)).length > 0;
    const names = exp.map(e => e.short || e.name).concat(on.map(o => o.short || o.label), lost ? ["режим не записан"] : []);
    return { key: [...exp.map(e => e.id), "|", ...on.map(o => o.id), lost ? "?" : ""].join(" "), name: names.length ? names[0].charAt(0).toUpperCase() + names.join(", ").slice(1) : "Обычная игра" };
  };
  /* the share of wins if everybody at the table were equal: 1 of 4 players, 1 of 2 pairs, 2 of 5 when two won together.
     A game played alone counts as it ended, so it neither helps nor spoils the comparison */
  BH.fairShare = s => { const sides = BH.sidesOf(s); return sides.filter(sd => sd.some(id => s.winners.includes(id))).length / Math.max(1, sides.length); };
  // the modes after the number of players has changed: the ones that still apply stay as chosen, new ones take their default
  BH.refitOpts = s => {
    const g = BH.game(s.gameId), old = s.opts || {}; s.opts = {};
    for (let k = 0; k < 2; k++) for (const o of BH.gameOptions(g, BH.ctxOf(s))) if (!(o.id in s.opts)) s.opts[o.id] = o.id in old ? !!old[o.id] : !!o.default;
    const fit = BH.gameOptions(g, BH.ctxOf(s)).map(o => o.id);
    for (const id of Object.keys(s.opts)) if (!fit.includes(id)) delete s.opts[id];
    return s;
  };
  /* the evening a game belongs to: a game begun after midnight (before 5 in the morning) is still the evening before;
     on the night of the New Year it stays in its own year */
  BH.eveningOf = t => {
    const own = new Date(t).setHours(0, 0, 0, 0), d = new Date(t); if (d.getHours() >= 5) return own;
    d.setDate(d.getDate() - 1); const eve = d.setHours(0, 0, 0, 0);
    return new Date(eve).getFullYear() === new Date(own).getFullYear() ? eve : own;
  };
  // the longest time of a game in minutes: «30–45 мин» — 45
  BH.maxMinutes = g => { const n = String((g && g.time) || "").match(/\d+/g); return n ? Math.max(...n.map(Number)) : 0; };
  // the options as last time: of the latest finished game of this kind that kept any (one recorded by an older version kept none)
  BH.lastOpts = (sessions, gameId) => {
    const fin = (sessions || []).filter(s => s.gameId === gameId && s.status === "finished" && s.opts && Object.keys(s.opts).length);
    return fin.length ? Object.assign({}, fin.reduce((a, s) => ((s.created || 0) > (a.created || 0) ? s : a)).opts) : {};
  };
  // can that many play it: within the range, and one of the exact numbers when the game names them (Коридор: 2 or 4)
  BH.fitsPlayers = (g, n) => n >= g.players.min && n <= g.players.max && (!g.players.only || g.players.only.includes(n));
  BH.gameOptions = (g, ctx) => (g.options || []).filter(o => !o.when || o.when(ctx));

  /* totals: from the rounds, or the final scores typed in for a game recorded afterwards */
  BH.hasFinal = s => !!(s.final && Object.keys(s.final).length);

  BH.setupSteps = s => {
    const g = BH.game(s.gameId); if (!g) return [];
    const ctx = BH.ctxOf(s);
    return g.setup.filter(st => !st.when || st.when(ctx)).map(st => Object.assign({}, st, {
      title: typeof st.title === "function" ? st.title(ctx) : st.title,
      text: typeof st.text === "function" ? st.text(ctx) : st.text,
      art: typeof st.art === "function" ? st.art(ctx) : st.art,
      brief: typeof st.brief === "function" ? st.brief(ctx) : st.brief,
      qty: typeof st.qty === "function" ? st.qty(ctx) : st.qty,
    }));
  };
  // familiar games (2+ finished sessions) open setup as a compact checklist; new ones — step by step
  BH.setupAutoView = (sessions, gameId) => ((sessions || []).filter(x => x && x.gameId === gameId && x.status === "finished").length >= 2 ? "list" : "steps");
  // keep all lines when a step has no explicit brief, so expansion/mode notes on lines 2+ are never lost in «Список»
  BH.setupBriefOf = st => { if (!st) return ""; if (st.brief) return st.brief; return String(st.text || "").split("\n").map(s => s.trim()).filter(Boolean).join("\n"); };
  // familiar games (2+ finished sessions) open the round as a one-screen cheat card; new ones — stage by stage
  BH.roundAutoView = (sessions, gameId) => ((sessions || []).filter(x => x && x.gameId === gameId && x.status === "finished").length >= 2 ? "card" : "stages");
  BH.stageBriefOf = p => { if (!p) return ""; if (p.brief) return p.brief; return (p.steps || []).map(s => String(s || "").trim()).filter(Boolean).join("\n"); };
  BH.roundEventOf = (g, ctx, r, last) => {
    const ev = g && g.rounds && g.rounds.event;
    if (!ev) return null;
    const out = typeof ev === "function" ? ev(ctx, r, last) : ev;
    return out && out.text ? out : null;
  };

  /* the setup in two parts (Iki: «Подготовка отдельного игрока»): the steps with part: "players" come after the rest.
     null for a game whose setup is one list; else the parts that have steps here, each with the indexes of its steps */
  BH.SETUP_PARTS = [{ id: "table", name: "Общая подготовка", short: "Общая подготовка" }, { id: "players", name: "Подготовка игроков", short: "Игроки" }];
  BH.setupParts = s => {
    const steps = BH.setupSteps(s); if (!steps.some(x => x.part)) return null;
    return BH.SETUP_PARTS.map(p => Object.assign({}, p, { idx: steps.map((x, k) => (x.part || "table") === p.id ? k : -1).filter(k => k >= 0) })).filter(p => p.idx.length);
  };

  /* the first player's wheel of a game, or null when it has none in this setup (Iki's duel: the Sun token decides).
     first.at: the setup step the wheel comes before (Iki: the markers are stacked from the first player); else it
     comes after the whole setup. firstAt: the index of that step in the steps of this setup, -1 when after it */
  BH.firstOf = (g, s) => g && g.first && (!g.first.when || g.first.when(BH.ctxOf(s))) ? g.first : null;
  BH.firstAt = (g, s) => { const f = BH.firstOf(g, s); return f && f.at ? BH.setupSteps(s).findIndex(x => x.id === f.at) : -1; };
  // the wheel in the middle of the setup: some steps from first.at on are still to do (also when the setup was left by
  // «К игре» and taken up again) — after the wheel the setup goes on, not the game
  BH.firstMid = s => { if (s.status === "playing" || s.status === "finished") return false;
    const at = BH.firstAt(BH.game(s.gameId), s); return at >= 0 && BH.setupSteps(s).slice(at).some(x => !s.setupDone[x.id]); };

  /* the words of a game to tap (docs/ui.md «Игровые слова»): g.terms = { id: { name, text, art?, page? } }, each of them
     a value or a function of the setup. In a text, [words|id] marks the words; BH.termsIn lists the ids a text uses,
     BH.plainText drops the marks (for counting words and for reading aloud) */
  BH.termOf = (gid, id) => { const g = gid && BH.game(gid); return (g && g.terms && Object.prototype.hasOwnProperty.call(g.terms, id) && g.terms[id]) || null; };
  BH.termsIn = t => [...String(t || "").matchAll(/\[([^\]|]+)\|([a-z0-9-]+)\]/g)].map(m => m[2]);
  BH.plainText = t => String(t || "").replace(/\[([^\]|]+)\|[a-z0-9-]+\]/g, "$1").replace(/\{[a-z0-9-]+\|([^}]+)\}/g, "$1").replace(/\*/g, "");

  /* seat index of the player who leads round r (0-based), counting from the chosen first player */
  BH.leaderIndex = (s, r) => {
    const g = BH.game(s.gameId), n = s.players.length;
    const first = Math.max(0, s.players.indexOf(s.first));
    const rot = (g && g.rounds && g.rounds.rotate) || "left";
    if (rot === "none") return first;
    // a round of guessing keeps its guesser (his point is in the scores, Скоростные каракули): a written round — its own
    // guesser; the next one — the neighbour on the left of the last written guesser, even after a round in the middle is deleted
    if (BH.keepsLeader(g) && s.rounds) {
      const rec = s.rounds[r] ? s.players.indexOf(s.rounds[r].leader) : -1;
      if (rec >= 0) return rec;
      const prev = r > 0 && s.rounds[r - 1] ? s.players.indexOf(s.rounds[r - 1].leader) : -1;
      if (prev >= 0) return (prev + 1) % n;
    }
    return (first + r) % n;
  };
  BH.leaderAt = (s, r) => s.players[BH.leaderIndex(s, r)];
  /* a turn or a round in stages (docs/ui.md «Ход или раунд — по этапам»): [{ title, short?, steps, art? }], at most 4 lines
     each. A game gives rounds.stages (ctx, round, last) or phases; a game with one short list has a single stage */
  BH.stagesOf = (g, ctx, r, last) => {
    const R = (g && g.rounds) || {};
    if (R.stages) return typeof R.stages === "function" ? R.stages(ctx, r, last) : R.stages;
    if (R.phases) return R.phases(ctx, r, last);
    const rem = typeof R.reminder === "function" ? R.reminder(ctx) : R.reminder;
    return rem && rem.length ? [{ title: R.title || "Как идёт ход", steps: rem }] : [];
  };
  // the sides of a game: partners play as one (crokinole for four — seats 1 and 3 against 2 and 4); otherwise each player alone
  BH.sidesOf = s => {
    const g = BH.game(s.gameId);
    if (g && g.teams && g.teams(BH.ctxOf(s)) && s.players.length === 4) return [[s.players[0], s.players[2]], [s.players[1], s.players[3]]];
    return s.players.map(id => [id]);
  };
  BH.isTeamGame = s => BH.sidesOf(s).some(sd => sd.length > 1);
  // a game's target and number of rounds may depend on its options (crokinole: to 50/100/200, or a tournament of 4 rounds)
  // what a round is called on the screens: «раунд» by default, a game may name it otherwise (Dobble: «мини-игра»)
  const ROUND_W = { one: "Раунд", lc: "раунд", acc: "раунд", last: "последний раунд", another: "ещё раунд", many: "Раунды", tab: "Раунды", gen: "раундов",
    none: "Раундов пока нет — первый записывается кнопкой внизу.", fix: "нажмите на раунд, чтобы исправить", undo: "Очки этого раунда удалятся.", boldLegend: "жирным — лучший в раунде",
    rec: "Записать раунд", saved: "записан", after: "После раунда", noneYet: "Ещё не записано ни одного раунда.", pts: "очков",
    dat: ["раунду", "раундам", "раундам"], eight: "8 записанных раундов", byScore: "по очкам", fromFirst: "с первого раунда партии" };
  BH.roundW = g => Object.assign({}, ROUND_W, (g && g.rounds && g.rounds.word) || {});
  // a round of guessing (Скоростные каракули, scoring.guess): a point to each artist whose drawing was guessed and one to
  // the guesser (the round's leader) when anybody was; nobody guessed — no points. The guesser is never an artist
  // a game whose written rounds keep their leader, because the leader's points depend on it (scoring.guess, scoring.vote)
  BH.keepsLeader = g => !!(g && g.scoring && (g.scoring.guess || g.scoring.vote));
  /* a round of voting (Диксит, scoring.vote): votes — { voter: whose card he voted for }, the storyteller (lead) does not
     vote. Everybody or nobody found the storyteller's card — the storyteller 0, the others 2 each. Otherwise the storyteller
     and each who found it get 3 (lone — points to the two when only one found it: 4 for three players). Each non-storyteller
     gets 1 more for each vote for his card. A vote for oneself or for nobody's card counts for nothing */
  BH.voteScores = (players, lead, votes, lone) => {
    const voters = players.filter(id => id !== lead), v = votes || {};
    const ok = id => players.includes(v[id]) && v[id] !== id;
    const found = voters.filter(id => ok(id) && v[id] === lead);
    const all = found.length === 0 || found.length === voters.length;
    const pts = all ? 0 : found.length === 1 && lone ? lone : 3;
    const out = Object.fromEntries(players.map(id => [id, id === lead ? pts : all ? 2 : found.includes(id) ? pts : 0]));
    for (const id of voters) if (ok(id) && v[id] !== lead) out[v[id]] += 1;
    return out;
  };
  BH.guessScores = (players, lead, got) => {
    const hit = (got || []).filter(id => id !== lead && players.includes(id));
    return Object.fromEntries(players.map(id => [id, hit.includes(id) || (id === lead && hit.length) ? 1 : 0]));
  };
  // a round with one winner and nothing to count (Dobble: who won the mini-game) — a point to the winner
  BH.isPick = g => !!(g && g.scoring && g.scoring.pick);
  /* a game of one mini-game (Dobble with the option «single»): which one was played and how many cards each has; the winner
     follows the goal of that mini-game. Kept as a finished game with s.mini and the cards in s.final.
     A game with one goal and no mini-games to choose (Jackal: the most coins on the ship) has scoring.one.fixed — the goal
     itself; its counts are the game's score (s.final, no s.mini), equal best counts share the win when fixed.share */
  BH.isOne = (g, ctx) => !!(g && g.scoring && g.scoring.one && ctx && (!g.scoring.one.opt || ctx.opt(g.scoring.one.opt)));
  BH.oneFixed = g => (g && g.scoring && g.scoring.one && g.scoring.one.fixed) || null;
  BH.miniOf = (g, id) => ((g && g.cards) || []).find(k => k.id === id) || null;
  // the fewest wins: the game's rule, or the goal of the mini-game a game of one mini-game was
  BH.lowerWinsOf = s => {
    const g = BH.game(s.gameId), k = s.mini && BH.miniOf(g, s.mini);
    return k ? k.goal === "fewest" : !!(g && g.scoring && g.scoring.lowerWins);
  };
  // the result of one mini-game from the cards: the best count and who has it; one of them — the winner
  BH.oneResult = (g, mini, players, counts) => {
    const k = mini ? BH.miniOf(g, mini) : BH.oneFixed(g), filled = players.filter(id => Number.isInteger(counts[id]));
    if (!k || filled.length < players.length) return { filled: filled.length, top: [], best: null };
    const best = k.goal === "fewest" ? Math.min(...players.map(id => counts[id])) : Math.max(...players.map(id => counts[id]));
    return { filled: filled.length, best, top: players.filter(id => counts[id] === best) };
  };
  BH.targetOf = (g, ctx) => { const t = g && g.scoring && g.scoring.target; return typeof t === "function" ? t(ctx) : t || null; };
  BH.roundsOf = (g, ctx) => { const n = g && g.scoring && g.scoring.roundsCount; return typeof n === "function" ? n(ctx) : n || null; };

  BH.totals = s => {
    const t = Object.fromEntries(s.players.map(id => [id, 0]));
    if (BH.hasFinal(s)) { for (const id of s.players) t[id] = Number(s.final[id]) || 0; return t; }
    for (const r of s.rounds) for (const id of s.players) t[id] += Number(r.scores[id]) || 0;
    return t;
  };

  /* everything the player card shows, from the finished games the player took part in.
     sessions: the games to count (already narrowed to a period by the caller). */
  /* a finished game taken up again: the time between its end and now is not play. The start moves forward, so the length
     goes on from what was played (30 minutes fixed the next day stay about 30, not a day); the date of the game is `created`.
     With no start known the length stays unknown */
  BH.resumeStart = (s, now) => (s.startedAt ? now - Math.max(0, (s.finishedAt || 0) - s.startedAt) : s.startedAt);
  /* a value as text for comparing: the order of keys, 1 or "1", and empty marks (null, false, "", {}, []) make no difference —
     so data read back from the storage or the sync equals what was written */
  BH.looseText = v => {
    if (Array.isArray(v)) return v.length ? "[" + v.map(BH.looseText).join(",") + "]" : "";
    if (v && typeof v === "object") { const t = Object.keys(v).sort().map(k => [k, BH.looseText(v[k])]).filter(x => x[1]).map(x => JSON.stringify(x[0]) + ":" + x[1]).join(","); return t && "{" + t + "}"; }
    return v === null || v === undefined || v === false || v === "" ? "" : JSON.stringify(String(v));
  };
  // the day a game was played: when it was started (as on the calendar and in the lists)
  BH.sessionDate = s => s.created || s.finishedAt || 0;

  // Calendar-year highlights. Dates follow the session calendar, including backdated entries.
  BH.yearReview = (sessions, year) => {
    const priorGames = new Set(), played = [];
    for (const session of sessions) {
      if (session.status !== "finished" || !BH.sessionDate(session)) continue;
      const sessionYear = new Date(BH.sessionDate(session)).getFullYear();
      if (sessionYear < year) priorGames.add(session.gameId);
      if (sessionYear === year) played.push(session);
    }
    played.sort((a, b) => BH.sessionDate(a) - BH.sessionDate(b));
    const evenings = new Map(), games = new Map(), wins = new Map(), runs = new Map(), bestRuns = new Map();
    for (const s of played) {
      const day = BH.eveningOf(BH.sessionDate(s));
      const duration = s.startedAt && s.finishedAt > s.startedAt ? s.finishedAt - s.startedAt : 0;
      evenings.set(day, (evenings.get(day) || 0) + duration);
      games.set(s.gameId, (games.get(s.gameId) || 0) + 1);
      if (BH.isTeam(BH.game(s.gameId))) continue;   // a cooperative game is not a personal win: no champion, no run (30.11.2026)
      for (const id of s.players) {
        if (s.winners.includes(id)) {
          wins.set(id, (wins.get(id) || 0) + 1);
          const run = (runs.get(id) || 0) + 1;
          runs.set(id, run);
          bestRuns.set(id, Math.max(run, bestRuns.get(id) || 0));
        } else {
          runs.set(id, 0);
        }
      }
    }
    function leaders(counts) {
      let value = 0, ids = [];
      for (const [id, count] of counts) {
        if (count > value) { value = count; ids = []; }
        if (count && count === value) ids.push(id);
      }
      return { value, ids };
    }
    return {
      plays: played.length, evenings: evenings.size,
      debuts: [...games.keys()].filter(id => !priorGames.has(id)),
      favorites: leaders(games), champions: leaders(wins), streak: leaders(bestRuns), longest: leaders(evenings)
    };
  };

  /* games not played for a long time (the home shelf «Давно не играли»): played at least once, the last game more than
     `days` ago, the most forgotten first; a game still going counts as played now. A rolling span, not the calendar year:
     on the 1st of January every game would turn forgotten at once. fill: fewer forgotten games than that — the shelf is
     topped up with the next least recently played ones (the user, 30.11.2026), so it holds `fill` games or all the forgotten */
  BH.forgotten = (sessions, now, days, fill) => {
    const last = new Map();
    for (const s of sessions || []) {
      if (!BH.game(s.gameId)) continue;
      const t = s.status === "finished" ? BH.sessionDate(s) : now;
      if (t > (last.get(s.gameId) || 0)) last.set(s.gameId, t);
    }
    // the oldest first, so the forgotten lead the list; a game going on now never tops it up (it is no forgotten game,
    // and one only started would stand on «Полка позора» too)
    const all = [...last.entries()].filter(([, t]) => t < now).sort((a, b) => a[1] - b[1]).map(([id, t]) => ({ g: BH.game(id), last: t }));
    const old = all.filter(x => now - x.last >= days * 864e5).length;
    return all.slice(0, Math.max(old, fill || 0));
  };
  // how long ago, in whole months, then «больше года назад», «больше 2 лет назад»
  BH.agoText = (t, now) => {
    const months = Math.floor((now - t) / (30.44 * 864e5));
    if (months < 12) return months < 1 ? "меньше месяца назад" : `${months} ${BH.plural(months, "месяц", "месяца", "месяцев")} назад`;
    const y = Math.floor(months / 12);
    return y === 1 ? "больше года назад" : `больше ${y} ${BH.plural(y, "года", "лет", "лет")} назад`;
  };
  // a player's score counts only where it was kept: rounds were played, or it was written in afterwards
  BH.isEndScored = g => !!(g && g.scoring && g.scoring.type === "end");
  // the words of a game scored at the end: Faraway counts fame after 8 rounds, Hot Streak — money after 3 races
  const END_W = { title: "Подсчёт славы", acc: "славу", even: "Славы поровну", equal: "Слава равная", badge: "подсчёт славы", pad: "Блокнот",
    ready: "Переверните свои Регионы и считайте славу — с последней карты к первой.", padNote: "Регионы — в порядке подсчёта: с последней сыгранной карты к первой.",
    voice: "слава считается в конце", go: "считайте славу", played: "сыгран", button: null, allPlayed: n => `Все ${n} раундов сыграны`,
    early: (n, last) => `Сыграно ${n} из ${last} раундов. По правилам славу считают после ${last}-го раунда, но прерванную партию тоже можно записать.` };
  BH.endW = g => Object.assign({}, END_W, (g && g.endScore && g.endScore.word) || {});
  // a cooperative game: the rounds are heists (ok or not), nobody has a score; the team wins or loses together
  BH.isCoop = g => !!(g && g.scoring && g.scoring.type === "coop");
  // a race without rounds or points (Coconuts): the first to build something wins at once; otherwise a count decides —
  // the most wins, equal — the one of them who played last
  BH.isRace = g => !!(g && g.scoring && g.scoring.type === "race");
  // a cooperative race (Коварный Лис, scoring.team): one game, the whole table wins or loses together;
  // each way it ends says which (goal.win), nobody is picked
  BH.isTeamRace = g => BH.isRace(g) && !!g.scoring.team;
  // the whole table wins or loses together: The Gang's heists or a cooperative race
  BH.isTeam = g => BH.isCoop(g) || BH.isTeamRace(g);
  // the words of a team's result: The Gang is «банда», the others a «команда»
  BH.teamW = g => (BH.isCoop(g) ? { win: "Победа банды", won: "Банда победила", lost: "Банда попалась" }
    : Object.assign({ win: "Победа команды", won: "Команда победила", lost: "Команда проиграла" }, (g && g.scoring && g.scoring.team && g.scoring.team.words) || {}));
  // a race's target may depend on its options (Gold Fever: 5 nuggets, the quick game 4)
  BH.raceGoal = (g, s) => { const n = g && g.scoring && g.scoring.goal; return typeof n === "function" ? n(BH.ctxOf(s)) : n; };
  // the ways a race is won at once: the game's list (Toy Battle: the H.Q., the medals), or its one goal (a pyramid, nuggets…);
  // each { how, chip, ask, text, done } with the texts for this game's target
  BH.raceGoals = (g, s) => {
    const sc = (g && g.scoring) || {}, n = BH.raceGoal(g, s), val = v => (typeof v === "function" ? v(n) : v);
    const list = sc.goals || [{ how: sc.goalHow || "goal", chip: sc.goalChip, ask: sc.goalAsk, text: sc.goalText, done: sc.goalDone }];
    // many: several players win this way (Цербер: everyone in the boat, everyone on Cerberus' side), at least `min` of them;
    // nobody: the result when none is marked (Cerberus alone)
    return list.map(x => Object.assign({ how: x.how, chip: val(x.chip) || "", ask: val(x.ask) || "Победитель", text: val(x.text) || "", done: val(x.done) || "" },
      x.win !== undefined ? { win: !!x.win } : {}, x.many ? { many: true, min: x.min || 0, nobody: val(x.nobody) || "" } : {}));
  };
  // several winners by the way the race ended (Цербер: the boat, Cerberus' side) — a shared result, not a tie
  // — and a game whose rule shares the victory on equal points (Скоростные каракули: scoring.tieShare)
  BH.manyWin = s => { const g = s && BH.game(s.gameId), how = s && s.race && s.race.how;
    if (g && g.scoring && g.scoring.tieShare) return true;
    // a game of pairs (Zoollywood, Крокинол for four): the winners are one pair — a victory, not a draw
    if (s && s.winners && s.winners.length > 1 && BH.isTeamGame(s) && BH.sidesOf(s).filter(sd => sd.some(id => s.winners.includes(id))).length === 1) return true;
    return !!(how && BH.isRace(g) && ((g.scoring && g.scoring.goals) || []).some(x => x.how === how && x.many)); };
  // equal counts: the game's rule — «last»: the one of them who played last wins (Coconuts); «ender»: the one who ended
  // the game loses (Toy Battle, two players) — the winner is the other one; picked: the player chosen for the question
  BH.raceTieWinner = (count, top, picked) => {
    if (!picked || !top.includes(picked)) return null;
    if ((count && count.tie) === "ender") return top.length === 2 ? top.find(id => id !== picked) : null;
    return picked;
  };
  // the stones or cards of a race shown for this game (some are left out by an option)
  // a card may depend on the game: shown only with an expansion (k.show), its tag counted from the expansions chosen (k.tag(ctx))
  BH.raceCards = (g, s) => { if (!g || !g.cards) return []; const ctx = BH.ctxOf(s);
    return g.cards.filter(k => !k.show || k.show(ctx)).map(k => (typeof k.tag === "function" ? Object.assign({}, k, { tag: k.tag(ctx) }) : k)); };
  // a race written down with each player's cups and coconuts: a full pyramid wins; otherwise the most coconuts
  // (equal — all of them, unless it is known who played last)
  BH.raceWinner = (g, players, cups, counts) => {
    const goal = (g && g.scoring && g.scoring.goal) || 6, has = (o, id) => !!o && o[id] !== undefined && o[id] !== null && o[id] !== "";
    const built = players.filter(id => has(cups, id) && Number(cups[id]) >= goal);
    if (built.length) return { how: "pyramid", winners: built };
    if (players.some(id => has(counts, id))) return { how: "coconuts", winners: BH.raceResult(players, counts).top };
    return { how: null, winners: [] };
  };
  // the count at the end of a race: a player may be out (День сырка: the third mousetrap) and is not counted;
  // the most wins; equal — the tie rule of the game decides (picked: the player chosen for its question,
  // "all": the tie stays and they all win, when the game offers it — count.tieAll)
  BH.raceCounted = (players, out) => players.filter(id => id !== out);
  BH.raceCountWinners = (g, players, counts, out, picked) => {
    const C = (g && g.scoring && g.scoring.count) || {}, { best, top } = BH.raceResult(BH.raceCounted(players, out), counts);
    if (top.length < 2) return { best, top, winners: top, open: false };
    if (picked === "all" && C.tieAll) return { best, top, winners: top, open: false, all: true };
    const w = BH.raceTieWinner(C, top, picked);
    return { best, top, winners: w ? [w] : [], open: !w };
  };
  // a count by the podium (Летели дракончики, count.podium): the dragons on the steps, top first, and the dragons on
  // a player's goal card; each dragon of the card standing on the podium scores its step. Not complete — null
  BH.podiumScore = (P, podium, goal) => {
    if (!P || !Array.isArray(podium) || !Array.isArray(goal)) return null;
    const ok = c => P.colors.some(x => x.id === c);
    if (podium.length !== P.steps.length || !podium.every(ok) || new Set(podium).size !== podium.length) return null;
    if (goal.length !== P.pick || !goal.every(ok) || new Set(goal).size !== goal.length) return null;
    return podium.reduce((a, c, i) => a + (goal.includes(c) ? P.steps[i].points : 0), 0);
  };
  // two players cannot hold the same goal card: every card is a different set of dragons — the ones typed twice
  BH.podiumTwins = (P, goals, players) => {
    const key = id => (Array.isArray(goals[id]) && goals[id].length === P.pick ? [...goals[id]].sort().join() : null), seen = new Map(), twins = new Set();
    for (const id of players) { const k = key(id); if (!k) continue; if (seen.has(k)) { twins.add(id); twins.add(seen.get(k)); } else seen.set(k, id); }
    return [...twins];
  };
  BH.raceResult = (players, counts) => {
    const v = id => Math.max(0, Math.round(Number((counts || {})[id])) || 0), best = players.length ? Math.max(...players.map(v)) : 0;
    return { best, top: players.filter(id => v(id) === best) };
  };
  BH.hasScore = (s, id) => (!BH.isEndScored(BH.game(s.gameId)) && !BH.isCoop(BH.game(s.gameId)) && s.rounds.length > 0) || !!(s.final && s.final[id] !== undefined);
  // heists so far, and how many make the end: wins (vaults) and losses (alarms) from the game and its mode
  BH.coopTally = s => {
    const g = BH.game(s.gameId), sc = (g && g.scoring) || {}, ctx = BH.ctxOf(s);
    const kept = !s.rounds.length && s.tally;   // a game recorded afterwards with its score
    const ok = kept ? s.tally.ok : s.rounds.filter(r => r.heist === "ok").length, fail = kept ? s.tally.fail : s.rounds.filter(r => r.heist === "fail").length;
    const wins = sc.wins || 3, losses = typeof sc.losses === "function" ? sc.losses(ctx) : sc.losses || 3;
    return { ok, fail, wins, losses, won: ok >= wins, lost: fail >= losses, over: ok >= wins || fail >= losses };
  };
  /* a player's numbers. A cooperative game (BH.isTeam: the table wins or loses together) is not a personal win (the user,
     30.11.2026): it counts in the games, the time, the places and the partners, but not in the wins, the rate, the best
     and the worst game, the runs and the score against each opponent; the team's result is apart (team: n, wins) */
  BH.playerStats = (pid, sessions) => {
    const mine = (sessions || []).filter(s => s.status === "finished" && s.players.includes(pid)).sort((a, b) => BH.sessionDate(a) - BH.sessionDate(b));
    const isTeamS = s => BH.isTeam(BH.game(s.gameId)), solo = mine.filter(s => !isTeamS(s)), team = mine.filter(isTeamS);
    const isWin = s => !isTeamS(s) && s.winners.includes(pid);
    const dur = s => (s.finishedAt && s.startedAt && s.finishedAt > s.startedAt ? s.finishedAt - s.startedAt : 0);
    const games = new Map(), opp = new Map(), places = new Map();
    let longest = 0, run = 0;
    for (const s of mine) {
      const g = BH.game(s.gameId), lower = !!(g && g.scoring && g.scoring.lowerWins);
      const e = games.get(s.gameId) || { gameId: s.gameId, n: 0, wins: 0, time: 0, sum: 0, scored: 0, best: null, last: 0, team: isTeamS(s) };
      e.n++; e.time += dur(s); e.last = Math.max(e.last, BH.sessionDate(s));
      if (s.winners.includes(pid)) e.wins++;   // in a cooperative game: the team's wins (the list says so)
      if (BH.hasScore(s, pid) && !s.mini) {
        const score = BH.totals(s)[pid];
        e.sum += score; e.scored++;
        if (e.best === null || (lower ? score < e.best : score > e.best)) e.best = score;
      }
      games.set(s.gameId, e);
      for (const o of s.players) if (o !== pid) {
        const x = opp.get(o) || { id: o, n: 0, myWins: 0, theirWins: 0 };
        x.n++; if (!isTeamS(s)) { if (isWin(s)) x.myWins++; if (s.winners.includes(o)) x.theirWins++; }
        opp.set(o, x);
      }
      if (s.placeId && BH.place(s.placeId)) places.set(s.placeId, (places.get(s.placeId) || 0) + 1);
      if (!isTeamS(s)) { run = isWin(s) ? run + 1 : 0; longest = Math.max(longest, run); }
    }
    let current = 0; for (let i = solo.length - 1; i >= 0 && isWin(solo[i]); i--) current++;
    const list = [...games.values()].map(e => Object.assign(e, { avg: e.scored ? Math.round(e.sum / e.scored) : null, rate: e.n ? e.wins / e.n : 0 }));
    // H-index: h games played at least h times each
    const counts = list.map(e => e.n).sort((a, b) => b - a);
    let h = 0; while (h < counts.length && counts[h] >= h + 1) h++;
    const wins = solo.filter(isWin).length;
    const favPlace = [...places.entries()].sort((a, b) => b[1] - a[1])[0];
    return {
      played: mine.length, rated: solo.length, wins, rate: solo.length ? wins / solo.length : 0,
      fair: solo.length ? solo.reduce((a, s) => a + BH.fairShare(s), 0) / solo.length : null,
      team: { n: team.length, wins: team.filter(s => s.winners.includes(pid)).length },
      time: mine.reduce((a, s) => a + dur(s), 0), hIndex: h, longestStreak: longest, currentStreak: current,
      games: list, opponents: [...opp.values()].sort((a, b) => b.n - a.n || b.myWins - a.myWins),
      favPlace: favPlace ? { id: favPlace[0], n: favPlace[1] } : null,
      first: mine.length ? BH.sessionDate(mine[0]) : 0, last: mine.length ? BH.sessionDate(mine[mine.length - 1]) : 0,
      sessions: mine.slice().reverse(),
    };
  };

  /* everything the game's page shows about its finished sessions (already narrowed to a period) */
  BH.gameStats = (gameId, sessions) => {
    const g = BH.game(gameId), low = !!(g && g.scoring && g.scoring.lowerWins);
    const better = (a, b) => (low ? a < b : a > b);
    const mine = (sessions || []).filter(s => s.status === "finished" && s.gameId === gameId).sort((a, b) => BH.sessionDate(a) - BH.sessionDate(b));
    const dur = s => (s.finishedAt && s.startedAt && s.finishedAt > s.startedAt ? s.finishedAt - s.startedAt : 0);
    const people = new Map(), places = new Map();
    let bestScore = null, bestRound = null, winSum = 0, winN = 0, rounds = 0, withRounds = 0, seats = 0;
    for (const s of mine) {
      const t = BH.totals(s);
      seats += s.players.length;
      for (const id of s.players) {
        const e = people.get(id) || { id, n: 0, wins: 0, sum: 0, scored: 0, best: null };
        e.n++; if (s.winners.includes(id)) e.wins++;
        if (BH.hasScore(s, id) && !s.mini) {
          e.sum += t[id]; e.scored++;
          if (e.best === null || better(t[id], e.best)) e.best = t[id];
          if (!bestScore || better(t[id], bestScore.v)) bestScore = { id, v: t[id], sid: s.id, at: BH.sessionDate(s) };
        }
        people.set(id, e);
      }
      // one number per game: the winners' score (a tie counts once)
      const ws = s.mini ? [] : s.winners.filter(id => BH.hasScore(s, id));
      if (ws.length) { winSum += ws.reduce((a, id) => a + t[id], 0) / ws.length; winN++; }
      if (s.rounds.length && !BH.isEndScored(g)) {
        withRounds++; rounds += s.rounds.length;
        if (!BH.isCoop(g)) s.rounds.forEach((rd, i) => s.players.forEach(id => {
          const v = Number(rd.scores[id]) || 0;
          if (!bestRound || better(v, bestRound.v)) bestRound = { id, v, sid: s.id, round: i + 1 };
        }));
      }
      if (s.placeId && BH.place(s.placeId)) places.set(s.placeId, (places.get(s.placeId) || 0) + 1);
    }
    const timed = mine.filter(dur), time = timed.reduce((a, s) => a + dur(s), 0);
    const list = [...people.values()].map(e => Object.assign(e, { rate: e.n ? e.wins / e.n : 0, avg: e.scored ? Math.round(e.sum / e.scored) : null }))
      .sort((a, b) => b.wins - a.wins || b.rate - a.rate || b.n - a.n);
    const fav = [...places.entries()].sort((a, b) => b[1] - a[1])[0];
    // games of one mini-game: the record of each mini-game that keeps one (the most cards, or the fewest in the Gift),
    // in the order of the game's tiles; the cards of different mini-games are never compared
    const minis = ((g && g.cards) || []).filter(k => k.record).map(k => {
      let rec = null;
      for (const s of mine) if (s.mini === k.id && s.final) for (const id of s.players) {
        const v = s.final[id]; if (!Number.isInteger(v)) continue;
        const won = s.winners.includes(id);   // equal cards: the one who won that game (the duel) holds the record
        if (!rec || (k.goal === "fewest" ? v < rec.v : v > rec.v) || (v === rec.v && won && !rec.won)) rec = { mini: k.id, id, v, won, at: BH.sessionDate(s) };
      }
      return rec;
    }).filter(Boolean);
    return {
      played: mine.length, players: list, bestScore, bestRound, minis, withRounds,
      avgWin: winN ? Math.round(winSum / winN) : null,
      time, avgTime: timed.length ? Math.round(time / timed.length) : 0,
      avgRounds: withRounds ? Math.round(10 * rounds / withRounds) / 10 : 0,
      avgTable: mine.length ? Math.round(10 * seats / mine.length) / 10 : 0,
      favPlace: fav ? { id: fav[0], n: fav[1] } : null,
      first: mine.length ? BH.sessionDate(mine[0]) : 0, last: mine.length ? BH.sessionDate(mine[mine.length - 1]) : 0,
      sessions: mine.slice().reverse(),
    };
  };

  /* everything a place's page shows about the finished sessions played there (narrowed to a period) */
  BH.placeStats = (placeId, sessions) => {
    const mine = (sessions || []).filter(s => s.status === "finished" && s.placeId === placeId).sort((a, b) => BH.sessionDate(a) - BH.sessionDate(b));
    const dur = s => (s.finishedAt && s.startedAt && s.finishedAt > s.startedAt ? s.finishedAt - s.startedAt : 0);
    const games = new Map(), people = new Map();
    for (const s of mine) {
      const e = games.get(s.gameId) || { gameId: s.gameId, n: 0, last: 0 };
      e.n++; e.last = Math.max(e.last, BH.sessionDate(s)); games.set(s.gameId, e);
      for (const id of s.players) {
        // a cooperative game counts as a game here, not as a win: the rate is of the other games (30.11.2026)
        const x = people.get(id) || { id, n: 0, wins: 0, rated: 0 }, team = BH.isTeam(BH.game(s.gameId));
        x.n++; if (!team) { x.rated++; if (s.winners.includes(id)) x.wins++; } people.set(id, x);
      }
    }
    return {
      played: mine.length,
      games: [...games.values()].sort((a, b) => b.n - a.n || b.last - a.last),
      players: [...people.values()].map(x => Object.assign(x, { rate: x.rated ? x.wins / x.rated : 0 })).sort((a, b) => b.wins - a.wins || b.rate - a.rate || b.n - a.n),
      time: mine.reduce((a, s) => a + dur(s), 0),
      first: mine.length ? BH.sessionDate(mine[0]) : 0, last: mine.length ? BH.sessionDate(mine[mine.length - 1]) : 0,
      sessions: mine.slice().reverse(),
    };
  };

  /* players sorted best first, with shared places for equal totals */
  // a game with a tie-breaker (Faraway: the lowest card number in the play area) uses it for the first place only
  // (the book decides the winner with it), and only when every player sharing that place has the value
  BH.standings = s => {
    const g = BH.game(s.gameId), t = BH.totals(s), high = !BH.lowerWinsOf(s);
    const useTb = BH.isEndScored(g) && g.endScore && g.endScore.tie && s.finalDetail;
    // the tie-breaker as one key, smaller first: the lowest value (Faraway), or the highest (Iki), then the marker on top
    const tie = useTb ? g.endScore.tie : null;
    // a game scored in rounds may break a tie by its rounds (Кот в коробке: the points of the last round; Совпадение: the
    // bonus points) — only once all its rounds are played, as the book does at the end of the game (ended early: a tie)
    const roundTb = !useTb && !BH.hasFinal(s) ? BH.roundTie(g, s) : null;
    // a chain of the pad's rows (Саграда): the score pad already chose the winners, they come first among the equal
    const rowsTb = !useTb && BH.isEndScored(g) && g.endScore && g.endScore.tieRows && s.finalDetail && s.winners && s.winners.length ? id => (s.winners.includes(id) ? 0 : 1) : null;
    const tbOf = id => { if (rowsTb) return rowsTb(id); if (roundTb) return -roundTb(id); const d = useTb && s.finalDetail[id]; return d && Number.isInteger(d.tie) ? (tie.high ? -(d.tie * 2 + (tie.stack && d.stack === 1 ? 1 : 0)) : d.tie) : null; };
    const list = s.players.map((id, seat) => ({ id, seat, total: t[id], tb: tbOf(id) }));
    // one mini-game with equal cards: the duel decided it — its winner comes first and alone in first place
    const duel = id => (s.mini && s.winners.length === 1 && s.winners[0] === id ? 1 : 0);
    list.sort((a, b) => (high ? b.total - a.total : a.total - b.total) || duel(b.id) - duel(a.id) || a.seat - b.seat);
    const topN = list.filter(x => list.length && x.total === list[0].total).length;
    const split = (useTb || roundTb || rowsTb) && topN > 1 && list.slice(0, topN).every(x => x.tb !== null);
    if (split) list.splice(0, topN, ...list.slice(0, topN).sort((a, b) => a.tb - b.tb || a.seat - b.seat));
    let place = 0, prev = null;
    list.forEach((x, i) => {
      const apart = split && i < topN && prev && x.tb !== prev.tb;
      if (prev === null || x.total !== prev.total || apart || duel(x.id) !== duel(prev.id)) place = i + 1;
      x.place = place; prev = x;
    });
    return list;
  };

  /* the tie-breaker a game takes from its rounds, more is better, once all of them are played (null otherwise):
     scoring.tieLast — the points of the last round (Кот в коробке, p. 10); scoring.tieBy(rounds, id) — the game's own count
     over the rounds' scores (Совпадение, p. 6: the bonus points of all rounds) */
  BH.roundTie = (g, s) => {
    const sc = (g && g.scoring) || {};
    if (!(sc.tieLast || sc.tieBy) || !s.rounds.length || s.rounds.length < (BH.roundsOf(g, BH.ctxOf(s)) || Infinity)) return null;
    const all = s.rounds.map(r => r.scores || {}), last = all[all.length - 1];
    return sc.tieLast ? id => Number(last[id]) || 0 : id => Number(sc.tieBy(all, id)) || 0;
  };

  /* after a round: is the game over, and who won? */
  BH.checkEnd = s => {
    const g = BH.game(s.gameId), ctx = BH.ctxOf(s);
    const sc = (g && g.scoring) || {}, target = BH.targetOf(g, ctx), count = BH.roundsOf(g, ctx);
    if (sc.type !== "rounds" || (!target && !count)) return { over: false };
    const st = BH.standings(s);
    // a tournament ends after its rounds; a game to a target — when someone reaches it
    const reached = count ? s.rounds.length >= count : st.some(x => x.total >= target);
    if (!reached) return { over: false };
    const best = st[0].total;
    let winners = st.filter(x => x.total === best).map(x => x.id);
    // equal totals and the game's rule «the most points in the last round» (Кот в коробке, p. 10): those of them who scored
    // the most then; still equal — they share the victory, no extra round
    // — or «the most bonus points» (Совпадение, p. 6): still equal — they all win
    const tv = winners.length > 1 ? BH.roundTie(g, s) : null;
    if (tv) {
      const top = Math.max(...winners.map(tv));
      winners = winners.filter(id => tv(id) === top);
      return { over: true, winners, tie: false, byLast: !!sc.tieLast, byTie: !sc.tieLast, shared: winners.length > 1 };
    }
    // equal totals and the game's rule «they share the victory» (Скоростные каракули, p. 4): no tie to settle, no extra round
    if (sc.tieShare && winners.length > 1) return { over: true, winners, tie: false, shared: true };
    // partners share one score: a tie only between different sides
    const sides = BH.sidesOf(s).filter(sd => sd.some(id => winners.includes(id))).length;
    return { over: true, winners, tie: sides > 1 };
  };

  /* ---------- scoring at the end (g.endScore): rows (the cards, last to first), extra rows, the tie-breaker ----------
     a sheet: { cards: [fame of the 1st…Nth card played], <extra id>: fame, tie: the tie-breaker value } — empty is null.
     An extra row may count by the game's rule (Iki: 4 types of characters bring 16 IKI) — points(value, get), get(id) being
     another row's value; a row with check is a tick (a pipe doubles the tobacco); a row with when(ctx) needs an expansion
     (Iki: the Personalities of Akebono); min and max of a row narrow the game's range (a fish bonus may be negative). */
  const intOrNull = v => (v === "" || v === null || v === undefined || v === false ? null : v === true ? 1 : Number(v));
  // a row of a card on the table (x.table, Саграда: a public objective) — only when that card is marked in ctx.table
  BH.endExtra = (g, ctx) => ((g.endScore && g.endScore.extra) || []).filter(x => (!x.when || !ctx || x.when(ctx)) && (!x.table || !ctx || (ctx.table || []).includes(x.table)));
  // a row of cards picked one by one (x.picks, Ticket to Ride: the points of each destination ticket) — a list of numbers;
  // it brings their sum (minus: taken away), and in a tie its count may compare (x.tieCount: the most tickets complete)
  //   x.unit: the counting word of what is picked, [one, few, many] (Четыре хвоста: the sides of travelling rabbits); cards by default
  BH.endPicked = (x, d) => (Array.isArray(d && d[x.id]) ? d[x.id].map(Number).filter(Number.isFinite) : []);
  // which control an endScore numeric row should use on a phone: 1-tap buttons for 0..5, stepper for 0..20, else number input
  BH.endControlOf = (x, fallbackMax) => {
    if (!x || x.check || x.picks) return x && x.check ? "check" : x && x.picks ? "picks" : "number";
    if (x.input) return x.input;
    const lo = x.min !== undefined ? x.min : 0, hi = x.max !== undefined ? x.max : fallbackMax;
    if (lo === 0 && Number.isInteger(hi) && hi >= 1 && hi <= 5) return "buttons";
    if (lo === 0 && Number.isInteger(hi) && hi > 5 && hi <= 20) return "stepper";
    return "number";
  };
  // how many cells a player fills in: the cards and the numbers (a tick or a list of picks is not a cell — it may stay empty)
  BH.endCells = (g, ctx) => (g.endScore ? g.endScore.rows + BH.endExtra(g, ctx).filter(x => !x.check && !x.picks).length : 0);
  // what a row brings: the number typed, or the game's rule applied to it
  // all: every player's sheet — a row of a majority (x.majority, Каркассон: the goods) brings its points to whoever has the
  // most of it (equal — to each), so it compares with the others
  BH.endRowPoints = (g, x, d, all) => {
    const get = id => { const n = intOrNull(d && d[id]); return Number.isFinite(n) ? n : 0; };
    if (x.majority) {
      const mine = get(x.id), others = Object.values(all || {}).map(s => { const n = intOrNull(s && s[x.id]); return Number.isFinite(n) ? n : 0; });
      const top = Math.max(mine, ...others);
      // x.strict: only the one who has more (equal — nobody; Индустрия: Дуэль, the anchors of the Baltic)
      if (x.strict && others.filter(n => n === top).length > 1) return 0;
      return mine > 0 && mine >= top ? x.majority : 0;
    }
    if (x.picks) { const sum = BH.endPicked(x, d).reduce((a, b) => a + b, 0); return x.minus ? -sum : sum; }
    const v = get(x.id);
    // a row for information only (Саграда alone: the points of the Old Master) brings nothing to the total
    if (x.info) return 0;
    return x.points ? x.points(v, get) : v;
  };
  BH.endTotal = (g, d, ctx, all) => {
    const e = g.endScore; if (!e || !d) return 0;
    const cards = (d.cards || []).slice(0, e.rows).reduce((a, v) => a + (Number.isFinite(intOrNull(v)) ? intOrNull(v) : 0), 0);
    return BH.endExtra(g, ctx).reduce((a, x) => a + BH.endRowPoints(g, x, d, all), cards);
  };
  // what in a sheet breaks the rules: fame is a whole number from 0; the tie-breaker within its range
  BH.endProblems = (g, d, o, ctx) => {
    const e = g.endScore, out = []; if (!e || !d) return out;
    const bad = (v, lo, hi) => { const n = intOrNull(v); return n !== null && (!Number.isInteger(n) || n < lo || n > hi); };
    (d.cards || []).slice(0, e.rows).forEach((v, i) => { if (bad(v, 0, e.max)) out.push(`${e.rowLabel(i + 1)} — целое число от 0 до ${e.max}`); });
    for (const x of BH.endExtra(g, ctx)) {
      const lo = x.min !== undefined ? x.min : 0, hi = x.max !== undefined ? x.max : e.max;
      if (!x.check && !x.picks && bad(d[x.id], lo, hi)) out.push(`${x.label} — целое число от ${lo} до ${hi}`);
    }
    const t = intOrNull(d.tie);
    const tmin = o && o.partial ? (e.tie && e.tie.partialMin !== undefined ? e.tie.partialMin : 1) : e.tie && e.tie.min, tmax = e.tie && (o && o.partial && e.tie.partialMax ? e.tie.partialMax : e.tie.max);
    if (e.tie && t !== null && (!Number.isInteger(t) || t < tmin || t > tmax)) out.push(`«${e.tie.label}» — число от ${tmin} до ${tmax}`);
    return out;
  };
  BH.endFilled = (g, d, ctx) => {
    const e = g.endScore; if (!e || !d) return 0;
    return (d.cards || []).slice(0, e.rows).concat(BH.endExtra(g, ctx).filter(x => !x.check && !x.picks).map(x => d[x.id])).filter(v => intOrNull(v) !== null).length;
  };
  // who won: the most fame; equal fame — the tie-breaker: the lowest value (Faraway: the lowest card number), or the highest
  // with tie.high (Iki: the most firefighting power). tieOpen: the players still tied for lack of the value, so the app can
  // ask for it. Still equal and the game decides it by a stack (Iki: whose marker lies higher on the shared space) —
  // stackOpen asks who that is; the answer is kept in the sheet as stack: 1
  BH.endWinners = (g, players, sheets, ctx) => {
    const tot = Object.fromEntries(players.map(id => [id, BH.endTotal(g, sheets[id], ctx, sheets)]));
    const best = Math.max(...players.map(id => tot[id]));
    let top = players.filter(id => tot[id] === best);
    const e = g.endScore || {}, tie = e.tie;
    // one player against a number (Саграда alone: more points than the Old Master, p. 7): a row holds that number;
    // not typed yet — the player stands as the winner, the note asks for it
    if (e.solo && players.length === 1 && (!ctx || ctx.players === 1)) {
      const rival = intOrNull(sheets[players[0]] && sheets[players[0]][e.solo.row]);
      if (rival === null) return { winners: [], totals: tot, tieOpen: [], solo: { rival: null } };
      const won = tot[players[0]] > rival;
      return { winners: won ? top : [], totals: tot, tieOpen: [], solo: { rival, won } };
    }
    // equal points and the book's chain of rows (Саграда, p. 6: the private objective, then the favor tokens), the most
    // wins; still equal — the one whose first turn in the last round came later (needs the first player chosen)
    if (top.length > 1 && e.tieRows) {
      // decidedBy: the row that left one player, or "turn"; null — still equal (they share the victory)
      let decidedBy = null;
      for (const rid of e.tieRows) {
        const x = BH.endExtra(g, ctx).find(r => r.id === rid); if (!x) continue;
        // a row for information only (Ticket to Ride: how many routes are complete) compares the number typed
        const v = id => (x.tieCount && x.picks ? BH.endPicked(x, sheets[id]).length : x.info ? Number(intOrNull(sheets[id] && sheets[id][rid])) || 0 : BH.endRowPoints(g, x, sheets[id], sheets)), m = Math.max(...top.map(v));
        top = top.filter(id => v(id) === m);
        if (top.length === 1) { decidedBy = rid; break; }
      }
      // the last round played: a game stopped early counts its own last round (ctx.lastRound), a full one — the last of the game
      const order = top.length > 1 && e.tieLastTurn && ctx && ctx.turnOrder ? ctx.turnOrder(ctx.lastRound || (g.rounds && g.rounds.count) || 1) : null;
      if (order) { top = [top.reduce((a, b) => (order.indexOf(b) > order.indexOf(a) ? b : a))]; decidedBy = "turn"; }
      return { winners: top, totals: tot, tieOpen: [], byTie: true, decidedBy, shared: top.length > 1 };
    }
    if (top.length < 2 || !tie) return { winners: top, totals: tot, tieOpen: [] };
    const tv = id => intOrNull(sheets[id] && sheets[id].tie);
    const missing = top.filter(id => tv(id) === null);
    if (missing.length) return { winners: top, totals: tot, tieOpen: missing };
    const bestTie = (tie.high ? Math.max : Math.min)(...top.map(tv));
    top = top.filter(id => tv(id) === bestTie);
    if (top.length > 1 && tie.stack) {
      const up = top.filter(id => sheets[id] && Number(sheets[id].stack) === 1);
      if (up.length === 1) return { winners: up, totals: tot, tieOpen: [], byTie: true, byStack: true };
      return { winners: top, totals: tot, tieOpen: [], byTie: true, stackOpen: top };
    }
    return { winners: top, totals: tot, tieOpen: [], byTie: true };
  };

  /* ---------- round calculator: generic card picker, the game supplies groups and compute() ---------- */
  BH.emptySel = () => ({ picks: {}, flags: {} });
  // a group's cards may depend on the game (Кот в коробке: tricks 0–8, or 0–7 for five); a group may be for some games
  // only (when(ctx): no hypothesis for two) or shown only when it counts (visible(sel, ctx): the group of tokens — only when
  // the bonus is due). A group with single holds one choice: a tap on another card replaces it
  BH.calcItems = (grp, ctx) => (typeof grp.items === "function" ? grp.items(ctx || {}) : grp.items);
  BH.calcGroups = (g, ctx, sel) => ((g && g.calc && g.calc.groups) || []).filter(grp => (!grp.when || grp.when(ctx)) && (!grp.visible || grp.visible(sel || BH.emptySel(), ctx)));
  // how many cards of a limited kind are picked: groups with the same pool share one max
  // (Flip 7: With A Vengeance — the numbers and the special numbers, seven in all)
  BH.pickLimit = (g, picks, grp) => {
    const pool = grp.pool || grp.id, groups = g.calc.groups.filter(x => (x.pool || x.id) === pool);
    return { max: (groups.find(x => x.max) || {}).max || 0, count: groups.reduce((n, x) => n + ((picks || {})[x.id] || []).length, 0) };
  };

  BH.calcScore = (g, sel, ctx) => {
    if (!g.calc) return { score: 0, notes: [] };
    return g.calc.compute(sel || BH.emptySel(), ctx);
  };

  /* simple text search over a game's rules and questions (the base for asking by voice later) */
  const STOP = new Set("а в во и или к ко на над не ни о об от по под при про с со у за из до для что как ли же бы это если то там тут мне меня мой моя я ты он она мы вы они его её их можно нужно надо ли когда где какой какая какие сколько".split(" "));
  BH.stem = w => {
    w = w.toLowerCase().replace(/ё/g, "е");
    if (/^[0-9×x+]+$/.test(w)) return w;
    return w.length > 5 ? w.slice(0, Math.max(4, w.length - 2)) : w;
  };
  BH.tokens = text => String(text || "").toLowerCase().replace(/ё/g, "е").split(/[^a-zа-я0-9×÷+]+/i).filter(w => w && !STOP.has(w)).map(BH.stem);
  BH.searchRules = (g, query) => {
    const q = BH.tokens(query);
    if (!q.length) return [];
    const docs = [
      ...g.rules.map(r => ({ kind: "rule", id: r.id, title: r.title, text: r.body.replace(/<[^>]+>/g, " "), keys: r.keys || "", item: r })),
      ...g.faq.map((f, i) => ({ kind: "faq", id: "faq-" + i, title: f.q, text: f.a, keys: f.keys || "", item: f })),
    ];
    const out = [];
    for (const d of docs) {
      const title = BH.tokens(d.title + " " + d.keys), body = BH.tokens(d.text);
      let score = 0;
      for (const w of q) {
        if (title.some(t => t.startsWith(w) || w.startsWith(t))) score += 3;
        if (body.some(t => t.startsWith(w) || w.startsWith(t))) score += 1;
      }
      if (score) out.push(Object.assign({ score }, d));
    }
    return out.sort((a, b) => b.score - a.score);
  };
})();
