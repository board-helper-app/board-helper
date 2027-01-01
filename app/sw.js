// Offline cache for the phone version: the app's own files only.
// Service workers run only over HTTPS (or on localhost), so offline mode needs the app hosted on HTTPS.
// The app opens from the cache at once. A new version (a new CACHE name) is downloaded in the
// background when the phone checks sw.js, and the page reloads into it (app.js, "controllerchange").
// Code (scripts, styles, fonts) goes to the cache of the version; pictures go to one lasting cache,
// and after an update only the pictures whose content changed are downloaded (art-sums.json,
// made by scripts/art-sums.js when the site is published).
const CACHE = "nastolki-v218";
const FONTS = ["onest-cyrillic-400", "onest-latin-400", "onest-cyrillic-500", "onest-latin-500", "onest-cyrillic-600", "onest-latin-600",
  "onest-cyrillic-700", "onest-latin-700", "unbounded-cyrillic-600", "unbounded-latin-600", "unbounded-cyrillic-700", "unbounded-latin-700"]
  .map(f => `fonts/${f}-normal.woff2`);
const DOBBLE_ART = ["shuffle","common-symbol","simultaneous","choose-mini-game","tower","well","potato","gift","triplets-grid","triplets-take-refill","duel","series-winner","cover"].map(name => `games/dobble-art/${name}.webp`);
const RIBBIT_ART = ["start","secret-colors","open-colors","shuffle-deal","colored-cards","rainbow-cards","last-cards","first-player","card-plus","card-double","card-minus","card-any-plus","card-any-minus","card-last","card-last-double","join-stack","split-stack","finish","draw","cover"].map(name => `games/ribbit-art/${name}.webp`);
const TOYBATTLE_ART = ["terrain","medals","troops","first","turn","connection","placement","effects","region","medal-victory","hq","plain","troop-kwak","troop-skully","troop-capn","troop-jumbo","troop-hook","troop-xb42","troop-star","troop-roxy","base-castle","base-pool","base-clouds","base-volcano","base-cemetery","base-sea","base-station","base-front","components","hqs","cover"].map(name => `games/toybattle-art/${name}.webp`);
const THEGANG_ART = ["vaults","shuffle-deal","chips","silence","preflop","flop","turn","river","best-five","showdown","result","goal","advanced","next-heist","pro","master","challenge-1","challenge-2","challenge-3","challenge-4","challenge-5","challenge-6","challenge-7","challenge-8","challenge-9","challenge-10","specialist-1","specialist-2","specialist-3","specialist-4","specialist-5","specialist-6","specialist-7","specialist-8","specialist-9","specialist-10","aid-gameplay","aid-ranking","materials","ranking","values","cover"].map(name => `games/thegang-art/${name}.webp`);
const JACKAL_ART = ["crews","shuffle","islands-remove","bank","explore","carry-coin","combat","ship-move","first","ships","swim","end","bottle","abilities","teams","expansions","tile-coins","tile-bottles","tile-missionary","tile-friday","tile-gunn","tile-cart","tile-turtle","tile-arrow","tile-ice","tile-trampoline","tile-dice","tile-croc","tile-balloon","tile-plane","tile-horse","tile-gun","tile-tangled","tile-wheel","tile-cave","tile-maze","tile-pit","tile-keg","tile-fort","tile-shrine","tile-jungle","tile-palm","tile-cannibal","tile-caramba","tile-musket","tile-quake","tile-lighthouse","tile-smoke","tile-spyglass","tile-tide","tile-empty","island-1","island-2","island-3","setup-original","cover","shuffle-expansions"].map(name => `games/jackal-art/${name}.webp`);
const BIGWALK_ART = ["shuffle","start","coins","dice","portal","gum","finish","mine","tile-good","tile-bad","tile-shop","tile-portal","tile-tadam","tile-colors","tile-gum","tile-safe","tile-mine","tile-bike","tile-luck","tile-spread","tile-tornado","tile-tribute","tile-fight","tile-nooo","tile-cross","deck-slots","tadam-original","abilities","cover"].map(name => `games/bigwalk-art/${name}.webp`);
const CHEESE_ART = ["shuffle","pantry","discard-space","match","peek","take-discard","refill","third-trap","tile-h1","tile-h2","tile-h3","tile-h4","tile-h5","tile-h6","cover"].map(name => `games/cheese-art/${name}.webp`);
const DRAGONS_ART = ["board","start","stacks","goals","flip","fly","fly-fwd","finish","end","end-stacks","score","tie","cover"].map(name => `games/dragons-art/${name}.webp`);
const READYSETBET_ART = ["board","track","tokens","cards","supply","roll","bonus","bet","redline","places","tie","payout","vip","dealer","tile-places","tile-bonus","tile-board","tile-cards","tile-exotic","tile-tie","ic-token","ic-dice","ic-vip","ic-money"].map(name => `games/readysetbet-art/${name}.webp`);
const DIXIT_ART = ["setup","tell","give","table","vote","score","next","end","three"].map(name => `games/dixit-art/${name}.webp`);
const KINGOF12_ART = ["set","cancel","value","die","compare","roundend","points","win","ic-crystal","ic-grey","ic-token"].map(name => `games/kingof12-art/${name}.webp`);
const INDUSTRYDUEL_ART = ["setup","colors","deck","auction","results","path","here","effects","modern","production","alps","baltic","transc","victoria","newengland","ic-coal","ic-metal","ic-oil","ic-tech","ic-money","ic-modern"].map(name => `games/industryduel-art/${name}.webp`);
const FOURTAILS_ART = ["egg","egg2","duel","turn","cards","friend","hedgehog","traveler","bandage","deadend","cross","head","coconut","tile-cards","tile-bandage","tile-cross","tile-friend","tile-hedgehog","tile-traveler","tile-head","tile-coconut","ic-egg","ic-bandage","ic-head"].map(name => `games/fourtails-art/${name}.webp`);
const TIWANAKU_ART = ["setup","board","move","wheel","diversity","crops","regions","separation","offering","end","automa","ic-kechua","ic-wheel","ic-offering","ic-terrain"].map(name => `games/tiwanaku-art/${name}.webp`);
const SQUARE_COVERS = ["dixit","kingof12","industryduel","fourtails","tiwanaku","readysetbet","azul","marrakech","coffeerush","carcassonne","slywolf","ttreurope","zoollywood","sagrada","sixes","korova","doodledash","cerberus","thunderroad","outfoxed","toyshop","catinbox","splendorduel","iki","taco","fastrack","hotstreak","quoridor","dragons","cheese","bigwalk","jackal","thegang","toybattle","ribbit","dobble","faraway","flip7","flip7v","zoo","goldfever","coconuts","crokinole"].map(id => `games/covers/${id}.webp`);
const HOTSTREAK_ART = ["roles","track","tickets","deck","hand","shuffle","draft","ticket","go","moves","fall","swerve","collide","green","fold","podium","payout","double","big","two","next","big-deck"].map(name => `games/hotstreak-art/${name}.webp`);
const QUORIDOR_ART = ["start2","start4","move","around","fence","open","jump","side","side-one","goal","jump4","turn"].map(name => `games/quoridor-art/${name}.webp`);
const TACO_ART = ["shuffle","deal","words","turn","match","slap","empty","end","specials","tile-gorilla","tile-groundhog","tile-narwhal"].map(name => `games/taco-art/${name}.webp`);
const FASTRACK_ART = ["board","shoot","simultaneous","slot","over","out","round","win"].map(name => `games/fastrack-art/${name}.webp`);
const IKI_ART = ["board","tokens","buildings","cards","supply","player","markers","start","ikizama","hire","move","payday","fire","newyear","scoring","duel","city","river","persons","newchars","boats","bridge","trade","elder","ic-mon","ic-rice","ic-sandals","ic-wood","ic-koban","ic-oyakata","ic-ikizama","ic-kobun","ic-fireproof","ic-iki","ic-trading"].map(name => `games/iki-art/${name}.webp`);
const SPLENDORDUEL_ART = ["decks","pyramid","board","scrolls","second","privilege","refill","take","reserve","buy","crowns","victory","tile-again","tile-copy","tile-token","tile-scroll","tile-steal","limit","scroll-gift","mandatory"].map(name => `games/splendorduel-art/${name}.webp`);
const OUTFOXED_ART = ["board","suspects","decoder","tokens","dice","reroll","move","eyes","clue","clue-green","clue-red","return","goal","fail","variant","end"].map(name => `games/outfoxed-art/${name}.webp`);
const KOROVA_ART = ["shuffle","deal","setup-rows","reveal","rows","sixth","lowest","base","heads","end","tactic"].map(name => `games/korova-art/${name}.webp`);
const CARCASSONNE_ART = ["start","meeples","place","roles","road","city","cloister","majority","fields","final","river","abbot","inns","big","goods","builder","pig","flyer","messenger","ferry","gold","magic","robbers","circles"].map(name => `games/carcassonne-art/${name}.webp`);
const COFFEERUSH_ART = ["setup","first","board","move","hurry","cups","order","seasonal","neworders","shift","cafe","upgrades","score","duo","tile-pawns","tile-diag","tile-corners","tile-toppings","tile-hurry","tile-seasonal"].map(name => `games/coffeerush-art/${name}.webp`);
const MARRAKECH_ART = ["setup","turn","move","pay","place","cover","score","duo"].map(name => `games/marrakech-art/${name}.webp`);
const AZUL_ART = ["board","factories","bag","center","setup","take","pattern","floor","wall","points","bonus","grey"].map(name => `games/azul-art/${name}.webp`);
const SLYWOLF_ART = ["code","sheep","wolves","track","bag","feel","chain","translator","notebook","circle","end"].map(name => `games/slywolf-art/${name}.webp`);
const TTREUROPE_ART = ["setup","tickets","cards","route","points","double","ferry","tunnel","station","express","score"].map(name => `games/ttreurope-art/${name}.webp`);
const ZOOLLYWOOD_ART = ["board","sets","scene","deck","landing","hatch","move","rival","wrap","obstacles","seagull","emperor","nest","storm","tent","team","win","seal","river","hole","freeze","radiation","algae","flare","krill","tile-seagull","tile-emperor","tile-obstacles","tile-nest","tile-storm","tile-tent","tile-seal","tile-river","tile-hole","tile-freeze","tile-radiation","tile-algae","tile-flare","tile-krill"].map(name => `games/zoollywood-art/${name}.webp`);
const SAGRADA_ART = ["frame","window","private","table","bag","reserve","draft","place","cells","golden","tools","roundend","score","solo"].map(name => `games/sagrada-art/${name}.webp`);
const SIXES_ART = ["sheet","decks","levels","rounds","card","write","owls","larks","blitz","answers","bonus","vote","end"].map(name => `games/sixes-art/${name}.webp`);
const DOODLEDASH_ART = ["stack","card","boards","tokens","center","center3","choose","draw","stop","guess","guess3","forbidden","score","next"].map(name => `games/doodledash-art/${name}.webp`);
const CERBERUS_ART = ["board","difficulty","heroes","rage","hunt","captured","side","actioncard","cards","targets","boats","peek","finalboard","circles","places1","places2","effects","tile-start","tile-effects","tile-finish","tile-steps","tile-ledge","tile-ropeway","tile-lift","tile-bridge","tile-portal"].map(name => `games/cerberus-art/${name}.webp`);
const THUNDERROAD_ART = ["board","hazards","tokens","crew","first","dash","commands","arc","terrain","hazardtypes","slam","shoot","damage","newtile","finish","chopper","tile-commands","tile-shoot","tile-first","tile-terrain","tile-hazards-drop","tile-hazards-stay","tile-dmg-skid","tile-dmg-ricochet","tile-dmg-stunt","ic-move"].map(name => `games/thunderroad-art/${name}.webp`);
const TOYSHOP_ART = ["start","setup","register","deck","types","place","noplace","shop","coins","nocoins","counter","next","collection","majority","tie","final"].map(name => `games/toyshop-art/${name}.webp`);
const CATINBOX_ART = ["deck","board","research","observe","hypothesis","hypothesis3","declare","red","offcolor","trick","paradox","bonus","first","two"].map(name => `games/catinbox-art/${name}.webp`);
const SHELL = [...SQUARE_COVERS, ...DIXIT_ART, ...KINGOF12_ART, ...INDUSTRYDUEL_ART, ...FOURTAILS_ART, ...TIWANAKU_ART, ...READYSETBET_ART, ...TACO_ART, ...FASTRACK_ART, ...IKI_ART, ...SPLENDORDUEL_ART, ...CATINBOX_ART, ...TOYSHOP_ART, ...OUTFOXED_ART, ...THUNDERROAD_ART, ...CERBERUS_ART, ...DOODLEDASH_ART, ...KOROVA_ART, ...SIXES_ART, ...SAGRADA_ART, ...ZOOLLYWOOD_ART, ...TTREUROPE_ART, ...SLYWOLF_ART, ...CARCASSONNE_ART, ...COFFEERUSH_ART, ...MARRAKECH_ART, ...AZUL_ART, ...HOTSTREAK_ART, ...QUORIDOR_ART, ...DRAGONS_ART, ...CHEESE_ART, ...BIGWALK_ART, ...JACKAL_ART, ...THEGANG_ART, ...TOYBATTLE_ART, ...RIBBIT_ART, ...DOBBLE_ART, "./", "index.html", "styles.css", "manifest.webmanifest", "fonts/fonts.css", ...FONTS,
  "js/util.js", "js/sync.js", "js/store.js", "js/cloud.js", "js/voice.js", "js/assets.js", "js/games.js", "js/chances.js", "js/charts.js", "js/art.js", "js/speech.js", "js/wheel.js", "js/rules.js", "js/app.js",
  ...["shuffle","deal","advanced","market","sanctuaries","tableau","explore","find","choose-sanctuary","scoring","last-round","wonders","cover","decks","card","biomes","quest","scoring-icons","original-sanctuaries","sanct-biome","phases","example"].map(name => `games/faraway-art/${name}.webp`),
  ...["deck","space","goal","challenge","shuffle","table","second-deck","brutal","zero","unlucky7","lucky13","score","just-one-more","flip4","swap","steal","discard","stay","cover","actions","modifiers","specials","seven","card-justonemore","card-swap","card-steal","card-discard","card-flip4","card-zero","card-unlucky7","card-lucky13","card-minus2","card-minus10","card-half"].map(name => `games/flip7v-art/${name}.webp`),
  ...["shuffle","table","goal","challenge","second-deck","deck","line","bust","seven","freeze","flip3","second","score","cover","card-freeze","card-flip3","card-second","actions","modifiers","card-plus2","card-plus10","card-x2"].map(name => `games/flip7-art/${name}.webp`),
  ...["foods","tiles","table","goal","feed","miss","after","cockatoo","cover"].map(name => `games/zoo-art/${name}.webp`),
  ...["bag","bag-gold-only","goal-5","goal-4","success","bust","black","emerald","ruby","stones","stone-gold","stone-white","stone-gray","stone-black","stone-ruby","stone-emerald","cover"].map(name => `games/goldfever-art/${name}.webp`),
  ...["cover","kit","cups2","cups3","cups4","pyramid","shot","cards","mc-again","mc-freeze","mc-blind","mc-wind","mc-aim","mc-far"].map(name => `games/coconuts-art/${name}.webp`),
  ...["board","teams","solo-8","solo-12","shot","hit","line","goal","round-points"].map(name => `games/crokinole-art/${name}.webp`),
  "games/flip7.js", "games/flip7v.js", "games/faraway.js", "games/thegang.js", "games/crokinole.js", "games/coconuts.js", "games/goldfever.js", "games/zoo.js", "games/toybattle.js", "games/dobble.js", "games/ribbit.js", "games/jackal.js", "games/bigwalk.js", "games/cheese.js", "games/dragons.js", "games/quoridor.js", "games/hotstreak.js", "games/taco.js", "games/fastrack.js", "games/iki.js", "games/splendorduel.js", "games/catinbox.js", "games/toyshop.js", "games/outfoxed.js", "games/thunderroad.js", "games/cerberus.js", "games/doodledash.js", "games/korova.js", "games/sixes.js", "games/sagrada.js", "games/zoollywood.js", "games/ttreurope.js", "games/slywolf.js", "games/carcassonne.js", "games/coffeerush.js", "games/marrakech.js", "games/azul.js", "games/readysetbet.js", "games/tiwanaku.js", "games/fourtails.js", "games/industryduel.js", "games/kingof12.js", "games/dixit.js", "icons/boardhelper-192.png", "icons/boardhelper-512.png", "icons/boardhelper-maskable-512.png", "icons/boardhelper-apple-180.png"];

