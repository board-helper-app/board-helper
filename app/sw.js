// Offline cache for the phone version: the app's own files only.
// Service workers run only over HTTPS (or on localhost), so offline mode needs the app hosted on HTTPS.
const CACHE = "nastolki-v162";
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
const SQUARE_COVERS = ["azul","marrakech","coffeerush","carcassonne","slywolf","ttreurope","zoollywood","sagrada","sixes","korova","doodledash","cerberus","thunderroad","outfoxed","toyshop","catinbox","splendorduel","iki","taco","fastrack","hotstreak","quoridor","dragons","cheese","bigwalk","jackal","thegang","toybattle","ribbit","dobble","faraway","flip7","flip7v","zoo","goldfever","coconuts","crokinole"].map(id => `games/covers/${id}.webp`);
const HOTSTREAK_ART = ["roles","track","tickets","deck","hand","shuffle","draft","ticket","go","moves","fall","swerve","collide","green","fold","podium","payout","double","big","two","next","big-deck"].map(name => `games/hotstreak-art/${name}.webp`);
const QUORIDOR_ART = ["start2","start4","move","around","fence","open","jump","side","side-one","goal","jump4","turn"].map(name => `games/quoridor-art/${name}.webp`);
const TACO_ART = ["shuffle","deal","words","turn","match","slap","empty","end","specials","tile-gorilla","tile-groundhog","tile-narwhal"].map(name => `games/taco-art/${name}.webp`);
const FASTRACK_ART = ["board","shoot","simultaneous","slot","over","out","round","win"].map(name => `games/fastrack-art/${name}.webp`);
const IKI_ART = ["board","tokens","buildings","cards","supply","player","markers","start","ikizama","hire","move","payday","fire","newyear","scoring","duel","city","river","persons","newchars","boats","bridge","trade","elder","ic-mon","ic-rice","ic-sandals","ic-wood","ic-koban","ic-oyakata","ic-ikizama","ic-kobun","ic-fireproof","ic-iki","ic-trading"].map(name => `games/iki-art/${name}.webp`);
const SPLENDORDUEL_ART = ["decks","pyramid","board","scrolls","second","privilege","refill","take","reserve","buy","crowns","victory","tile-again","tile-copy","tile-token","tile-scroll","tile-steal","limit","scroll-gift","mandatory"].map(name => `games/splendorduel-art/${name}.webp`);
const OUTFOXED_ART = ["board","suspects","decoder","tokens","dice","reroll","move","eyes","clue","clue-green","clue-red","return","goal","fail","variant","end"].map(name => `games/outfoxed-art/${name}.webp`);
const KOROVA_ART = ["shuffle","deal","setup-rows","reveal","rows","sixth","lowest","base","heads","end","tactic"].map(name => `games/korova-art/${name}.webp`);
const CARCASSONNE_ART = ["start","meeples","place","roles","road","city","cloister","majority","fields","final","river","abbot","inns","big","goods","builder","pig","flyer","messenger","ferry","gold","magic","robbers","circles"].map(name => `games/carcassonne-art/${name}.webp`);
const COFFEERUSH_ART = ["setup","first","board","move","hurry","cups","order","seasonal","neworders","shift","cafe","upgrades","score","duo"].map(name => `games/coffeerush-art/${name}.webp`);
const MARRAKECH_ART = ["setup","turn","move","pay","place","cover","score","duo"].map(name => `games/marrakech-art/${name}.webp`);
const AZUL_ART = ["setup","take","pattern","floor","wall","points","bonus","grey","ic-board","ic-factory","ic-tile","ic-firsttoken","ic-bag","ic-lid"].map(name => `games/azul-art/${name}.webp`);
const SLYWOLF_ART = ["code","sheep","wolves","track","bag","feel","chain","translator","notebook","circle","end"].map(name => `games/slywolf-art/${name}.webp`);
const TTREUROPE_ART = ["setup","tickets","cards","route","points","double","ferry","tunnel","station","express","score"].map(name => `games/ttreurope-art/${name}.webp`);
const ZOOLLYWOOD_ART = ["board","sets","scene","deck","landing","hatch","move","rival","wrap","obstacles","seagull","emperor","nest","storm","tent","team","win"].map(name => `games/zoollywood-art/${name}.webp`);
const SAGRADA_ART = ["frame","window","private","table","bag","reserve","draft","place","cells","golden","tools","roundend","score","solo"].map(name => `games/sagrada-art/${name}.webp`);
const SIXES_ART = ["sheet","decks","levels","rounds","card","write","owls","larks","blitz","answers","bonus","vote","end"].map(name => `games/sixes-art/${name}.webp`);
const DOODLEDASH_ART = ["stack","card","boards","tokens","center","center3","choose","draw","stop","guess","guess3","forbidden","score","next"].map(name => `games/doodledash-art/${name}.webp`);
const CERBERUS_ART = ["board","difficulty","heroes","rage","hunt","captured","side","actioncard","cards","targets","boats","peek","finalboard","circles","places1","places2","effects"].map(name => `games/cerberus-art/${name}.webp`);
const THUNDERROAD_ART = ["board","hazards","tokens","crew","first","dash","commands","arc","terrain","hazardtypes","slam","shoot","damage","newtile","finish","chopper","ic-move","ic-car","ic-chopper","ic-roaddie","ic-shootdie","ic-fx","ic-damage","ic-hazard","ic-dash","ic-command","ic-finish","ic-wreck"].map(name => `games/thunderroad-art/${name}.webp`);
const TOYSHOP_ART = ["start","setup","register","deck","types","place","noplace","shop","coins","nocoins","counter","next","collection","majority","tie","final"].map(name => `games/toyshop-art/${name}.webp`);
const CATINBOX_ART = ["deck","board","research","observe","hypothesis","hypothesis3","declare","red","offcolor","trick","paradox","bonus","first","two"].map(name => `games/catinbox-art/${name}.webp`);
const SHELL = [...SQUARE_COVERS, ...TACO_ART, ...FASTRACK_ART, ...IKI_ART, ...SPLENDORDUEL_ART, ...CATINBOX_ART, ...TOYSHOP_ART, ...OUTFOXED_ART, ...THUNDERROAD_ART, ...CERBERUS_ART, ...DOODLEDASH_ART, ...KOROVA_ART, ...SIXES_ART, ...SAGRADA_ART, ...ZOOLLYWOOD_ART, ...TTREUROPE_ART, ...SLYWOLF_ART, ...CARCASSONNE_ART, ...COFFEERUSH_ART, ...MARRAKECH_ART, ...AZUL_ART, ...HOTSTREAK_ART, ...QUORIDOR_ART, ...DRAGONS_ART, ...CHEESE_ART, ...BIGWALK_ART, ...JACKAL_ART, ...THEGANG_ART, ...TOYBATTLE_ART, ...RIBBIT_ART, ...DOBBLE_ART, "./", "index.html", "styles.css", "manifest.webmanifest", "fonts/fonts.css", ...FONTS,
  "js/util.js", "js/sync.js", "js/store.js", "js/cloud.js", "js/voice.js", "js/assets.js", "js/games.js", "js/chances.js", "js/charts.js", "js/art.js", "js/speech.js", "js/wheel.js", "js/rules.js", "js/app.js",
  ...["shuffle","deal","advanced","market","sanctuaries","tableau","explore","find","choose-sanctuary","scoring","last-round","wonders","cover","decks","card","biomes","quest","scoring-icons","original-sanctuaries","sanct-biome","phases","example"].map(name => `games/faraway-art/${name}.webp`),
  ...["deck","space","goal","challenge","shuffle","table","second-deck","brutal","zero","unlucky7","lucky13","score","just-one-more","flip4","swap","steal","discard","stay","cover","actions","modifiers","specials","seven","card-justonemore","card-swap","card-steal","card-discard","card-flip4","card-zero","card-unlucky7","card-lucky13","card-minus2","card-minus10","card-half"].map(name => `games/flip7v-art/${name}.webp`),
  ...["shuffle","table","goal","challenge","second-deck","deck","line","bust","seven","freeze","flip3","second","score","cover","card-freeze","card-flip3","card-second","actions","modifiers","card-plus2","card-plus10","card-x2"].map(name => `games/flip7-art/${name}.webp`),
  ...["foods","tiles","table","goal","feed","miss","after","cockatoo","cover"].map(name => `games/zoo-art/${name}.webp`),
  ...["bag","bag-gold-only","goal-5","goal-4","success","bust","black","emerald","ruby","stones","stone-gold","stone-white","stone-gray","stone-black","stone-ruby","stone-emerald","cover"].map(name => `games/goldfever-art/${name}.webp`),
  ...["cover","kit","cups2","cups3","cups4","pyramid","shot","cards","mc-again","mc-freeze","mc-blind","mc-wind","mc-aim","mc-far"].map(name => `games/coconuts-art/${name}.webp`),
  ...["board","teams","solo-8","solo-12","shot","hit","line","goal","round-points"].map(name => `games/crokinole-art/${name}.webp`),
  "games/flip7.js", "games/flip7v.js", "games/faraway.js", "games/thegang.js", "games/crokinole.js", "games/coconuts.js", "games/goldfever.js", "games/zoo.js", "games/toybattle.js", "games/dobble.js", "games/ribbit.js", "games/jackal.js", "games/bigwalk.js", "games/cheese.js", "games/dragons.js", "games/quoridor.js", "games/hotstreak.js", "games/taco.js", "games/fastrack.js", "games/iki.js", "games/splendorduel.js", "games/catinbox.js", "games/toyshop.js", "games/outfoxed.js", "games/thunderroad.js", "games/cerberus.js", "games/doodledash.js", "games/korova.js", "games/sixes.js", "games/sagrada.js", "games/zoollywood.js", "games/ttreurope.js", "games/slywolf.js", "games/carcassonne.js", "games/coffeerush.js", "games/marrakech.js", "games/azul.js", "icons/boardhelper-192.png", "icons/boardhelper-512.png", "icons/boardhelper-maskable-512.png", "icons/boardhelper-apple-180.png"];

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

