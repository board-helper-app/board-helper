/* «Весь текст помещается» — проверка в браузере (docs/ui.md).
   Как запустить: открыть приложение на ширине телефона (360, 375, 412 px), вставить этот файл в консоль,
   затем выполнить `await uiCheck()`. Скрипт обходит все экраны, вкладки, шаги формы и подготовки, лист
   раунда, диалог завершения и лист голосового вопроса. Возвращает список нарушений; пустой список — всё
   в порядке. Данные не меняются: листы и диалоги закрываются без сохранения, голосовой помощник
   подменяется только на время проверки и в сеть не ходит.
   Что считается нарушением:
   - элемент выходит за край экрана;
   - элемент вылезает из своей карточки (панель, строка, кнопка, чип…);
   - текст обрезан многоточием или по числу строк;
   - у текста скрыт хвост;
   - подсказка в пустом поле (placeholder) шире самого поля. */
(() => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const BOX = ".panel,.entry,.sheet,.sess-hero,.pl,.kpi,.item,.grow,.gcard,.pc-game,.setup-card,.cl-sec,.cl-row,.cl-first,.pl-pill,.sc-card,.rc-ev,.rc-row,.rc-or-card,.obj-c,.num-step,.stat-tile,.pick-row,.step,.note,.btn,.chip,.badge,.mi,.tile,.flag,.card-t,.seat,.pc-line";
  const SCROLLERS = ".hscroll,.scroll-x,.pick-list";
  // texts that may be cut on purpose: what a person typed and made very long is shortened in a row
  const allowCut = el => el.closest(".mi") || el.closest(".back") || (el.matches(".ell") && el.closest(".sheet-next"));

  function scan(where) {
    const vw = document.documentElement.clientWidth, out = [];
    const roots = [document.querySelector("main"), document.getElementById("overlay-root"), document.querySelector(".topbar")].filter(Boolean);
    for (const root of roots) for (const el of root.querySelectorAll("*")) {
      if (el.closest("svg") || el.closest("[hidden]")) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const inScroller = el.closest(SCROLLERS);
      const txt = (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 70);
      const name = typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).join(".") : el.tagName.toLowerCase();
      let why = "";
      if (!inScroller && (r.right > vw + 1 || r.left < -1)) why = "за краем экрана";
      else if (cs.textOverflow === "ellipsis" && el.scrollWidth > el.clientWidth + 1) why = allowCut(el) ? "" : "обрезано многоточием";
      else if (cs.webkitLineClamp && cs.webkitLineClamp !== "none" && el.scrollHeight > el.clientHeight + 2) why = "обрезано по строкам";
      else if (!el.children.length && txt && /hidden|clip/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1) why = allowCut(el) ? "" : "хвост текста скрыт";
      else {
        const box = el.parentElement && el.parentElement.closest(BOX);
        if (box && !(inScroller && box.contains(inScroller))) {
          const b = box.getBoundingClientRect();
          if (r.right > b.right + 1.5 || r.left < b.left - 1.5) why = "вылезает из " + (typeof box.className === "string" ? "." + box.className.trim().split(/\s+/)[0] : box.tagName);
        }
      }
      // a line icon (24×24) must be drawn by its own style: not black-filled, and icon-sized
      if (!why && el.tagName === "svg" && el.getAttribute("viewBox") === "0 0 24 24" && !el.closest(".art,.cover,.rule-img,.wheel")) {
        const sh = el.querySelector("path,circle,rect"), ss = sh && getComputedStyle(sh);
        if (r.width > 34 || r.height > 34) why = "значок слишком большой";
        else if (ss && ss.fill === "rgb(0, 0, 0)" && ss.stroke === "none") why = "значок без цвета — залит чёрным";
        if (why) { out.push(`${where} — ${why}: в «${(el.parentElement.textContent || "").trim().slice(0, 40)}»`); continue; }
      }
      if (!why && el.matches("input:not([type=checkbox]):not([type=radio]),textarea") && el.placeholder && !el.value) {
        const ps = getComputedStyle(el, "::placeholder"), room = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - (el.type === "search" ? 20 : 0);
        ctx.font = `${ps.fontStyle} ${ps.fontWeight} ${ps.fontSize} ${ps.fontFamily}`;
        if (ctx.measureText(el.placeholder).width > room - (el.type === "number" ? 6 : 0)) why = "подсказка в поле не помещается";
        if (why) { out.push(`${where} — ${why}: ${name} «${el.placeholder}»`); continue; }
      }
      if (why) out.push(`${where} — ${why}: ${name} «${txt}»`);
    }
    return out;
  }
  const ctx = document.createElement("canvas").getContext("2d");
  async function visit(hash) { location.hash = hash; await wait(450); window.scrollTo(0, 0); }
  async function withTabs(where) {
    const keys = [...document.querySelectorAll('[data-act="pc-tab"],[data-act="gc-tab"],[data-act="pl-tab"],[data-act="play-tab"],[data-act="done-tab"],[data-act="stats-tab"]')].map(b => [b.dataset.act, b.dataset.tab]);
    if (!keys.length) return scan(where);
    const out = [];
    for (const [act, tab] of keys) { const b = document.querySelector(`[data-act="${act}"][data-tab="${tab}"]`); if (b) { b.click(); await wait(300); } out.push(...scan(`${where} [${tab}]`)); }
    return out;
  }
  async function closeOverlay() { if (document.querySelector("#overlay-root .overlay")) { history.back(); await wait(350); } }

  window.uiCheck = async () => {
    const errors = [], onErr = e => errors.push((e.error && e.error.message) || e.message || String(e.reason || e));
    const origErr = console.error; console.error = (...a) => { errors.push(a.map(x => (x && x.message) || String(x)).join(" ")); origErr.apply(console, a); };
    window.addEventListener("error", onErr); window.addEventListener("unhandledrejection", onErr);
    const S = BH.state, out = [], vw = document.documentElement.clientWidth;
    const routes = ["#/", "#/games", "#/sessions", "#/menu", "#/players", "#/places", "#/stats", "#/settings/sync", "#/settings/voice", "#/settings/theme", "#/settings/chances", "#/settings/backup"];
    for (const g of BH.games) routes.push("#/games/" + g.id);
    for (const p of S.players) routes.push("#/players/" + p.id);
    for (const p of S.places) routes.push("#/places/" + p.id);
    for (const s of S.sessions) { routes.push("#/s/" + s.id, "#/s/" + s.id + "/edit"); if (s.status !== "finished") routes.push("#/s/" + s.id + "/rules"); }
    for (const r of routes) { await visit(r); out.push(...await withTabs(r)); }
    // the new game form, every step open
    await visit("#/new");
    for (const st of [...document.querySelectorAll('[data-act="draft-step"]')].map(b => b.dataset.step)) {
      const b = document.querySelector(`[data-act="draft-step"][data-step="${st}"]`);
      if (b && b.getAttribute("aria-expanded") !== "true") { b.click(); await wait(250); }
      out.push(...scan(`#/new [${st}]`));
    }
    // a cooperative game recorded afterwards: its result step with the score (the form is left without saving)
    if (BH.games.some(g => g.scoring && g.scoring.type === "coop") && S.players.length >= 3) {
      await visit("#/new");
      const gb = document.querySelector('[data-act="pick-game"][data-id="thegang"]'); if (gb) { gb.click(); await wait(250); }
      const ds = document.querySelector('[data-act="draft-step"][data-step="date"]'); if (ds && ds.getAttribute("aria-expanded") !== "true") { ds.click(); await wait(250); }
      const din = document.querySelector('main input[type="datetime-local"]'); if (din) { din.value = "2026-01-10T19:00"; din.dispatchEvent(new Event("input", { bubbles: true })); din.dispatchEvent(new Event("change", { bubbles: true })); await wait(300); }
      const ps = document.querySelector('[data-act="draft-step"][data-step="players"]'); if (ps && ps.getAttribute("aria-expanded") !== "true") { ps.click(); await wait(250); }
      for (const b of [...document.querySelectorAll('[data-act="toggle-player"]')].slice(0, 3)) if (b.getAttribute("aria-pressed") !== "true") { b.click(); await wait(150); }
      const rs = document.querySelector('[data-act="draft-step"][data-step="result"]'); if (rs && rs.getAttribute("aria-expanded") !== "true") { rs.click(); await wait(250); }
      const t3 = document.querySelector('[data-act="draft-tally"][data-k="ok"][data-v="3"]'); if (t3) { t3.click(); await wait(250); }
      out.push(...scan("#/new [сыгранная кооперативная партия]"));
    }
    // setup: every step and the checklist view (with one preview dialog)
    for (const s of S.sessions.filter(x => x.status === "setup")) {
      await visit("#/s/" + s.id + "/setup");
      const toSteps = document.querySelector('[data-act="setup-view"][data-v="steps"]');
      if (toSteps && toSteps.getAttribute("aria-selected") !== "true") { toSteps.click(); await wait(300); }
      const n = document.querySelectorAll(".setup-dots button").length;
      for (let k = 0; k < n; k++) { document.querySelector(`.setup-dots [data-i="${k}"]`).click(); await wait(300); out.push(...scan(`#/s/${s.id}/setup [шаг ${k + 1}]`)); }
      const toList = document.querySelector('[data-act="setup-view"][data-v="list"]');
      if (toList) {
        toList.click(); await wait(300);
        out.push(...scan(`#/s/${s.id}/setup [список]`));
        const pic = document.querySelector('[data-act="setup-preview"]');
        if (pic) { pic.click(); await wait(300); out.push(...scan(`#/s/${s.id}/setup [схема]`)); await closeOverlay(); }
      }
    }
    // the wheel, and the name once chosen: the buttons are seen without scrolling, with room to spare
    // (the first player is taken off only in memory for a moment, nothing is saved)
    const seen = where => { for (const b of document.querySelectorAll(".wheel-bar .btn")) if (b.getBoundingClientRect().bottom > window.innerHeight - 12) out.push(`${where} — кнопка «${b.innerText.trim()}» у самого края экрана или ниже`); };
    for (const s of S.sessions.filter(x => x.status === "first" || (x.status === "playing" && !x.rounds.length && BH.game(x.gameId).first))) {
      const was = s.first;
      try {
        s.first = null; await visit("#/s/" + s.id + "/first"); await wait(150);
        out.push(...scan(`#/s/${s.id}/first [колесо]`)); seen(`#/s/${s.id}/first [колесо]`);
      } finally { s.first = was; }
      if (was) { await visit("#/"); await visit("#/s/" + s.id + "/first"); await wait(150); out.push(...scan(`#/s/${s.id}/first [выбран]`)); seen(`#/s/${s.id}/first [выбран]`); }
    }
    // running games: the round sheet with the cards of each player, editing a round, the finish dialog, a voice answer
    const V = BH.voice, keep = { ready: V.ready, canListen: V.canListen, speaks: V.speaks, ask: V.ask };
    try {
      V.ready = () => true; V.canListen = false; V.speaks = () => false;
      V.ask = async () => ({ answer: "Да, можно. Остановившийся игрок не защищён: его карты остаются в раунде, и на него можно сыграть любое действие, кроме тех, что требуют активного игрока.", quote: "Карты остановившегося игрока остаются в раунде до самого конца, и их всё ещё можно украсть, поменять или сбросить.", page: "11–12", ref: (BH.game(S.sessions[0] && S.sessions[0].gameId) || BH.games[0]).rules[0].id, found: true });
      for (const s of S.sessions.filter(x => x.status === "playing")) {
        await visit("#/s/" + s.id + "/play");
        // round view toggle («По этапам / Памятка») and stage preview dialog when present
        const rvCard = document.querySelector('[data-act="round-view"][data-v="card"]');
        if (rvCard) {
          rvCard.click(); await wait(250);
          out.push(...scan(`${s.id} [памятка раунда]`));
          const sp = document.querySelector('[data-act="stage-preview"]');
          if (sp) { sp.click(); await wait(250); out.push(...scan(`${s.id} [схема этапа]`)); await closeOverlay(); }
          const rvSt = document.querySelector('[data-act="round-view"][data-v="stages"]');
          if (rvSt) { rvSt.click(); await wait(250); out.push(...scan(`${s.id} [по этапам]`)); }
        }
        // a cooperative game: the choice of a card, the finish dialog — looked at only, nothing is pressed in them
        if (document.querySelector('[data-act="heist"]')) {
          const ho = document.querySelector('[data-act="hc-open"]'); if (ho) { ho.click(); await wait(300); out.push(...scan(`${s.id} [карта ограбления]`)); await closeOverlay(); }
          const cp = document.querySelector('[data-act="coop-pick"]'); if (cp) { cp.click(); await wait(300); out.push(...scan(`${s.id} [выбор карты]`)); await closeOverlay(); }
          // the heist step by step: every step, then the showdown check filled in — the step is put back afterwards
          const was = (s.coop && s.coop.step) || 0, steps = document.querySelectorAll('.hs-strip [data-act="heist-step"]').length;
          for (let i = 0; i < steps; i++) { const b = document.querySelector(`.hs-strip [data-i="${i}"]`); if (b) { b.click(); await wait(250); out.push(...scan(`${s.id} [шаг ограбления ${i + 1}]`)); } }
          const sc = document.querySelector('[data-act="show-check"]');
          if (sc) {
            sc.click(); await wait(300); out.push(...scan(`${s.id} [проверка вскрытия, пусто]`));
            // step by step: the table, then each hand — whose chip, what the scans named, the cards; a scan at every step
            const deck = ["As", "Kd", "Qh", "Jc", "9s", "2h", "3d", "4c", "5s", "6h", "7d", "8c", "Th", "2s", "3h", "4d", "5c", "6s", "7h", "8d", "9c", "Ts", "2d", "3c", "4s", "5h"];
            let di = 0;
            for (let guard = 0; guard < 60; guard++) {
              if (document.querySelector('.overlay [data-act="show-record"]')) break;
              const who = document.querySelector('.overlay [data-act="show-who"][aria-pressed="false"]'), noneWho = !document.querySelector('.overlay [data-act="show-who"][aria-pressed="true"]');
              if (who && noneWho) { who.click(); await wait(80); out.push(...scan(`${s.id} [проверка вскрытия, рука]`)); continue; }
              const ms = document.querySelector('.overlay [data-act="show-muscle"]'); if (ms && !document.querySelector('.overlay [data-act="show-muscle"][aria-pressed="true"]')) { ms.click(); await wait(80); continue; }
              let asked = false;
              for (const k of ["show-retina", "show-finger"]) if (document.querySelector(`.overlay [data-act="${k}"]`) && !document.querySelector(`.overlay [data-act="${k}"][aria-pressed="true"]`)) { document.querySelector(`.overlay [data-act="${k}"]`).click(); await wait(80); asked = true; }
              if (asked) continue;
              if (!document.querySelector('.overlay .sc-slot[aria-pressed="true"]') || di >= deck.length) break;
              const c = deck[di++];
              document.querySelector(`.overlay [data-act="show-rank"][data-v="${c[0]}"]`).click(); await wait(50);
              const su = document.querySelector(`.overlay [data-act="show-suit"][data-v="${c[1]}"]`); if (su && !su.disabled) { su.click(); await wait(50); }
            }
            out.push(...scan(`${s.id} [проверка вскрытия, итог]`));
            await closeOverlay();
          }
          { const b = document.querySelector(`.hs-strip [data-i="${was}"]`); if (b) { b.click(); await wait(200); } }
          const fm = document.querySelector('[data-act="finish-menu"]'); if (fm) { fm.click(); await wait(300); out.push(...scan(`${s.id} [завершить]`)); await closeOverlay(); }
          continue;
        }
        // one mini-game (Dobble): the result sheet with every count equal (a tie: who won the duel) — looked at only, nothing is saved
        if (document.querySelector('[data-act="one-open"]')) {
          // the tiles or mini-games of the game: one of them opened
          const ct = document.querySelector('[data-act="play-tab"][data-tab="cards"]'); if (ct) { ct.click(); await wait(300); out.push(...scan(`${s.id} [вкладка карт]`)); }
          const mc = document.querySelector('[data-act="mc-open"]'); if (mc) { mc.click(); await wait(300); out.push(...scan(`${s.id} [карта]`)); await closeOverlay(); }
          document.querySelector('[data-act="one-open"]').click(); await wait(300);
          const mini = document.querySelector('.overlay [data-act="one-mini"]'); if (mini) { mini.click(); await wait(300); }
          const fill = async (vals, where) => { [...document.querySelectorAll('.overlay [data-act="one-count"]')].forEach((inp, i) => { inp.value = String(vals[i % vals.length]); inp.dispatchEvent(new Event("input", { bubbles: true })); }); await wait(200); out.push(...scan(`${s.id} [${where}]`)); };
          await fill([12], "итог, поровну");
          // one goal and no mini-games (Jackal): a shared win, then one winner, then more coins than the game has
          if (!mini) { await fill([6, 6, 2, 1], "итог, общая победа"); await fill([5, 7, 3, 1], "итог, один победитель"); await fill([9, 9, 9, 9], "итог, больше чем в игре"); }
          await closeOverlay();
          const fm = document.querySelector('[data-act="finish-menu"]'); if (fm) { fm.click(); await wait(300); out.push(...scan(`${s.id} [завершить]`)); await closeOverlay(); }
          continue;
        }
        // a race (Coconuts): the end dialog, then the count of coconuts with a tie — looked at only, nothing is saved
        if (BH.isRace && BH.isRace(BH.game(s.gameId))) {
          const ct = document.querySelector('[data-act="play-tab"][data-tab="cards"]'); if (ct) { ct.click(); await wait(300); }
          const mc = document.querySelector('[data-act="mc-open"]'); if (mc) { mc.click(); await wait(300); out.push(...scan(`${s.id} [волшебная карта]`)); await closeOverlay(); }
          document.querySelector('[data-act="finish-menu"]').click(); await wait(300); out.push(...scan(`${s.id} [кто собрал пирамиду]`));
          const cnt = document.querySelector('[data-act="dlg"][data-i="0"]'); if (cnt) { cnt.click(); await wait(350); }
          for (const inp of document.querySelectorAll('.overlay [data-act="race-count"]')) { inp.value = "7"; inp.dispatchEvent(new Event("input", { bubbles: true })); }
          await wait(200); out.push(...scan(`${s.id} [кокосы кончились, поровну]`));
          await closeOverlay();
          continue;
        }
        // a game scored at the end: its score sheet, reached from «Завершить»
        if (!document.querySelector('[data-act="new-round"]')) {
          const fm = document.querySelector('[data-act="finish-menu"]'); if (fm) { fm.click(); await wait(300); out.push(...scan(`${s.id} [завершить]`)); }
          const go = document.querySelector('[data-act="dlg"][data-i="0"]'); if (go) { go.click(); await wait(350); }
          const eh = document.querySelector('.overlay [data-act="end-help"]');
          if (eh) { eh.click(); await wait(200); out.push(...scan(`${s.id} [подсчёт, как считать]`)); const eh2 = document.querySelector('.overlay [data-act="end-help"]'); if (eh2) { eh2.click(); await wait(150); } }
          const ids = [...document.querySelectorAll('.overlay [data-act="end-entry"][data-p]')].map(x => x.dataset.p);
          for (const id of [...new Set(ids)]) { const e = document.querySelector(`.overlay [data-act="end-entry"][data-p="${id}"]`); if (e && e.getAttribute("aria-expanded") !== "true") { e.click(); await wait(250); } out.push(...scan(`${s.id} [подсчёт славы, ${id}]`)); }
          await closeOverlay();
          continue;
        }
        document.querySelector('[data-act="new-round"]').click(); await wait(350);
        const ids = [...document.querySelectorAll('.overlay [data-act="open-entry"][data-p]')].map(x => x.dataset.p).filter(Boolean);
        out.push(...scan(`${s.id} [лист раунда]`));
        for (const id of [...new Set(ids)]) { const e = document.querySelector(`.overlay [data-act="open-entry"][data-p="${id}"]`); if (e) { e.click(); await wait(250); } out.push(...scan(`${s.id} [лист раунда, карты ${id}]`)); }
        // a bust on the open entry: the cards hide, the note shows (the sheet is closed without saving)
        const bf = document.querySelector('.overlay .entry.open [data-act="flag"][data-f="bust"]');
        if (bf) { bf.click(); await wait(250); out.push(...scan(`${s.id} [лист раунда, перебор]`)); }
        await closeOverlay();
        const rt = document.querySelector('[data-act="play-tab"][data-tab="rounds"]'); if (rt) { rt.click(); await wait(300); }
        if (s.rounds.length) { const row = document.querySelector('[data-act="edit-round"]'); if (row) { row.click(); await wait(350); out.push(...scan(`${s.id} [исправить раунд]`)); await closeOverlay(); } }
        document.querySelector('[data-act="finish-menu"]').click(); await wait(300); out.push(...scan(`${s.id} [завершить]`)); await closeOverlay();
        document.querySelector('[data-act="ask-open"]').click(); await wait(350);
        const inp = document.querySelector('.overlay input[name=q]');
        if (inp) { inp.value = "Можно ли украсть карту у того, кто уже остановился и не берёт карты?"; inp.closest("form").requestSubmit(); await wait(500); const d = document.querySelector(".overlay details"); if (d) d.open = true; await wait(100); out.push(...scan(`${s.id} [голосовой ответ]`)); }
        await closeOverlay();
      }
    } finally { Object.assign(V, keep); }
    window.removeEventListener("error", onErr); window.removeEventListener("unhandledrejection", onErr); console.error = origErr;
    for (const e of errors) out.push("ошибка в коде: " + e);
    return [...new Set(out)].map(x => `${vw}px · ${x}`);
  };
})();