const ART_CACHE = "nastolki-art";
const isArt = url => url.endsWith(".webp");
const CODE = SHELL.filter(url => !isArt(url)), ART = SHELL.filter(isArt);
// the Pages workflow adds the commit to the name, so even a release with a forgotten CACHE bump is downloaded
const VERSIONED = /^nastolki-v\d+(-[0-9a-f]+)?$/;

// A temporary CDN failure should not cancel the rest of the offline download.
async function fetchForOffline(url) {
  const request = new Request(url, { cache: "reload" });
  for (let attempt = 1; attempt <= 3; attempt++) {
    let response;
    try {
      response = await fetch(request);
    } catch (error) {
      if (attempt === 3) throw error;
    }
    if (response) {
      if (response.ok) return response;
      const temporary = response.status === 429 || response.status >= 500;
      if (!temporary || attempt === 3) throw new Error(`Offline download failed: ${url} (HTTP ${response.status})`);
    }
    await new Promise(resolve => setTimeout(resolve, 750 * attempt));
  }
}

// runs job(item) for every item, a few at a time
async function inParallel(items, job, width) {
  let next = 0;
  async function worker() { while (next < items.length) await job(items[next++]); }
  await Promise.all(Array.from({ length: width }, worker));
}

async function installOffline() {
  const cache = await caches.open(CACHE);
  // keep the previous active worker until all files have been verified and written to the new cache
  await inParallel(CODE, async url => cache.put(url, await fetchForOffline(url)), 6);
  // pictures of the caches of older versions move to the lasting cache, so they are not downloaded again;
  // a phone short of space must still get the update: what did not move is downloaded later (syncArt)
  try {
    const art = await caches.open(ART_CACHE);
    for (const key of await caches.keys()) {
      if (!VERSIONED.test(key) || key === CACHE) continue;
      const old = await caches.open(key);
      for (const url of ART) if (!(await art.match(url))) { const r = await old.match(url); if (r) { await art.put(url, r); await old.delete(url); } }
    }
  } catch (e) {}
  await self.skipWaiting();
}

