// Builds dist/voice.zip for the Yandex Cloud function: functions/voice/index.js + rules/<game>.txt.
// Rule texts come from the local, unpublished sources/ folder (the rulebook) plus the app's own
// cheat sheet, so the model has both the book and our checked summary.  Run: node scripts/build-voice.js
const fs = require("fs"), path = require("path"), vm = require("vm"), zlib = require("zlib");
const root = path.join(__dirname, "..");
const out = path.join(root, "dist");

/* ---------- the app's cheat sheet for a game, as plain text ---------- */
function cheatSheet(gameFile) {
  const ctx = { console, Math, JSON, Set, Map, Array, Object, String, Number, localStorage: { getItem: () => null, setItem() {} }, addEventListener() {}, document: { addEventListener() {}, getElementById: () => null } };
  ctx.window = ctx; vm.createContext(ctx);
  for (const f of ["js/util.js", "js/games.js", "js/art.js", gameFile]) vm.runInContext(fs.readFileSync(path.join(root, "app", f), "utf8"), ctx);
  const g = ctx.BH.games[0];
  const plain = h => h.replace(/<li>/g, "\n- ").replace(/<\/(p|ul|ol)>/g, "\n").replace(/<[^>]+>/g, "").replace(/\n{2,}/g, "\n").trim();
  // [раздел id · стр. N]: the model names the section, the function finds the page (functions/voice)
  return { id: g.id, text: g.rules.map(r => `[раздел ${r.id}${r.page ? ` · стр. ${r.page}` : ""}] ${r.title}\n${plain(r.body)}`).join("\n\n") + "\n\nЧАСТЫЕ ВОПРОСЫ\n" + g.faq.map(f => `- ${f.ref ? `[раздел ${f.ref}] ` : ""}${f.q} ${f.a}${f.src && ctx.BH.FAQ_SRC[f.src] ? ` (${ctx.BH.FAQ_SRC[f.src]})` : ""}`).join("\n") };
}

/* ---------- the rulebook text with printed page numbers ---------- */
// printed: pdf page N carries printed page N-1 (page 1 is the cover); pdf: the page of the PDF file itself;
// plus1: pdf page N carries printed page N+1 (the file starts at printed page 2)
function rulebook(file, pages) {
  if (!file || !fs.existsSync(file)) return "";
  return fs.readFileSync(file, "utf8").replace(/\u0000/g, "").replace(/===== СТРАНИЦА (\d+) =====/g, (m, n) => (pages === "pdf" ? `[стр. ${n}]` : pages === "plus1" ? `[стр. ${+n + 1}]` : n === "1" ? "[обложка]" : `[стр. ${n - 1}]`));
}