async function installOffline() {
  const cache = await caches.open(CACHE);
  let next = 0;
  async function download() {
    while (next < SHELL.length) {
      const url = SHELL[next++];
      await cache.put(url, await fetchForOffline(url));
    }
  }
  // Limit concurrent requests, and keep the previous active worker until all
  // files have been verified and written to the new cache.
  await Promise.all(Array.from({ length: 6 }, download));
  await self.skipWaiting();
}

self.addEventListener("install", e => {
  e.waitUntil(installOffline());
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => /^nastolki-v\d+$/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  // network first so updates arrive at once; after 3 s on a weak connection the cached copy is used
  // the app page itself may fall back to index.html; a script or a style never does (it would break the app)
  const isPage = e.request.mode === "navigate";
  e.respondWith(new Promise(resolve => {
    let done = false;
    const fromCache = () => caches.match(e.request).then(r => r || (isPage ? caches.match("index.html") : null));
    // slow network: after 3 s use the cached copy of this exact file, if there is one; otherwise keep waiting
    const timer = setTimeout(() => caches.match(e.request).then(r => { if (r && !done) { done = true; resolve(r); } }), 3000);
    // "no-cache": always ask the server, so a new version shows on the next opening, not 10 minutes later
    fetch(e.request, { cache: "no-cache" }).then(res => {
      if (res.ok) {
        const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy));
        if (!done) { done = true; clearTimeout(timer); resolve(res); }
        return;
      }
      // a server error (e.g. 503 while GitHub Pages publishes an update): keep the cached copy
      caches.match(e.request).then(r => { if (!done) { done = true; clearTimeout(timer); resolve(r || res); } });
    }).catch(() => fromCache().then(r => { if (!done) { done = true; clearTimeout(timer); resolve(r || Response.error()); } }));
  }));
});