self.addEventListener("install", e => {
  e.waitUntil(installOffline());
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => VERSIONED.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// a stored picture carries the sum of its content: the same sum in art-sums.json means it has not changed
const SUM = "X-Art-Sum";
async function hex(buffer) {
  return [...new Uint8Array(await crypto.subtle.digest("SHA-1", buffer))].map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 12);
}
async function withSum(response, sum) {
  const headers = new Headers(response.headers); headers.set(SUM, sum);
  return new Response(await response.blob(), { status: response.status, statusText: response.statusText, headers });
}
async function sumOf(response) {
  try { return await hex(await response.clone().arrayBuffer()); } catch (e) { return ""; }
}
// brings all pictures up to date, once per version; a run cut short goes on at the next opening
async function syncArt() {
  const art = await caches.open(ART_CACHE);
  const done = await art.match("art-synced");
  if (done && (await done.text()) === CACHE) return;
  let sums;
  try { const r = await fetch("art-sums.json", { cache: "no-store" }); if (!r.ok) return; sums = await r.json(); } catch (e) { return; }
  let failed = 0, full = false;
  await inParallel(ART, async url => {
    if (full) return;
    const sum = sums[url];
    try {
      const have = await art.match(url);
      if (have) {
        if (!sum || have.headers.get(SUM) === sum) return;
        // moved from an older cache: no sum yet, so it is counted here instead of downloaded again
        if (!have.headers.get(SUM) && (await sumOf(have)) === sum) { await art.put(url, await withSum(have, sum)); return; }
      }
      const fresh = await fetchForOffline(url);
      // marked only if it is the picture of this version (not an old copy from the CDN), so a wrong one is retried;
      // a browser that cannot count (no sum at all) keeps the picture unmarked instead of downloading it again and again
      const got = sum ? await sumOf(fresh) : "";
      if (sum && got && got !== sum) { failed++; if (!have) await art.put(url, fresh); return; }
      await art.put(url, got ? await withSum(fresh, sum) : fresh);
    } catch (e) { failed++; if (e && e.name === "QuotaExceededError") full = true; }
  }, 4);
  if (failed) return;
  // pictures no longer in the app are let go
  const keep = new Set(ART.map(url => new URL(url, self.location).href));
  for (const request of await art.keys()) if (!keep.has(request.url)) await art.delete(request);
  await art.put("art-synced", new Response(CACHE));
}
let artRun = null;
self.addEventListener("message", e => {
  // "Обновить" on the screen of a broken start (app.js): the code of this version is taken from the site again
  if (e.data === "drop") { e.waitUntil(caches.delete(CACHE).then(() => { if (e.ports[0]) e.ports[0].postMessage(true); })); return; }
  if (e.data !== "art") return;
  if (!artRun) artRun = syncArt().catch(() => {}).finally(() => { artRun = null; });
  e.waitUntil(artRun);
});

// a copy is written to the cache without waiting for it: a full storage must not cost the answer itself
const keep = (cache, key, response) => { cache.put(key, response).catch(() => {}); };
// the app's code: from the cache of this version, so it opens at once, all files of one version
async function fromCode(request) {
  const cache = await caches.open(CACHE);
  const page = request.mode === "navigate";
  const hit = await cache.match(request, { ignoreSearch: true }) || (page ? await cache.match("index.html") : null);
  if (hit) return hit;
  // not in the cache (e.g. "Обновить" cleared it): from the site, not an old copy of the browser, and kept for the next time
  try {
    const res = await fetch(request, { cache: "no-cache" });
    if (res.ok && !res.redirected) keep(cache, page ? "index.html" : request, res.clone());
    return res;
  } catch (e) { return Response.error(); }
}
// a picture: from the lasting cache; one not stored yet is downloaded and kept
async function fromArt(request) {
  const art = await caches.open(ART_CACHE);
  const hit = await art.match(request, { ignoreSearch: true });
  if (hit) return hit;
  try {
    const res = await fetch(request);
    if (res.ok) keep(art, request, res.clone());
    return res;
  } catch (e) { return Response.error(); }
}

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("/art-sums.json")) return;
  e.respondWith(isArt(url.pathname) ? fromArt(e.request) : fromCode(e.request));
});