const games = [
  { js: "games/flip7.js", book: path.join(root, "sources", "flip7-rules-ru.txt"), title: "Flip 7",
    bookNote: "основной источник; часть страниц со схемами подсчёта распознана с ошибками — там сверяйся со шпаргалкой" },
  { js: "games/flip7v.js", book: path.join(root, "sources", "flip7v-rules-en.txt"), title: "Flip 7: With A Vengeance",
    bookNote: "на английском, основной источник; отвечай по-русски и называй карты так, как в шпаргалке. Числа «x12 x8 x3…» на стр. 2–3 распознаны вперемешку — состав колоды бери из шпаргалки. Последняя страница — задняя обложка без номера" },
  { js: "games/faraway.js", book: path.join(root, "sources", "faraway-rules-ru2.txt"), title: "Дальние дали (Faraway)", pages: "pdf",
    bookNote: "официальный русский перевод («Эврикус»), основной источник; номера страниц напечатаны и совпадают со страницами PDF. Значки в книге нарисованы, поэтому часть текста неполная — виды заданий и святилища сверяй со шпаргалкой. Называй всё словами этой книги: подсказка, время исследования, игровая область, рынок карт регионов, удду, окико, золотолоз" },
  { js: "games/crokinole.js", book: path.join(root, "sources", "croki-book.txt"), title: "Крокинол", pages: "pdf",
    bookNote: "русские правила Crowd Games (стр. 1–4 — страницы PDF) и после них официальные правила NCA 2026 на английском (страницы помечены «NCA»). Варианты расходятся: число дисков, цель партии, турнир — сверяйся со шпаргалкой и называй источник" },
  { js: "games/coconuts.js", book: path.join(root, "sources", "coco-book.txt"), title: "Кокосики (Coconuts)", pages: "pdf",
    bookNote: "русские правила Choo Choo Games (стр. 1–4 — страницы PDF, номера совпадают с напечатанными), после них английские правила Mayday Games (страницы помечены «EN»). В русских правилах ход передают и «по часовой стрелке», и «тому, кто справа» — в английских только по часовой; так и говори" },
  { js: "games/goldfever.js", book: path.join(root, "sources", "gold-book.txt"), title: "Жадюги (Gold Fever)", pages: "pdf",
    bookNote: "русские правила «Стиль Жизни», переписанные с картинок PDF; номера страниц — как напечатаны (1–4)" },
  { js: "games/toybattle.js", book: path.join(root, "sources", "toy-book.txt"), title: "Битва игрушек (Toy Battle)", pages: "pdf",
    bookNote: "русские правила Choo Choo Games — два разворота по три страницы (номера страниц как в английской книге, она следом со страницами [стр. N]); в конце — памятка с эффектами воинов и особых баз по справке Board Game Arena, её нет в книгах — так и говори. Называй воинов как в шпаргалке (Кряква, Скалли, Кэп, Джамбо, Хук, XB-42, Стар, Рокси), поля — по-русски" },
  { js: "games/dobble.js", book: path.join(root, "sources", "dobble-book.txt"), title: "Доббль (Spot it!)", pages: "pdf",
    bookNote: "русские правила — пересказ магазина ig-store, переписанный с картинок PDF; номера страниц — как напечатаны (1–3); следом точные цитаты классических английских правил Spot it! (по RulesPal, без страниц); в конце — книга из коробки игроков: в ней 4-я мини-игра «Подарочек», 5-я «Тройняшки», а «Собери их все» нет — отвечай по коробке и не предлагай «Собери их все». Карты там называются «карточки»" },
  { js: "games/ribbit.js", book: path.join(root, "sources", "ribbit-book.txt"), title: "Черепашьи бега (Ribbit)", pages: "pdf",
    bookNote: "русские правила Hobby World, страницы PDF 1–2. Символы карт в книге нарисованы. Состав колоды и обозначения бери из шпаргалки" },
  { js: "games/jackal.js", book: path.join(root, "sources", "jackal-book.txt"), title: "Шакал: Архипелаг",
    bookNote: "русские правила «Магеллан», издание 2020; номера страниц — как напечатаны (первая страница файла — реклама магазина). Картинки островов в тексте не видны. В конце — памятка клеток с сайта игры jackal.su, её нет в книге: так и говори. Клетки называй как в шпаргалке (Лабиринт, Яма, Дым, Бочка, Святилище, Бутылки с посланиями). Семья обычно замешивает в большой остров клетки коробки и всех пяти дополнений; клетки дополнений — в разделе «КЛЕТКИ ДОПОЛНЕНИЙ»" },
  { js: "games/bigwalk.js", book: path.join(root, "sources", "bigwalk-book.txt"), title: "Большая бродилка", pages: "pdf",
    bookNote: "«Свод законов» GaGa Games, новое издание: стр. 1 — законы, стр. 2 — список клеток; переписан с картинок PDF. Следом — надписи на поле (без страниц, называй «надпись на поле») и текст коробки дополнения «Ещё больше приключений». Отдельной книги правил у игры нет. Текстов карт способностей у нас нет — так и говори. Семья всегда играет с этим дополнением" },
  { js: "games/cheese.js", book: path.join(root, "sources", "cheese-book.txt"), title: "День сырка", pages: "pdf",
    bookNote: "русские правила Hobby World, страницы PDF 1–2. Сколько мышей и мышеловок под каждым числом дырок, нарисовано в составе игры на стр. 1 — бери из шпаргалки. Спорные места (сброс карты резерва вдвоём и втроём, не считаются ли дырки мышеловок — фраза «Карты мышеловок при этом не учитываются» стоит после правила о ничьей, ничья по картам) называй спорными, как в шпаргалке" },
  { js: "games/dragons.js", book: path.join(root, "sources", "dragons-book.txt"), title: "Летели дракончики (Dragons & Donuts)", pages: "pdf",
    bookNote: "русские правила «Эврикуса», 8 страниц; номера страниц PDF совпадают с напечатанными. Картинки в тексте не видны: на стр. 3 — схема стола, на стр. 6 — примеры полёта. Памятки «Игра-считалка» у нас нет — так и говори. Чего нет в книге (карточка дракончика, который уже на пьедестале; одинаковые карточки целей), называй спорным, как в шпаргалке" },
  { js: "games/quoridor.js", book: path.join(root, "sources", "quoridor-book.txt"), title: "Коридор (Quoridor)", pages: "pdf",
    bookNote: "многоязычная книга Gigamic 10-2016: русская страница 23 переписана с картинки PDF, следом английский текст со стр. 4 для сверки. Рисунки 1–10, на которые ссылается текст, в PDF не вошли" },
  { js: "games/hotstreak.js", book: path.join(root, "sources", "hotstreak-book.txt"), title: "Вперёд, маскот! (Hot Streak)", pages: "pdf",
    bookNote: "английская книга правил CMYK, номера страниц — как напечатаны (стр. 2–13 — вводный рассказ, правила — со стр. 14). Русской книги у нас нет: отвечай по-русски словами шпаргалки (Букмекер, Дилер, Распорядитель, билеты «Норм» и «Риск», побочная ставка «Да»/«Нет», Разворот, Подъём, Падение, Занос, выбывание). Вдвоём 10 случайных карт — выведено из правила «к гонке ровно 18 карт», так и говори. Сколько карт в варианте для большой компании с 9 игроками и больше, в книге не сказано — это спорно. Список «Как сложилась жизнь» (стр. 32–37) не пересказываем" },
  { js: "games/taco.js", book: path.join(root, "sources", "taco-book.txt"), title: "Тако, кот, коза, сыр, пицца", pages: "pdf",
    bookNote: "русские правила Hobby World, версия 1.0, переписаны с PDF; номера страниц — как напечатаны (2–6). Русская книга называет раздачу только для 2–5 игроков (по 12 карт); вшестером по 10 и всемером-ввосьмером по 8 — из английских правил того же издания Blue Orange, так и говори. Кто начинает после особой карты, книга прямо не говорит" },
  { js: "games/fastrack.js", book: path.join(root, "sources", "fastrack-book.txt"), title: "Fastrack", pages: "pdf",
    bookNote: "английские правила Blue Orange, 2 страницы; русского листа из коробки у нас нет. Отвечай по-русски словами шпаргалки: сторона (camp в книге — вся половина поля), клетчатые полосы, щель, резинка, перегородка, диск" },
  { js: "games/iki.js", book: path.join(root, "sources", "iki-book.txt"), title: "Ики и дополнение «Акебоно»", pages: "pdf",
    bookNote: "две книги. Русская книга «Ики» Cosmodrome Games: текст снят с PDF разворотами, страницы — как напечатаны (2–3, 4–5…), значки в тексте пропали. Книга «Акебоно» — английский текст той же книги (русская книга у нас только картинками), её страницы помечены «Акебоно». Отвечай по-русски словами русского издания: Ояката, Икизама, Кобун, Нагайя, огнеупорность, день платы, бонус гармонии Нагайи, Праздник Нового года, городское поле, мост Нихонбаси, шкала торговли, моряки, лодки (торговая, челнок, плоскодонная, грузовая, паром, пассажирская, чайная), известные личности, новые персонажи, Старейшина. Порядок фазы действий в книге описан противоречиво: деление 1–4 ходит первым, дальше — от 4 к 1 (так сходятся обе фразы); говори, что это спорно" },
  { js: "games/splendorduel.js", book: path.join(root, "sources", "splendorduel-book.txt"), title: "Роскошь: Дуэль (Splendor Duel)", pages: "pdf",
    bookNote: "английский текст книги SPACE Cowboys; русская книга «Стиля Жизни» у нас только картинками, номера страниц те же (2–12). Отвечай по-русски словами русского издания: карты ювелирных украшений, жетоны драгоценных камней, жемчужины, золото, свитки привилегий, королевские особы, бонусы, очки престижа, короны, мешочек, пирамида, забронировать. Русская книга пишет «20 очков престижа на картах разного цвета» — это все очки престижа, вместе с королевскими особами" },
  { js: "games/catinbox.js", book: path.join(root, "sources", "catinbox-book.txt"), title: "Кот в коробке (Cat in the Box: Deluxe)", pages: "pdf",
    bookNote: "русская книга Choo Choo Games, текст снят с PDF; номера страниц — как напечатаны (2–12), без вводного рассказа стр. 1 и без выходных данных. Значки в тексте пропали: «символ» на планшете игрока — крестик; «На 4 деления с» — вчетвером с числом 9, вдвоём с числом 6; сторона планшетов — «4 5» вчетвером и впятером, «2 3» вдвоём и втроём. Числа гипотезы на стороне «4 5» — 1, 2, 3 (видно только на рисунках)" },
  { js: "games/toyshop.js", book: path.join(root, "sources", "toyshop-book.txt"), title: "Мой магазин игрушек (My Own Toy Shop)", pages: "pdf",
    bookNote: "русская книга «Стиля Жизни» с hobbygames.ru, 6 страниц, номера как напечатаны; без выходных данных. Карточка — 2 × 2 цветных квадрата; цвет области — тип игрушек: голубой — плюшевые животные, фиолетовый — куклы, красный — машинки, зелёный — спортивные товары. В приложении игра идёт кругами: за круг каждый выкладывает одну карточку, всего 15 кругов до магазина 4 на 4; в конце приложение само прибавляет по 5 монет за награды" },
  { js: "games/outfoxed.js", book: path.join(root, "sources", "outfoxed-book.txt"), title: "Коварный Лис (Outfoxed)", pages: "pdf",
    bookNote: "русская книга «Стиля Жизни» с hobbygames.ru, 2 страницы; текст переставлен в порядке чтения, без выходных данных и слова от Gamewright. Кооперативная игра: все побеждают или проигрывают вместе. Состав предметов у лис и надписи на картах в книге не перечислены — так и говори. Вариант посложнее (Лис на 4 или 5 клеток) выбирается в режиме игры при создании партии" },
  { js: "games/thunderroad.js", book: path.join(root, "sources", "thunderroad-book.txt"), title: "Дорога ярости: Вендетта (Thunder Road: Vendetta)", pages: "pdf",
    bookNote: "английский текст книги Restoration Games; русская книга Hobby World у нас только картинками, номера страниц те же (1–12). Отвечай по-русски словами русского издания: банда, планшет команд, приборная панель, фрагмент дороги (задний, средний, передний, финальный), жетон финиша, стартовая область, кубики перемещения, кубики спецэффектов (дороги, трюков, стрельбы, столкновения, направления), накат, передний сектор, исправная, неисправная, уничтоженная машина, выбывание из игры, столкновение, команды Авиаудар, Нитро, Дрифт, Ремонт; местность: дорога, бездорожье, грязь, непроходимая ячейка, ячейка опасности; жетоны опасностей: разбитая машина, мина, дорога, грязь, пятно масла; жетоны повреждений: вмятина, рикошет, занос, ступор, прыжок. Coast — накат, slam — столкновение, front arc — передний сектор, chopper — вертолёт, wreck — разбитая машина. Семья играет только с базовой коробкой, без дополнений" },
  { js: "games/korova.js", book: path.join(root, "sources", "korova-book.txt"), title: "Корова 006 (6 nimmt! / Take 5)", pages: "pdf",
    bookNote: "русская книга «Стиля Жизни» (издание 2025, 2 страницы), текст набран по картинкам страниц. Штрафные очки — головы коров на карточке; ряды, база агентов-неудачников, правила № 1–4, тактический вариант для 2–4 игроков (правила № 5 и № 6) — опция партии. Что делать при равенстве у победителей, книга не говорит — так и отвечай. Семья играет только с базовой коробкой" },
  { js: "games/sixes.js", book: path.join(root, "sources", "sixes-book.txt"), title: "Совпадение (SiXeS)", pages: "pdf",
    bookNote: "русская книга Hobby World (версия 1.0, 6 страниц), текст набран по картинкам страниц; номера страниц те же. Раунды «Совы» (1 и 4), «Жаворонки» (2 и 5), «Блиц» (3 и 6), ведущий, карты категорий, лист из блокнота, критерий совпадения (высокий, средний, низкий), дополнительное очко, голосование. В приложении раунд записывают числом засчитанных ответов, дополнительное очко приложение добавляет само при 6 засчитанных. Дадут ли дополнительное очко в «Жаворонках» при пустых строках, книга не уточняет — так и говори. Семья играет только с базовой коробкой" },
  { js: "games/sagrada.js", book: path.join(root, "sources", "sagrada-book.txt"), title: "Саграда (Sagrada)", pages: "pdf",
    bookNote: "русская книга второго издания Crowd Games (2026, 8 страниц); номера страниц те же. Витраж, планшет оконной рамы, резерв, мешочек, счётчик раундов, карты инструментов и фишки привилегий, общие и личные цели, золотое правило, одиночная игра против Старого мастера. Личная цель — по 3 ПО за кубик её цвета (в первом издании 2018 года была сумма значений — так и говори, если спросят). Из 10 карт общих целей книга показывает три; в приложении цели названы по условию на карте. Семья играет только с базовой коробкой" },
  { js: "games/zoollywood.js", book: path.join(root, "sources", "zoollywood-book.txt"), title: "Zoollywood. Полярное приключение", pages: "pdf",
    bookNote: "русская книга «Низа Гамс» (16 страниц), текст набран по картинкам страниц; номера страниц те же. Пересечение, треугольная область, личный запас, пингвин-кинозвезда и пингвины-статисты, действия размещение, появление и движение, описание сцены, препятствия (чайка, императорский пингвин, айсберг, гнездо), жетоны территорий (снежная буря, палатка), карты импровизации, командный и свободный режимы. Действия отдельных карт импровизации в книге не описаны — они напечатаны на картах, так и говори. Семья играет только с базовой коробкой" },
  { js: "games/ttreurope.js", book: path.join(root, "sources", "ttreurope-book.txt"), title: "Ticket to Ride: Европа", pages: "pdf",
    bookNote: "русская книга «Мира Хобби» (версия правил 2.0, 4 страницы), текст набран по картинкам страниц; номера страниц те же. Карты составов и локомотивы, перегоны и двойные перегоны, паромы, туннели, карты маршрутов (длинные и обычные), станции, трек подсчёта, «Европейский экспресс». Конец — когда у игрока 2 вагончика или меньше: все делают ещё по ходу. Семья играет только с базовой коробкой" },
  { js: "games/slywolf.js", book: path.join(root, "sources", "slywolf-book.txt"), title: "Коварный волк и пропавшая нота", pages: "pdf",
    bookNote: "русская книга «Стиля Жизни» (8 страниц), текст набран по картинкам страниц; номера страниц те же. Кооперативная игра: кодовая карта, бубл-переводчик, планшеты овец, карты волков, жетоны овощей (спелые и гнилые) и инструментов, счётчик раундов, овцы-сообщницы. Продвинутые правила — варианты партии. Семья играет только с базовой коробкой" },
  { js: "games/carcassonne.js", book: path.join(root, "sources", "carcassonne-book.txt"), title: "Каркассон: Big Box", pages: "pdf",
    bookNote: "русская книга «Мира Хобби» (версия 1.1, 28 страниц); номера страниц те же. База (дороги, города, монастыри, поля и крестьяне) и 11 дополнений: Река, Аббат, Таверны и соборы, Купцы и зодчие, Летательные аппараты, Гонцы, Паромы, Золотые рудники, Маг и ведьма, Грабители, Круги на полях. Таблица очков за золотые слитки напечатана на квадрате подсчёта, в книге её нет — только пример «7 слитков — по 3 очка»; так и говори. Семья играет с коробкой Big Box" },
  { js: "games/coffeerush.js", book: path.join(root, "sources", "coffeerush-book.txt"), title: "Время кофе (Coffee Rush)", pages: "pdf",
    bookNote: "русская книга «Звезды» (8 страниц); номера страниц те же. Поле ингредиентов, ингредиенты, фишки, чашки, карточки заказов, столы заказов 1–4, выполненные заказы, зона штрафов, жетоны спешки, сезонное меню, жетон кофейни (Открыто/Закрыто), 4 улучшения. Правила для двоих — на с. 8, дополнительные правила (ристретто и эспрессо) — на с. 7. Семья играет только с базовой коробкой" },
  { js: "games/doodledash.js", book: path.join(root, "sources", "doodledash-book.txt"), title: "Скоростные каракули (Doodle Dash)", pages: "pdf",
    bookNote: "русская книга «Звезды» (4 страницы), текст набран по картинкам страниц; номера страниц те же. Отгадывающий, художники, фишка, специальный кубик, планшеты для рисования, жетоны очков. Очки в приложении записывают в конце раунда: отмечают художников, чей рисунок угадан, — очко отгадывающему приложение начисляет само. Семья играет только с базовой коробкой" },
  { js: "games/cerberus.js", book: path.join(root, "sources", "cerberus-book.txt"), title: "Цербер (Cerberus)", pages: "pdf",
    bookNote: "английский текст книги La Boîte de Jeu; русская книга «Эврикуса» у нас только картинками, номера страниц те же (1–8). Отвечай по-русски словами русского издания: участки поля (стартовый, промежуточные, финальный), Логово Цербера, Врата ада, шкала ярости, тёмные клетки, клетка охоты, кубик скорости, охота, герой пойман, сторона Цербера, карты действий (сторона героя и сторона Цербера), цена, карты поддержки, карты коварства, простой эффект (ПЭ), усиленный эффект (УЭ), лодки, лодка для побега, круги ада, клетки с эффектами, Ступеньки, Выступ, Канатная дорога (Gondola), Подъёмник (Funicular), Висячий мост (Rope Bridge), Портал. Survival — поддержка, Betrayal — коварство, Barque — лодка, Rage track — шкала ярости, Speed die — кубик скорости, Promontory — Выступ, Platforms — Ступеньки. Где книги расходятся, верна русская: пройти меньше клеток, чем на карте, можно только из-за Выступа, Портала и Ступенек. Семья играет только с базовой коробкой" },
  { js: "games/zoo.js", book: path.join(root, "sources", "zoo-book.txt"), title: "Зоопарк (Team Zoo)", pages: "pdf",
    bookNote: "русские правила Hobby World, версия 1.0; страницы PDF совпадают с напечатанными (стр. 1 без номера, стр. 2–4 — рассказ о киперах, правила — на стр. 5–7). В конце — тексты карт какаду с фото издателя, их нет в книге: так и говори" },
  { js: "games/thegang.js", book: path.join(root, "sources", "thegang-rules-en.txt"), title: "The Gang", pages: "plus1",
    bookNote: "английская книга правил, основной источник; номера страниц — как напечатаны (файл начинается со стр. 2). Отвечай по-русски и называй всё словами шпаргалки: ограбление, фишки, карманные и общие карты, вскрытие, хранилище, сигнализация, испытания и специалисты" },
];
const files = [["index.js", fs.readFileSync(path.join(root, "functions", "voice", "index.js"))]];
for (const g of games) {
  const sheet = cheatSheet(g.js), bookText = rulebook(g.book, g.pages);
  if (g.book && !bookText) console.warn(`! нет книги правил для ${g.title}: ${g.book} — в функцию попадёт только шпаргалка`);
  const text = `ИГРА: ${g.title}\n\n` +
    (bookText ? `КНИГА ПРАВИЛ (${g.bookNote})\n${bookText}\n\n` : "") +
    `ШПАРГАЛКА (проверенный пересказ правил; номера страниц — по книге)\n${sheet.text}\n`;
  files.push([`rules/${sheet.id}.txt`, Buffer.from(text, "utf8")]);
  fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, `rules-${sheet.id}.txt`), text);   // to look at; dist/ is not published
  console.log(`${sheet.id}: ${text.length} символов`);
}

/* ---------- minimal zip writer (deflate) ---------- */
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = buf => { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zip(entries) {
  const locals = [], centrals = []; let offset = 0;
  for (const [name, data] of entries) {
    const nameBuf = Buffer.from(name, "utf8"), comp = zlib.deflateRawSync(data, { level: 9 }), crc = crc32(data);
    const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x0800, 6); local.writeUInt16LE(8, 8);
    local.writeUInt32LE(0, 10); local.writeUInt32LE(crc, 14); local.writeUInt32LE(comp.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(nameBuf.length, 26); local.writeUInt16LE(0, 28);
    locals.push(local, nameBuf, comp);
    const central = Buffer.alloc(46); central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6); central.writeUInt16LE(0x0800, 8); central.writeUInt16LE(8, 10);
    central.writeUInt32LE(0, 12); central.writeUInt32LE(crc, 16); central.writeUInt32LE(comp.length, 20); central.writeUInt32LE(data.length, 24); central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt32LE(offset, 42);
    centrals.push(central, nameBuf);
    offset += local.length + nameBuf.length + comp.length;
  }
  const cd = Buffer.concat(centrals), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, end]);
}
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "voice.zip"), zip(files));
console.log("dist/voice.zip:", fs.statSync(path.join(out, "voice.zip")).size, "байт");
