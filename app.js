const tg = window.Telegram?.WebApp;
tg?.ready();
tg?.expand();

const $ = (id) => document.getElementById(id);
const load = (key, fallback) => JSON.parse(localStorage.getItem(key)) ?? fallback;
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const today = new Date().toDateString();

// ================= НАСТРОЙКА ПРИЗОВ И ШАНСОВ =================
// value: цена подарка в ⭐. Обычные подарки стоят как в Telegram, коллекционные
// посчитаны по минимальной цене перепродажи на 24.12.2026 (1 TON ≈ 48 ⭐).
// Это игровые предметы, настоящие подарки Telegram они не выдают.
const items = [
  { name: "💝 Сердце", type: "", value: 15 },
  { name: "🧸 Мишка", type: "", value: 15 },
  { name: "🎁 Подарок", type: "", value: 25 },
  { name: "🌹 Роза", type: "", value: 25 },
  { name: "🎂 Торт", type: "rare", value: 50 },
  { name: "💐 Букет", type: "rare", value: 50 },
  { name: "🚀 Ракета", type: "rare", value: 50 },
  { name: "🍾 Шампанское", type: "rare", value: 50 },
  { name: "🏆 Кубок", type: "rare", value: 100 },
  { name: "💍 Кольцо", type: "rare", value: 100 },
  { name: "💎 Самоцвет", type: "rare", value: 100 },
  { name: "🍬 Леденец", type: "epic", value: 340 },
  { name: "🍀 Заколка-клевер", type: "epic", value: 340 },
  { name: "🏮 Фонарь", type: "epic", value: 360 },
  { name: "🎒 Рюкзак", type: "epic", value: 380 },
  { name: "📅 Календарь", type: "epic", value: 380 },
  { name: "🧙 Шляпа ведьмы", type: "epic", value: 440 },
  { name: "🎅 Колпак", type: "epic", value: 480 },
  { name: "🔔 Бубенцы", type: "epic", value: 540 },
  { name: "🧿 Дурной глаз", type: "epic", value: 700 },
  { name: "🎩 Цилиндр", type: "epic", value: 720 },
  { name: "🌸 Сакура", type: "epic", value: 770 },
  { name: "🔮 Хрустальный шар", type: "epic", value: 860 },
  { name: "🧪 Зелье любви", type: "epic", value: 1100 },
  { name: "💘 Амур", type: "epic", value: 1700 },
  { name: "🥀 Вечная роза", type: "epic", value: 2100 },
  { name: "💀 Электрочереп", type: "epic", value: 2200 },
  { name: "💠 Перстень", type: "epic", value: 2500 },
  { name: "🧞 Лампа джинна", type: "epic", value: 2700 },
  { name: "⌚ Швейцарские часы", type: "epic", value: 3800 },
  { name: "💋 Лягушка", type: "epic", value: 3900 },
  { name: "👜 Мешок добычи", type: "legend", value: 9400 },
  { name: "🐈‍⬛ Котик", type: "legend", value: 16400 },
  { name: "🍑 Персик", type: "legend", value: 16600 },
  { name: "🧢 Кепка Дурова", type: "legend", value: 26600 },
  { name: "🐕 Пёс сопротивления", type: "legend", value: 33000 },
  { name: "💖 Кулон-сердце", type: "legend", value: 79700 },
  { name: "🐸 Плюшевый Пепе", type: "legend", value: 440600 },
  // остальные коллекции: минимальные цены на Fragment 29.10.2026 (часть на 25.12.2026), 1 TON ≈ 48 ⭐
  { name: "🧁 Капкейк", type: "epic", value: 240 },
  { name: "🍭 Гипно-леденец", type: "epic", value: 240 },
  { name: "🎃 Бешеная тыква", type: "epic", value: 1010 },
  { name: "🐻‍❄️ Игрушечный мишка", type: "epic", value: 2330 },
  { name: "🎮 Тамагочи", type: "epic", value: 240 },
  { name: "🗝 Клавиша ввода", type: "epic", value: 380 },
  { name: "🍓 Ягодный короб", type: "epic", value: 480 },
  { name: "🐰 Желейный зайчик", type: "epic", value: 430 },
  { name: "🕯 Свеча на ДР", type: "epic", value: 290 },
  { name: "🧨 Большой год", type: "epic", value: 240 },
  { name: "💞 Парные кольца", type: "epic", value: 2160 },
  { name: "🎀 Бабочка", type: "epic", value: 340 },
  { name: "🍡 Карамельная трость", type: "epic", value: 240 },
  { name: "🔥 Холодное пламя", type: "epic", value: 340 },
  { name: "🍪 Пряничное сердце", type: "epic", value: 290 },
  { name: "💒 Кольцо с бриллиантом", type: "epic", value: 1730 },
  { name: "🥚 Пасхальное яйцо", type: "epic", value: 240 },
  { name: "🧹 Летающая метла", type: "epic", value: 670 },
  { name: "🧦 Свежие носки", type: "epic", value: 290 },
  { name: "🍦 Мороженое", type: "epic", value: 340 },
  { name: "🍜 Рамен", type: "epic", value: 340 },
  { name: "🔷 Ионный самоцвет", type: "epic", value: 4080 },
  { name: "🃏 Колпак шута", type: "epic", value: 240 },
  { name: "💗 Свеча любви", type: "epic", value: 580 },
  { name: "🚗 Лоурайдер", type: "epic", value: 5040 },
  { name: "⚗ Магическое зелье", type: "epic", value: 3600 },
  { name: "🏅 Мини-Оскар", type: "epic", value: 3740 },
  { name: "🌙 Лунный кулон", type: "epic", value: 340 },
  { name: "📿 Браслет из гвоздя", type: "epic", value: 7150 },
  { name: "😺 Неко-шлем", type: "epic", value: 2160 },
  { name: "🧴 Флакон духов", type: "epic", value: 4130 },
  { name: "🦩 Надувной круг", type: "epic", value: 240 },
  { name: "📻 Проигрыватель", type: "epic", value: 620 },
  { name: "🐍 Коробка со змеёй", type: "epic", value: 240 },
  { name: "🔵 Снежный шар", type: "epic", value: 340 },
  { name: "🧤 Варежки", type: "epic", value: 480 },
  { name: "🍷 Пряное вино", type: "epic", value: 240 },
  { name: "📓 Звёздный блокнот", type: "epic", value: 240 },
  { name: "🏄 Сёрфборд", type: "epic", value: 380 },
  { name: "🎄 Зимний венок", type: "epic", value: 290 },
  { name: "🧱 Кирпич ремесленника", type: "epic", value: 4080 },
  { name: "🌠 Астральный осколок", type: "epic", value: 7060 },
  { name: "⛑ Геройский шлем", type: "legend", value: 9550 },
  { name: "🕶 Очки Дурова", type: "legend", value: 10990 },
  { name: "👠 Шпильки", type: "epic", value: 960 },
  { name: "🍄 Шпионский мухомор", type: "epic", value: 340 },
  { name: "🥇 Медаль победы", type: "epic", value: 290 },
  { name: "🫀 Сердце в клетке", type: "epic", value: 860 },
  { name: "🪆 Кукла вуду", type: "epic", value: 2060 },
  { name: "🧺 Рождественский чулок", type: "epic", value: 240 },
];
const SELL_PART = 0.85; // за продажу дают 85% цены, как при обмене подарка в Telegram
const sellValue = (item) => Math.floor(item.value * SELL_PART);

// шансы считаются сами: сундук в среднем возвращает PAYBACK от своей цены,
// из этого STARS_PART приходится на звёзды, остальное делится между подарками
const PAYBACK = 0.66;
const STARS_PART = 0.3;

// собираем содержимое сундука по эмодзи
const pool = (...icons) => items.filter((i) => icons.includes(i.name.split(" ")[0]));

const chests = [
  { key: "pearl", side: "💝,🧸,🎁,🌹", icon: "🪸", name: "Риф", title: "МИЛЫЙ СЮРПРИЗ", hook: "⚡ Лёгкий старт", price: 10, pool: pool("💝", "🧸", "🎁", "🌹") },
  { key: "gift", side: "🧸,🎂,🚀,🍾", icon: "🎄", name: "Новогодний", title: "ПОД ЁЛКОЙ", hook: "🔥 Новогодний хит", price: 30, pool: pool("🧸", "🎂", "💐", "🚀", "🍾", "🏆") },
  { key: "dolphin", side: "💎,🍬,🍀,🎅", icon: "🌑", name: "Глубина", title: "БЕЗДНА ЗОВЁТ", hook: "🚀 А вдруг повезёт?", price: 100, pool: pool("💐", "🏆", "💍", "💎", "🍬", "🍀", "🏮", "🎒", "📅", "🧙", "🎅") },
  { key: "anchor", side: "🔮,💀,🧞,🎩", icon: "⚓", name: "Затонувший корабль", title: "ОХОТА ЗА РЕДКОСТЯМИ", hook: "👑 Коллекционные", price: 500, pool: pool("💎", "🎅", "🔔", "🧿", "🎩", "🌸", "🔮", "🧪", "💘", "🥀", "💀", "💠", "🧞") },
  { key: "crown", side: "🐸,🐕,🧢,💖", icon: "👑", name: "Сокровищница", title: "СОКРОВИЩНИЦА", hook: "💎 Самое дорогое", price: 2500, pool: pool("🧪", "🥀", "⌚", "💋", "👜", "🐈‍⬛", "🍑", "🧢", "🐕", "💖", "🐸") },
  { key: "🧁", side: "💐,🍭,🍡,🍦", color: "#ff6fb5", name: "СЛАДКАЯ ЛАВКА", title: "СЛАДКАЯ ЛАВКА", hook: "🍭 Вкусный старт", price: 50, pool: pool("🎁", "🎂", "💐", "🧁", "🍭", "🍡", "🍦") },
  { key: "🦩", side: "🍾,🏆,🍦,🏄", color: "#3ddc84", name: "ЛЕТНИЙ БРИЗ", title: "ЛЕТНИЙ БРИЗ", hook: "🏖 Жаркий", price: 75, pool: pool("🚀", "🍾", "🏆", "🦩", "🍦", "🏄") },
  { key: "🕯", side: "💎,🧨,🎀,🍪", color: "#ff8a3d", name: "ПРАЗДНИЧНЫЙ", title: "ПРАЗДНИЧНЫЙ", hook: "🎂 С днюхой", price: 150, pool: pool("🏆", "💎", "🕯", "🧨", "🎀", "🍪") },
  { key: "🔵", side: "🧤,🎄,🧺,🍷", color: "#8fc4ff", name: "СНЕЖНЫЙ ВЕЧЕР", title: "СНЕЖНЫЙ ВЕЧЕР", hook: "❄️ Зимний", price: 200, pool: pool("💍", "🔵", "🧤", "🎄", "🧺", "🍷") },
  { key: "🎃", side: "🧹,🍄,🧙,🪆", color: "#ff7a18", name: "НОЧЬ ПРИЗРАКОВ", title: "НОЧЬ ПРИЗРАКОВ", hook: "🎃 Жутко весело", price: 250, pool: pool("💎", "🎃", "🧹", "🍄", "🧙", "🪆") },
  { key: "🐰", side: "🧁,🍓,🍪,🧦", color: "#7bd65a", name: "ЛАВКА МИЛОТЫ", title: "ЛАВКА МИЛОТЫ", hook: "🐰 Милахи", price: 350, pool: pool("🏆", "🐰", "🐻‍❄️", "🧁", "🍓", "🍪", "🧦") },
  { key: "📻", side: "🗝,📓,🌙,🎒", color: "#a970ff", name: "РЕТРО", title: "РЕТРО", hook: "🎵 Ностальгия", price: 600, pool: pool("📻", "🎮", "🗝", "📓", "🌙", "🎒") },
  { key: "💗", side: "💞,💒,💘,🧪", color: "#ff4f86", name: "ЛЮБОВЬ", title: "ЛЮБОВЬ", hook: "💘 Для двоих", price: 900, pool: pool("💗", "🫀", "💞", "💒", "💘", "🧪") },
  { key: "🔷", side: "💞,🌙,💠,🧴", color: "#62dcff", name: "ДРАГОЦЕННОСТИ", title: "ДРАГОЦЕННОСТИ", hook: "💍 Блеск", price: 1200, pool: pool("💒", "💞", "🌙", "💠", "🔷", "🧴") },
  { key: "⚗", side: "🔮,🧞,🌠,🍜", color: "#4a6bff", name: "АЛХИМИЯ", title: "АЛХИМИЯ", hook: "⚗️ Опыты", price: 1500, pool: pool("⚗", "🧪", "🔮", "🧞", "🌠", "🍜") },
  { key: "👠", side: "🎩,🧴,😺,🕶", color: "#ff4fd8", name: "СТИЛЬ", title: "СТИЛЬ", hook: "🕶 На стиле", price: 2000, pool: pool("👠", "🎀", "🎩", "🧴", "😺", "🕶") },
  { key: "🚗", side: "🧱,😺,📿,👜", color: "#ffb020", name: "УЛИЦЫ", title: "УЛИЦЫ", hook: "🚗 Дерзкий", price: 3000, pool: pool("🚗", "🧱", "⛑", "😺", "📿", "👜") },
  { key: "🏅", side: "⛑,🌠,👜,⌚", color: "#ffd166", name: "СЛАВА", title: "СЛАВА", hook: "🏅 Победитель", price: 4000, pool: pool("🍑", "🏅", "⛑", "🌠", "👜", "⌚") },
  { key: "🌠", side: "🕶,📿,🐈‍⬛,🍑", color: "#c58bff", name: "АРТЕФАКТЫ", title: "АРТЕФАКТЫ", hook: "🌠 Редчайшее", price: 5000, pool: pool("🌠", "⛑", "🕶", "📿", "🐈‍⬛", "🍑") },
  { key: "🕶", side: "🧢,🐕,💖,🐸", color: "#ff4d5e", name: "ЭЛИТА", title: "ЭЛИТА", hook: "👑 Для смелых", price: 10000, pool: pool("🕶", "👜", "🧢", "🐕", "💖", "🐸") },
];

// кейсы из админ-панели: опубликованные лежат в cases.js, свои черновики видны только тебе
const myCases = () => load("myCases", window.OCEAN_CASES || []);
const toChest = (c) => ({ key: c.hero, side: c.gifts.filter((g) => g !== c.hero).slice(0, 4).join(","), color: c.color,
  name: c.title, title: c.title, hook: c.hook, price: c.price, custom: c.id, pool: pool(...c.gifts) });

function prepare(chest) {
  const gifts = chest.pool;
  const back = chest.price * PAYBACK;
  // чем дороже подарок, тем реже он выпадает
  chest.pool = gifts.map((i) => ({ ...i, weight: (back * (1 - STARS_PART)) / gifts.length / i.value }));
  const chance = 1 - chest.pool.reduce((sum, i) => sum + i.weight, 0);
  const mean = (back * STARS_PART) / chance;
  chest.pool.push({ name: "⭐ Звёзды", type: "stars", weight: chance,
    min: Math.max(1, Math.round(mean * 0.5)), max: Math.max(2, Math.round(mean * 1.5)) });
  return chest;
}
// кейс честный, только если на звёзды остаётся шанс: цена не слишком велика для подарков
const fits = (price, gifts) => {
  const list = pool(...gifts);
  return list.length > 0 && list.reduce((sum, i) => sum + (price * PAYBACK * (1 - STARS_PART)) / list.length / i.value, 0) <= 0.9;
};
chests.forEach(prepare);
const builtIn = chests.length;
function reloadCustom() {
  chests.splice(builtIn);
  chests.push(...myCases().filter((c) => fits(c.price, c.gifts)).map((c) => prepare(toChest(c))));
}
reloadCustom();
// ==============================================================

let coins = load("coins", 25);
const owned = load("oceanup", {});
let day = load("day", {});
if (day.date !== today) day = { date: today, opened: 0, played: false, done: [] };
const calendar = load("calendar", { count: 0, date: "" });

// уровни, найденные подарки и оборот звёзд
let xp = load("xp", 0);
const found = load("found", Object.keys(owned).filter((name) => owned[name] > 0));
const money = load("money", { turnover: 0, won: 0 });

const levelText = document.createElement("p");
$("chestList").before(levelText);

function gain(item) {
  owned[item.name] = (owned[item.name] || 0) + 1;
  if (!found.includes(item.name)) found.push(item.name);
}

function sell(item) {
  if (!owned[item.name]) return false;
  owned[item.name]--;
  add(sellValue(item));
  return true;
}

function pick(pool) {
  let n = Math.random() * pool.reduce((sum, i) => sum + i.weight, 0);
  return pool.find((i) => (n -= i.weight) < 0) ?? pool[pool.length - 1];
}

const escape = (text) => String(text).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const tint = (chest) => (/^#[0-9a-f]{6}$/i.test(chest.color) ? `--glow:${chest.color}aa;--rim:${chest.color}` : "");

function add(amount) {
  coins += amount;
  render();
}

// страница сундука: содержимое и шансы
const page = document.createElement("div");
page.id = "page";
page.hidden = true;
document.body.append(page);

const card = (item, extraText = "") => {
  const [icon, ...words] = item.name.split(" ");
  const name = words.join(" ");
  return `<div class="card ${item.type}"><span class="icon">${icon}</span>${name}${extraText}</div>`;
};

// звуки генерируются прямо в браузере, файлы не нужны
let audio;
let muted = load("mute", false);
const soundButton = document.createElement("button");
soundButton.id = "sound";
function setMuted(value) {
  muted = value;
  save("mute", muted);
  soundButton.textContent = muted ? "Звук: выключен" : "Звук: включён";
  const round = document.getElementById("pageSound");
  if (round) round.textContent = muted ? "🔇" : "🔊";
}
soundButton.onclick = () => setMuted(!muted);
$("stats").after(soundButton);
setMuted(muted);

function beep(freq, delay = 0, length = 0.05) {
  if (muted || !window.AudioContext) return;
  audio ??= new AudioContext();
  audio.resume();
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const start = audio.currentTime + delay;
  osc.type = "triangle";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.12, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(start);
  osc.stop(start + length);
}

// щелчки ленты замедляются вместе с ней
function ticks() {
  for (let t = 0, gap = 0.05; t < 2.8; t += gap, gap *= 1.09) beep(700, t, 0.03);
}

// приветствие для новичка, показывается один раз
if (!load("seen", false)) {
  const welcome = document.createElement("div");
  welcome.id = "welcome";
  welcome.innerHTML = `<div class="box">
    <img class="logo" src="img/logo.png" alt="OceanUP">
    <h2>Добро пожаловать!</h2>
    <p>⭐ Звёзды зарабатываются в играх, заданиях и ежедневных бонусах.</p>
    <p>🧰 Трать их на сундуки, а подарки продавай или улучшай.</p>
    <p>👤 В профиле можно купить фоны и рамки.</p>
    <p><small>Звёзды и призы только игровые: это не Telegram Stars и не подарки Telegram, их нельзя купить или вывести.</small></p>
    <button class="btn">Нырнуть!</button>
  </div>`;
  welcome.querySelector("button").onclick = () => {
    save("seen", true);
    welcome.remove();
  };
  document.body.append(welcome);
}

// свой звук прокрутки: положи spin.mp3 рядом с app.js
const spinSound = new Audio("spin.mp3");
let hasSpinSound = true;
spinSound.addEventListener("error", () => (hasSpinSound = false));

let count = 1;
let spinning = false;

const percent = (p) => (p >= 1 ? p.toFixed(1) : p.toPrecision(2));
const icon = (item) => item.name.split(" ")[0];
const rarity = { stars: "звёзды", "": "обычный", rare: "редкий", epic: "эпический", legend: "легенда" };
const CELL = 92; // ширина одной ячейки ленты, должна совпадать с style.css
const START = 3; // ячейка по центру до прокрутки
const WIN = 25; // сюда ставится выигранный приз
const lane = (chest, win) => {
  const reel = Array.from({ length: 30 }, (_, i) => (i === WIN && win ? win : pick(chest.pool)));
  return `<div class="reel"><div class="strip">${reel
    .map((i, n) => `<span class="${i.type}${!win && n === START ? " center" : ""}">${icon(i)}</span>`)
    .join("")}</div></div>`;
};
const offset = (strip, n) => strip.parentElement.clientWidth / 2 - (n * CELL + CELL / 2);

function showChest(chest) {
  const total = chest.pool.reduce((sum, i) => sum + i.weight, 0);
  // самые редкие первыми
  const drops = [...chest.pool].sort((a, b) => a.weight - b.weight);
  page.innerHTML = `
    <div class="chestHead">
      <button id="back">‹ Назад</button>
    </div>
    <div class="banner chestArt" data-art="${chest.key}" data-side="${chest.side}" style="${tint(chest)}"><span><small>${escape(chest.hook)}</small><b>${escape(chest.title)}</b></span></div>
    <div class="machine">
      <div id="lanes"></div>
      <p id="result"></p>
      <div class="controls">
        <div id="counts">${[1, 3, 5, 10]
          .map((n) => `<button data-count="${n}">×${n}</button>`)
          .join("")}<button id="pageSound" aria-label="Звук"></button></div>
        <button class="btn" id="spin"></button>
      </div>
    </div>
    <h3 class="dropTitle">Сокровища внутри</h3>
    <div class="drops">${drops
      .map((i) => {
        const [emoji, ...words] = i.name.split(" ");
  const name = words.join(" ");
        return `<div class="drop ${i.type}"><small>${percent((i.weight / total) * 100)}%</small>
          <span class="icon">${emoji}</span><b>${name}</b>
          <em>${rarity[i.type]}</em><i>⭐ ${i.type === "stars" ? `${i.min}–${i.max}` : i.value}</i></div>`;
      })
      .join("")}</div>`;
  page.hidden = false;
  page.scrollTop = 0;
  setMuted(muted);
  $("back").onclick = () => (page.hidden = true);
  $("spin").onclick = () => spin(chest);
  $("pageSound").onclick = () => {
    setMuted(!muted);
    if (muted) spinSound.pause();
  };
  page.querySelectorAll("#counts button[data-count]").forEach((button) => {
    button.onclick = () => {
      count = Number(button.dataset.count);
      setup(chest);
    };
  });
  setup(chest);
}

// показываем выбранное число дорожек, но ещё не крутим
function setup(chest) {
  $("lanes").className = count > 1 ? "many" : "";
  $("lanes").innerHTML = Array.from({ length: count }, () => lane(chest)).join("");
  $("lanes").querySelectorAll(".strip").forEach((strip) => {
    strip.style.transform = `translateX(${offset(strip, START)}px)`;
  });
  $("result").textContent = "";
  update(chest);
}

function update(chest) {
  const price = chest.price * count;
  page.querySelectorAll("#counts button[data-count]").forEach((button) => {
    button.classList.toggle("active", Number(button.dataset.count) === count);
    button.disabled = spinning;
  });
  $("back").disabled = spinning;
  $("me").disabled = spinning;
  $("spin").disabled = spinning || coins < price;
  $("spin").textContent = spinning ? "Крутим..."
    : coins < price ? `Не хватает ⭐ ${price - coins}`
    : `Открыть за ${price} ⭐`;
}

function spin(chest) {
  if (spinning || coins < chest.price * count) return;
  spinning = true;
  coins -= chest.price * count;
  const wins = Array.from({ length: count }, () => {
    const win = pick(chest.pool);
    if (win.type !== "stars") return win;
    return { ...win, value: win.min + Math.floor(Math.random() * (win.max - win.min + 1)) };
  });
  const gifts = wins.filter((w) => w.type !== "stars");
  const stars = wins.reduce((sum, w) => sum + (w.type === "stars" ? w.value : 0), 0);
  gifts.forEach(gain);
  money.turnover += chest.price * count;
  money.won += wins.reduce((sum, w) => sum + w.value, 0);
  day.opened += count;
  xp += count;
  render();

  // длительность подстраивается под звук, от 2 до 8 секунд
  const seconds = Math.min(Math.max(spinSound.duration || 3.7, 2), 8);
  $("lanes").innerHTML = wins.map((win) => lane(chest, win)).join("");
  $("result").textContent = "";
  update(chest);
  page.scrollTop = 0;
  $("lanes").querySelectorAll(".strip").forEach((strip) => {
    strip.getBoundingClientRect();
    strip.style.transition = `transform ${seconds}s cubic-bezier(.1, .8, .2, 1)`;
    strip.style.transform = `translateX(${offset(strip, WIN)}px)`;
  });

  if (hasSpinSound && !muted) {
    spinSound.currentTime = 0;
    spinSound.play().catch(ticks);
  } else {
    ticks();
  }

  setTimeout(() => {
    spinning = false;
    spinSound.pause();
    $("lanes").querySelectorAll(".strip").forEach((strip) => strip.children[WIN].classList.add("center"));
    tg?.HapticFeedback?.notificationOccurred("success");
    if (stars) add(stars);
    const summary = {};
    gifts.forEach((w) => (summary[w.name] = (summary[w.name] || 0) + 1));
    const lines = Object.entries(summary).map(([name, n]) => (n > 1 ? `${name} ×${n}` : name));
    if (stars) lines.push(`⭐ +${stars}`);
    $("result").textContent = lines.join(", ");
    update(chest);
    if (gifts.length) setTimeout(() => showWin(chest, gifts, stars), 500);
  }, seconds * 1000 + 200);
}

// профиль
const user = tg?.initDataUnsafe?.user;
if (user?.first_name) $("userName").textContent = user.first_name;
if (user?.photo_url) {
  $("avatar").onload = () => {
    $("avatar").hidden = false;
    $("avatarStub").hidden = true;
  };
  $("avatar").src = user.photo_url;
  $("meAvatar").onload = () => {
    $("meAvatar").hidden = false;
    $("meStub").hidden = true;
  };
  $("meAvatar").src = user.photo_url;
}

const moneyBox = document.createElement("div");
moneyBox.className = "money";
$("stats").after(moneyBox);

function renderProfile() {
  $("headLevel").textContent = Math.floor(xp / 5) + 1;
  const gifts = items.reduce((sum, i) => sum + (owned[i.name] || 0), 0);
  const rarest = items.filter((i) => found.includes(i.name)).sort((a, b) => b.value - a.value)[0];
  const stats = [
    ["Уровень", Math.floor(xp / 5) + 1, "level"],
    ["Сундуков", xp, "chests"],
    ["Подарков", gifts, "book"],
    ["Самая редкая", rarest ? rarest.name.split(" ").slice(1).join(" ") : "пока нет", "gem"],
  ];
  $("stats").innerHTML = stats
    .map(([label, value, art]) => `<div class="stat" style="background-image:url(img/stat-${art}.webp)">
      <span>${label}</span><b class="${String(value).length > 5 ? "long" : ""}">${value}</b></div>`)
    .join("");
  moneyBox.innerHTML = `<div><span>Оборот звёзд</span><b>⭐ ${money.turnover}</b></div>
    <div><span>Выиграно</span><b>⭐ ${money.won}</b></div>`;
}

// магазин оформления
const shop = {
  bg: [
    { id: "sea", icon: "⚫", name: "Оникс", price: 0, value: "#040405" },
    { id: "sunset", icon: "🌅", name: "Графит", price: 100, value: "linear-gradient(#1c1d22, #050506)" },
    { id: "abyss", icon: "🌌", name: "Бездна", price: 250, value: "linear-gradient(#0a1530, #020206)" },
  ],
  frame: [
    { id: "blue", icon: "🔵", name: "Волна", price: 0, value: "#5ad1ff" },
    { id: "coral", icon: "🔴", name: "Коралл", price: 80, value: "#ff7a59" },
    { id: "gold", icon: "🟡", name: "Золото", price: 300, value: "#ffd166" },
  ],
};
const skins = load("skins", { owned: ["sea", "blue"], bg: "sea", frame: "blue" });

function renderShop() {
  save("skins", skins);
  const current = (type) => shop[type].find((s) => s.id === skins[type]) ?? shop[type][0];
  document.documentElement.style.setProperty("--bg", current("bg").value);
  $("avatar").style.borderColor = $("avatarStub").style.borderColor = $("me").style.borderColor = current("frame").value;

  for (const type of ["bg", "frame"]) {
    $(type === "bg" ? "shopBg" : "shopFrame").replaceChildren(...shop[type].map((skin) => {
      const button = document.createElement("button");
      const have = skins.owned.includes(skin.id);
      const active = skins[type] === skin.id;
      button.className = "card" + (active ? " legend" : "");
      button.disabled = !have && coins < skin.price;
      button.innerHTML = `<span class="icon">${skin.icon}</span>${skin.name}<br>` +
        (active ? "✓ Выбрано" : have ? "Выбрать" : `⭐ ${skin.price}`);
      button.onclick = () => {
        if (!have) {
          if (!confirm(`Купить «${skin.name}» за ${currency === "rub" ? `${inRub(skin.price)} ₽` : `${skin.price} звёзд`}?`)) return;
          coins -= skin.price;
          skins.owned.push(skin.id);
        }
        skins[type] = skin.id;
        render();
      };
      return button;
    }));
  }
}

// достижения: награда выдаётся один раз
const awards = load("awards", []);

function renderAwards() {
  save("awards", awards);
  const list = [
    { id: "first", text: "Первый сундук", now: xp, goal: 1, reward: 3 },
    { id: "open25", text: "Открой 25 сундуков", now: xp, goal: 25, reward: 10 },
    { id: "open100", text: "Открой 100 сундуков", now: xp, goal: 100, reward: 40 },
    { id: "half", text: "Найди 4 приза", now: found.length, goal: 4, reward: 8 },
    { id: "all", text: "Найди все подарки", now: found.length, goal: items.length, reward: 80 },
  ];

  $("achievements").replaceChildren(...list.map((a) => {
    const row = document.createElement("div");
    const claimed = awards.includes(a.id);
    row.className = "task";
    row.innerHTML = `<span>${a.text}<br><small>${Math.min(a.now, a.goal)} из ${a.goal}</small></span>
      <button class="btn">${claimed ? "✓" : "+" + a.reward + " ⭐"}</button>`;
    const button = row.querySelector("button");
    button.disabled = claimed || a.now < a.goal;
    button.onclick = () => { awards.push(a.id); add(a.reward); };
    return row;
  }));
}

// ===== ВАЛЮТА В ШАПКЕ: только меняет вид баланса =====
const RUB_RATE = 1.6; // рублей за 1 звезду
let currency = load("currency", "star");
const inRub = (stars) => (stars * RUB_RATE).toLocaleString("ru-RU", { maximumFractionDigits: 1 });
const rubles = () => inRub(coins);

// в режиме рублей переписываем все подписи на экране, а считаем всё по-прежнему в звёздах
function toRub(text) {
  const amount = (sign, from, to) => sign + inRub(Number(from)) + (to ? "–" + inRub(Number(to)) : "") + " ₽";
  return text
    .replace(/(\+?)(\d+)(?:–(\d+))?\s*⭐/g, (_, sign, from, to) => amount(sign, from, to))
    .replace(/⭐\s*(\+?)(\d+)(?:–(\d+))?/g, (_, sign, from, to) => amount(sign, from, to))
    .replace(/⭐/g, "₽")
    .replace("Оборот звёзд", "Оборот в рублях")
    .replace("Не хватает звёзд", "Не хватает рублей")
    .replace("Звёзды", "Рубли")
    .replace(/^звёзды$/, "рубли");
}

const originals = new WeakMap(); // исходный текст, чтобы вернуть звёзды
function paint(node) {
  if (node.nodeType === Node.ELEMENT_NODE) return node.childNodes.forEach(paint);
  if (node.nodeType !== Node.TEXT_NODE || !node.parentElement) return;
  // эти места не трогаем: список валют, приветствие, админка
  if (node.parentElement.closest(".wallet, #welcome, .admin, script")) return;
  const saved = originals.get(node);
  const source = saved && saved.shown === node.data ? saved.source : node.data;
  const shown = currency === "rub" ? toRub(source) : source;
  originals.set(node, { source, shown });
  if (node.data !== shown) node.data = shown;
}
new MutationObserver((changes) => changes.forEach((change) =>
  change.type === "characterData" ? paint(change.target) : change.addedNodes.forEach(paint),
)).observe(document.body, { childList: true, characterData: true, subtree: true });
paint(document.body);

function showBalance() {
  const rub = currency === "rub";
  $("coins").textContent = rub ? rubles() : coins;
  $("curIcon").textContent = rub ? "₽" : "⭐";
  document.querySelectorAll("[data-cur]").forEach((button) => {
    button.classList.toggle("active", button.dataset.cur === currency);
    button.querySelector("b").textContent = button.dataset.cur === "rub" ? `${rubles()} ₽` : coins;
  });
}
function toggleCurrencies(open) {
  $("curList").hidden = !open;
  $("walletBtn").setAttribute("aria-expanded", open);
}
$("walletBtn").onclick = () => toggleCurrencies($("curList").hidden);
document.querySelectorAll("[data-cur]").forEach((button) => {
  button.onclick = () => {
    const bet = betValue(); // ставку в минах переводим вместе со всем
    const roadStars = roadBet();
    currency = button.dataset.cur;
    save("currency", currency);
    showBalance();
    paint(document.body);
    setBet(bet);
    updateMines();
    setRoadBet(roadStars);
    if (!run) updateRoad();
    toggleCurrencies(false);
  };
});
// тап мимо списка закрывает его
document.addEventListener("pointerdown", (event) => {
  if (!event.target.closest(".wallet")) toggleCurrencies(false);
});

function render() {
  save("coins", coins);
  save("oceanup", owned);
  save("day", day);
  save("calendar", calendar);
  showBalance();
  save("xp", xp);
  save("found", found);
  save("money", money);
  renderProfile();
  renderShop();
  renderAwards();
  levelText.textContent = `🏅 Уровень ${Math.floor(xp / 5) + 1} · до следующего сундуков: ${5 - (xp % 5)}`;
  $("chestList").replaceChildren(...[...chests].sort((a, b) => a.price - b.price).map((chest) => {
    const card = document.createElement("button");
    card.className = "banner";
    card.dataset.art = chest.key;
    card.dataset.side = chest.side;
    card.style.cssText = tint(chest);
    card.innerHTML = `<span><small>${escape(chest.hook)}</small><b>${escape(chest.title)}</b><em>⭐ ${chest.price}</em></span>`;
    card.onclick = () => showChest(chest);
    return card;
  }));

  const tasks = [
    { id: "open", text: "Открой 3 сундука", ok: day.opened >= 3, reward: 2 },
    { id: "play", text: "Сыграй в «Поймай рыбку»", ok: day.played, reward: 1 },
    { id: "rare", text: "Найди 5 разных призов", ok: found.length >= 5, reward: 2 },
  ];
  $("taskList").replaceChildren(...tasks.map((task) => {
    const row = document.createElement("div");
    row.className = "task";
    const claimed = day.done.includes(task.id);
    row.innerHTML = `<span>${task.text}</span>
      <button class="btn">${claimed ? "✓" : "+" + task.reward + " ⭐"}</button>`;
    const button = row.querySelector("button");
    button.disabled = claimed || !task.ok;
    button.onclick = () => { day.done.push(task.id); add(task.reward); };
    return row;
  }));

  const rewards = [1, 1, 2, 2, 3, 3, 8];
  if (calendar.count >= 7 && calendar.date !== today) calendar.count = 0;
  $("calendar").replaceChildren(...rewards.map((reward, i) => {
    const card = document.createElement("button");
    const claimed = i < calendar.count;
    const ready = i === calendar.count && calendar.date !== today;
    card.className = "card " + (ready ? "legend" : claimed ? "" : "locked");
    card.disabled = !ready;
    card.innerHTML = `День ${i + 1}<span class="icon">${claimed ? "✅" : "🎁"}</span>⭐ ${reward}`;
    card.onclick = () => { calendar.count++; calendar.date = today; add(reward); };
    return card;
  }));
}

// мини-игра «Поймай рыбку»: одна попытка в 24 часа
const FISH_TIME = 15; // секунд на раунд
const FISH_COOLDOWN = 24 * 60 * 60 * 1000;
// goal: сколько поймать для полной награды; speed: % ширины в секунду; traps: рыбы-ежи
const LEVELS = [
  { name: "Лёгкая", icon: "🐠", goal: 10, reward: 2, fish: 3, speed: 18, size: 52, traps: 0 },
  { name: "Средняя", icon: "🐟", goal: 15, reward: 4, fish: 4, speed: 30, size: 42, traps: 1 },
  { name: "Сложная", icon: "🦈", goal: 20, reward: 7, fish: 5, speed: 46, size: 34, traps: 2 },
];
const fishing = load("fishing", { next: 0, last: "" });
let level = 0;
let playing = false;
const sea = $("sea");

const wait = () => Math.min(Math.max(fishing.next - Date.now(), 0), FISH_COOLDOWN);
const clock = (ms) => [ms / 3600000, (ms / 60000) % 60, (ms / 1000) % 60]
  .map((n) => String(Math.floor(n)).padStart(2, "0")).join(":");

function updateFishing() {
  if (playing) return;
  const left = wait();
  document.querySelectorAll("#levels button").forEach((button, i) => button.classList.toggle("active", i === level));
  $("start").disabled = left > 0;
  $("start").textContent = left > 0 ? `Следующая рыбалка через ${clock(left)}` : "Забросить удочку";
  const chosen = LEVELS[level];
  $("fishInfo").textContent = `Поймай ${chosen.goal} за ${FISH_TIME} секунд: +${chosen.reward} ⭐` +
    (chosen.traps ? ". Рыба-ёж 🐡 отнимает 2" : "");
  $("fishLast").textContent = fishing.last;
}

$("levels").replaceChildren(...LEVELS.map((l, i) => {
  const button = document.createElement("button");
  button.innerHTML = `<span>${l.icon}</span><b>${l.name}</b><i>до ${l.reward} ⭐</i>`;
  button.onclick = () => { if (!playing) { level = i; updateFishing(); } };
  return button;
}));

function runFishing() {
  if (playing || wait() > 0) return;
  playing = true;
  const l = LEVELS[level];
  let caught = 0;
  // попытка тратится сразу, чтобы перезапуском игры нельзя было переиграть
  fishing.next = Date.now() + FISH_COOLDOWN;
  fishing.last = "";
  save("fishing", fishing);
  $("start").disabled = true;
  $("start").textContent = "Клюёт!";
  $("fishLast").textContent = "";
  document.querySelectorAll("#levels button").forEach((button) => (button.disabled = true));

  // рыба заплывает с левого или правого края
  const place = (f, anywhere) => {
    f.dir = Math.random() < 0.5 ? 1 : -1;
    f.x = anywhere ? Math.random() * 80 : f.dir > 0 ? -12 : 100;
    f.y = 6 + Math.random() * 78;
    f.speed = l.speed * (0.8 + Math.random() * 0.4);
    f.el.classList.toggle("back", f.dir > 0);
  };
  const school = Array.from({ length: l.fish + l.traps }, (_, i) => {
    const trap = i >= l.fish;
    const el = document.createElement("button");
    el.className = "swim";
    el.style.fontSize = l.size + "px";
    el.innerHTML = `<span>${trap ? "🐡" : ["🐠", "🐟"][i % 2]}</span>`;
    const f = { el, trap };
    el.onpointerdown = () => {
      caught = Math.max(caught + (trap ? -2 : 1), 0);
      $("fishCount").textContent = `${caught} / ${l.goal}`;
      tg?.HapticFeedback?.impactOccurred(trap ? "heavy" : "light");
      place(f);
    };
    place(f, true);
    return f;
  });
  sea.replaceChildren(...school.map((f) => f.el));
  sea.parentElement.scrollIntoView({ behavior: "smooth", block: "center" });
  $("fishCount").textContent = `0 / ${l.goal}`;

  const started = performance.now();
  let before = started;
  const frame = (now) => {
    const step = Math.min((now - before) / 1000, 0.05);
    before = now;
    const left = Math.max(FISH_TIME - (now - started) / 1000, 0);
    $("timer").textContent = `${Math.ceil(left)} с`;
    $("timeBar").style.width = (left / FISH_TIME) * 100 + "%";
    school.forEach((f) => {
      f.x += f.dir * f.speed * step;
      if (f.x < -14 || f.x > 102) place(f);
      f.el.style.left = f.x + "%";
      f.el.style.top = f.y + "%";
    });
    if (left > 0) return requestAnimationFrame(frame);

    const reward = Math.floor(l.reward * Math.min(caught / l.goal, 1));
    playing = false;
    sea.replaceChildren();
    document.querySelectorAll("#levels button").forEach((button) => (button.disabled = false));
    fishing.last = `Улов: ${caught} из ${l.goal}. Награда: ${reward} ⭐`;
    save("fishing", fishing);
    day.played = true;
    money.won += reward;
    add(reward);
    updateFishing();
  };
  requestAnimationFrame(frame);
}
$("start").onclick = runFishing;
setInterval(updateFishing, 1000);
updateFishing();

$("close").onclick = () => ($("modal").hidden = true);

document.querySelectorAll("[data-tab]").forEach((button) => {
  button.onclick = () => {
    document.querySelectorAll("section, [data-tab]").forEach((el) => el.classList.remove("active"));
    button.classList.add("active");
    $(button.dataset.tab).classList.add("active");
    window.scrollTo(0, 0);
  };
});

render();

// мини-игра «Найди пару»
const pairTitle = document.createElement("div");
pairTitle.className = "pairs-head";
pairTitle.innerHTML = `<h2>Найди пару</h2>
  <p>Одна игра в 24 часа: до 9 ходов +2 ⭐, 10–13 ходов +1 ⭐, дальше 0.<br>Попытка тратится с первого хода.</p>
  <div class="pairs-info">
    <span>Ходы<b id="moves">0</b></span>
    <span>Пары<b id="pairCount">0 / 6</b></span>
  </div>
  <div class="progress"><i id="pairBar"></i></div>`;
const board = document.createElement("div");
board.className = "board";
const pairMessage = document.createElement("p");
pairMessage.className = "pairs-message";
const pairStart = document.createElement("button");
pairStart.className = "btn";
pairStart.textContent = "Новая партия";
$("games").append(pairTitle, board, pairMessage, pairStart);

// чем больше ходов, тем меньше награда
const pairReward = (moves) => (moves <= 9 ? 2 : moves <= 13 ? 1 : 0);

// кд 24 часа: тратится с первого хода
const pairs = load("pairs", { next: 0 });
let pairsBusy = false; // партия начата и ещё не закончена
const pairsWait = () => Math.min(Math.max(pairs.next - Date.now(), 0), FISH_COOLDOWN);

function updatePairs() {
  const left = pairsWait();
  pairStart.disabled = left > 0;
  pairStart.textContent = left > 0 ? `Следующая игра через ${clock(left)}` : "Новая партия";
}
setInterval(updatePairs, 1000);

function deal() {
  if (pairsBusy) return; // вышел в меню и вернулся: партия на месте
  let started = false;
  const icons = ["🐠", "🦀", "🐙", "🐢", "🐬", "🐋"];
  const deck = [...icons, ...icons];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  let first = null, busy = false, found = 0, moves = 0;

  const show = () => {
    $("moves").textContent = moves;
    $("pairCount").textContent = `${found} / ${icons.length}`;
    $("pairBar").style.width = (found / icons.length) * 100 + "%";
  };
  pairMessage.textContent = pairsWait() ? "Отдыхаем, приходи позже" : "Нажми на карточку";
  updatePairs();
  show();

  board.replaceChildren(...deck.map((icon, index) => {
    const card = document.createElement("button");
    card.className = "flip";
    card.style.animationDelay = index * 40 + "ms";
    card.innerHTML = `<span class="inner"><span class="side back"></span><span class="side front">${icon}</span></span>`;
    card.onclick = () => {
      if (busy || card.classList.contains("open") || (!started && pairsWait())) return;
      card.classList.add("open");
      if (!started) {
        started = true;
        pairsBusy = true;
        pairs.next = Date.now() + FISH_COOLDOWN;
        save("pairs", pairs);
        updatePairs();
      }
      if (!first) { first = { card, icon }; return; }

      moves++;
      const previous = first;
      first = null;
      if (previous.icon === icon) {
        found++;
        card.classList.add("matched");
        previous.card.classList.add("matched");
        if (found === icons.length) {
          pairsBusy = false;
          const reward = pairReward(moves);
          pairMessage.textContent = `Победа за ${moves} ходов! ` +
            (reward ? `+${reward} ⭐` : "Слишком много ходов, без награды");
          money.won += reward;
          day.played = true;
          add(reward);
        } else {
          pairMessage.textContent = "Есть пара!";
        }
      } else {
        busy = true;
        pairMessage.textContent = "Не совпало";
        setTimeout(() => {
          card.classList.remove("open");
          previous.card.classList.remove("open");
          busy = false;
        }, 900);
      }
      show();
    };
    return card;
  }));
}

pairStart.onclick = deal;
deal();

// мини-игра «Мины»: ставки только игровыми звёздами
const CELLS = 25;
const minesBox = document.createElement("div");
minesBox.innerHTML = `
  <div class="mines-head"><span><b>МОРСКИЕ МИНЫ</b><small>Открывай клетки и вовремя забирай</small></span></div>
  <p id="minesInfo"></p>
  <div id="field"></div>
  <div class="mines-panel">
    <span class="mines-label">Сумма ставки</span>
    <div class="mines-row">
      <i>⭐</i><input id="bet" type="number" inputmode="numeric" min="1" step="1" value="10">
      <button class="tool" data-bet="half">½</button><button class="tool" data-bet="double">2×</button><button class="tool" data-bet="max">МАКС</button>
    </div>
    <div class="mines-cols">
      <div><span class="mines-label">Мины</span>
        <div class="mines-row"><button class="tool" data-step="-1">−</button><i>💣</i><input id="bombs" type="number" value="3" readonly><button class="tool" data-step="1">+</button></div>
      </div>
      <div><span class="mines-label">Клетки без мин</span><div class="mines-row safe-count">🐚 <b id="safeCount">22</b></div></div>
    </div>
    <div class="presets">${[1, 3, 5, 10, 24].map((n) => `<button class="tool" data-bombs="${n}">${n}</button>`).join("")}</div>
    <button id="mineAction"></button>
  </div>`;
const el = (selector) => minesBox.querySelector(selector);
let round = null;

// множитель растёт с каждой открытой клеткой и тем быстрее, чем больше мин
function multiplier(bombs, opened) {
  let value = 0.95;
  for (let i = 0; i < opened; i++) value *= (CELLS - i) / (CELLS - bombs - i);
  return opened ? value : 1;
}

const betValue = () => {
  const typed = Number(el("#bet").value) || 0;
  return Math.floor(currency === "rub" ? typed / RUB_RATE + 1e-9 : typed);
};
const setBet = (stars) => (el("#bet").value = currency === "rub" ? Math.round(stars * RUB_RATE * 10) / 10 : stars);
const bombValue = () => Math.min(Math.max(Math.floor(Number(el("#bombs").value) || 1), 1), CELLS - 1);
const prize = () => Math.floor(round.bet * multiplier(round.bombs, round.opened));

function updateMines() {
  const action = el("#mineAction");
  minesBox.querySelectorAll("input, .tool").forEach((x) => (x.disabled = Boolean(round)));
  el("#safeCount").textContent = CELLS - bombValue();
  minesBox.querySelectorAll("[data-bombs]").forEach((x) => x.classList.toggle("active", Number(x.dataset.bombs) === bombValue()));
  if (round) {
    action.disabled = !round.opened;
    action.textContent = round.opened ? `Забрать ${prize()} ⭐` : "Открой клетку";
    el("#minesInfo").textContent =
      `Сейчас ×${multiplier(round.bombs, round.opened).toFixed(2)} · следующая ×${multiplier(round.bombs, round.opened + 1).toFixed(2)}`;
    return;
  }
  const bet = betValue();
  el("#minesInfo").textContent = `Первая звезда даст ×${multiplier(bombValue(), 1).toFixed(2)}`;
  action.disabled = bet < 1 || bet > coins;
  action.textContent = bet > coins ? "Не хватает звёзд" : bet < 1 ? "Укажи ставку" : "Начать игру";
}

function drawField() {
  el("#field").replaceChildren(...Array.from({ length: CELLS }, (_, index) => {
    const cell = document.createElement("button");
    cell.className = "cell";
    cell.onclick = () => openCell(cell, index);
    return cell;
  }));
}

function finishRound(message) {
  el("#field").querySelectorAll(".cell").forEach((cell, i) => {
    if (!cell.classList.contains("safe") && !cell.classList.contains("boom")) {
      cell.classList.add("shown");
      cell.textContent = round.mines.has(i) ? "💣" : "⭐";
    }
    cell.disabled = true;
  });
  round = null;
  updateMines();
  el("#minesInfo").textContent = message;
}

function openCell(cell, index) {
  if (!round || cell.classList.contains("safe")) return;
  if (round.mines.has(index)) {
    cell.classList.add("boom");
    cell.textContent = "💥";
    tg?.HapticFeedback?.notificationOccurred("error");
    finishRound(`Мина! Ставка ${round.bet} ⭐ сгорела`);
    return;
  }
  cell.classList.add("safe");
  cell.textContent = "⭐";
  round.opened++;
  if (round.opened === CELLS - round.bombs) cashOut();
  else updateMines();
}

function cashOut() {
  const win = prize();
  money.won += win;
  add(win);
  finishRound(`Забрано ${win} ⭐`);
}

function startRound() {
  const bet = betValue();
  if (bet < 1 || bet > coins) return;
  const bombs = bombValue();
  setBet(bet);
  el("#bombs").value = bombs;
  const mines = new Set();
  while (mines.size < bombs) mines.add(Math.floor(Math.random() * CELLS));
  round = { bet, bombs, mines, opened: 0 };
  money.turnover += bet;
  add(-bet);
  drawField();
  updateMines();
}

el("#mineAction").onclick = () => (round ? cashOut() : startRound());
el("#bet").oninput = updateMines;
minesBox.querySelectorAll(".tool").forEach((button) => {
  button.onclick = () => {
    const { bet, step, bombs } = button.dataset;
    if (bet) {
      const value = { half: betValue() / 2, double: betValue() * 2, max: coins }[bet];
      setBet(Math.max(1, Math.floor(Math.min(value, coins))));
    } else {
      el("#bombs").value = bombs ?? Math.min(Math.max(bombValue() + Number(step), 1), CELLS - 1);
    }
    updateMines();
  };
});
setBet(10);
drawField();
el("#field").querySelectorAll(".cell").forEach((cell) => (cell.disabled = true));
updateMines();

// мини-игра «Через течение»: шагай дальше или забирай
const ROAD_EDGE = 0.93; // перевес игры: чем меньше, тем скромнее выплаты
// safe: шанс пережить шаг; steps: сколько полос; max: самая большая ставка
const ROADS = [
  { name: "Лёгкая", safe: 0.92, steps: 10, max: 100 },
  { name: "Средняя", safe: 0.85, steps: 9, max: 60 },
  { name: "Сложная", safe: 0.75, steps: 8, max: 30 },
  { name: "Хардкор", safe: 0.62, steps: 6, max: 15 },
];
// своего зверя положи в img/hero.webp, пока его нет, переходит черепаха
const HERO_EMOJI = "🐢";

const roadBox = document.createElement("div");
roadBox.innerHTML = `
  <div class="road-wrap">
    <div class="road"><div class="road-track"></div></div>
    <button class="road-arrow prev" aria-label="Назад по дороге">‹</button>
    <button class="road-arrow next" aria-label="Вперёд по дороге">›</button>
  </div>
  <p class="road-info"></p>
  <div class="road-actions"><button class="btn road-go"></button><button class="btn road-take"></button></div>
  <div class="mines-panel">
    <span class="mines-label">Сумма ставки</span>
    <div class="mines-row">
      <i>⭐</i><input class="road-bet" type="number" inputmode="decimal" min="1" step="any" enterkeyhint="done">
      <button class="tool" data-bet="half">½</button><button class="tool" data-bet="double">2×</button><button class="tool" data-bet="max">МАКС</button>
    </div>
    <span class="mines-label road-label">Сложность</span>
    <div class="road-levels">${ROADS.map((r, i) => `<button class="tool" data-road="${i}">${r.name}</button>`).join("")}</div>
  </div>`;
const rq = (selector) => roadBox.querySelector(selector);
const track = rq(".road-track");
const betInput = rq(".road-bet");
let roadLevel = 0;
let run = null; // { bet, step }
let jumping = false;

const roadMult = (level, step) => Math.floor((ROAD_EDGE / level.safe ** step) * 100) / 100;
const roadWin = (bet, step) => Math.floor(bet * roadMult(ROADS[roadLevel], step) + 1e-9);
const roadBet = () => {
  const typed = Number(betInput.value) || 0;
  return Math.floor(currency === "rub" ? typed / RUB_RATE + 1e-9 : typed);
};
const setRoadBet = (stars) => (betInput.value = currency === "rub" ? Math.round(stars * RUB_RATE * 10) / 10 : stars);
// из выигрыша выдаём подарок по его цене, а остаток звёздами
const GIFT_FROM = 35; // с какой суммы на клетке начинают выпадать подарки
function roadPrize(win) {
  if (win < GIFT_FROM) return { gift: null, stars: win };
  const byValue = [...items].sort((a, b) => b.value - a.value);
  // берём подарок не дороже 70% выигрыша, чтобы остались и звёзды
  const gift = byValue.find((i) => i.value <= win * 0.7) ?? byValue.find((i) => i.value <= win) ?? null;
  return { gift, stars: win - (gift?.value ?? 0) };
}
const giftIcon = (gift) => (gift ? gift.name.split(" ")[0] : "⭐");

const hero = document.createElement("div");
hero.className = "hero";
hero.innerHTML = `<span class="hero-art">${HERO_EMOJI}</span><b>OceanUP</b>`;
const heroImage = new Image();
heroImage.onload = () => hero.querySelector(".hero-art").replaceChildren(heroImage);
heroImage.src = "img/hero.webp";

// ставит зверя на берег (0) или на полосу и подкручивает дорогу за ним
function moveHero(step) {
  const x = step ? 84 + (step - 1) * 96 + 6 : 0;
  hero.style.transform = `translateX(${x}px)`;
  rq(".road").scrollTo({ left: Math.max(x - 90, 0), behavior: "smooth" });
}

// ===== катера плывут постоянно, по своей полосе каждый =====
const BOATS = ["🚤", "🛥️", "🚢"];
let traffic = [];
let hit = null; // катер, который сейчас плывёт в черепаху

function makeBoat(lane, y, speed) {
  const el = document.createElement("span");
  el.className = "boat";
  el.textContent = BOATS[Math.floor(Math.random() * BOATS.length)];
  el.style.transform = `translateY(${y}px) rotate(-90deg)`;
  lane.append(el);
  return { el, lane, y, speed };
}
const calmSpeed = () => 80 + Math.random() * 90; // пикселей в секунду

function startTraffic() {
  hit = null;
  traffic = [...track.querySelectorAll(".lane")].map((lane) =>
    makeBoat(lane, -60 - Math.random() * 320, calmSpeed()));
}

let lastFrame = 0;
function sail(now) {
  const step = Math.min((now - lastFrame) / 1000, 0.05);
  lastFrame = now;
  requestAnimationFrame(sail);
  if (!roadBox.offsetParent) return; // игра закрыта
  traffic.forEach((boat) => {
    boat.y += boat.speed * step;
    if (boat.y > track.clientHeight + 10) {
      // пройденная полоса перекрыта, новые катера туда не заплывают
      if (boat.lane.classList.contains("passed")) return boat.el.remove();
      boat.y = -60 - Math.random() * 220;
      boat.speed = calmSpeed();
    }
    boat.el.style.transform = `translateY(${boat.y}px) rotate(-90deg)`;
  });
  traffic = traffic.filter((boat) => boat.el.isConnected);
  if (!hit) return;
  hit.boat.y = Math.min(hit.boat.y + hit.boat.speed * step, track.clientHeight / 2 - 70);
  hit.boat.el.style.transform = `translateY(${hit.boat.y}px) rotate(-90deg)`;
  if (hit.boat.y >= track.clientHeight / 2 - 70 && now >= hit.landed) {
    const { done } = hit;
    hit = null;
    done();
  }
}
requestAnimationFrame(sail);

function buildRoad() {
  const level = ROADS[roadLevel];
  const bet = Math.max(roadBet(), 0);
  track.innerHTML = `<div class="shore"><span>🌴</span><span>⚓</span></div>` +
    Array.from({ length: level.steps }, (_, i) => {
      const mult = roadMult(level, i + 1);
      return `<div class="lane">
        <span class="lane-prize">${giftIcon(roadPrize(roadWin(bet, i + 1)).gift)}</span>
        <span class="lane-win">⭐ ${roadWin(bet, i + 1)}</span>
        <span class="lane-plate"></span>
        <span class="lane-mult">×${mult.toFixed(2)}</span></div>`;
    }).join("");
  hero.className = "hero";
  track.append(hero);
  startTraffic();
  moveHero(0);
}

function updateRoad() {
  const level = ROADS[roadLevel];
  const go = rq(".road-go");
  const take = rq(".road-take");
  roadBox.querySelectorAll(".road-bet, .tool").forEach((x) => (x.disabled = Boolean(run) || jumping));
  roadBox.querySelectorAll("[data-road]").forEach((x, i) => x.classList.toggle("active", i === roadLevel));
  take.hidden = !run;
  if (run) {
    go.disabled = jumping;
    go.textContent = "Шаг вперёд";
    take.disabled = jumping || !run.step;
    if (run.step) {
      const { gift, stars } = roadPrize(roadWin(run.bet, run.step));
      take.textContent = gift ? `Забрать ${giftIcon(gift)} + ${stars} ⭐` : `Забрать ${stars} ⭐`;
    } else take.textContent = "Забрать";
    rq(".road-info").textContent = run.step ? "Идёшь дальше или забираешь?" : "Делай первый шаг";
    return;
  }
  const bet = roadBet();
  go.disabled = jumping || bet < 1 || bet > coins || bet > level.max;
  go.textContent = bet > level.max ? "Ставка выше максимума" : bet > coins ? "Не хватает звёзд" : bet < 1 ? "Укажи ставку" : "Начать игру";
  rq(".road-info").textContent = `Шанс пройти шаг ${Math.round(level.safe * 100)}% · максимум ставки ${level.max} ⭐`;
}

function endRun(message) {
  run = null;
  jumping = false;
  updateRoad();
  rq(".road-info").textContent = message;
}

function takeRoad() {
  if (!run || jumping || !run.step) return;
  const win = roadWin(run.bet, run.step);
  const { gift, stars } = roadPrize(win);
  if (gift) gain(gift);
  money.won += win;
  add(stars);
  hero.classList.add("happy");
  endRun(gift ? `Твой приз: ${gift.name} и ${stars} ⭐` : `Забрано ${stars} ⭐`);
}

function stepRoad() {
  if (jumping) return;
  if (!run) {
    const bet = roadBet();
    if (bet < 1 || bet > coins || bet > ROADS[roadLevel].max) return;
    setRoadBet(bet);
    buildRoad();
    run = { bet, step: 0 };
    money.turnover += bet;
    add(-bet);
    updateRoad();
    // показываем поле вместе с кнопками
    rq(".road").scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  const level = ROADS[roadLevel];
  const next = run.step + 1;
  const lane = track.querySelectorAll(".lane")[next - 1];
  const alive = Math.random() < level.safe;
  jumping = true;
  updateRoad();
  moveHero(next);
  hero.classList.remove("hop");
  hero.getBoundingClientRect();
  hero.classList.add("hop");
  const ambient = traffic.find((boat) => boat.lane === lane);
  const landed = performance.now() + 250;
  const crash = () => {
    hero.classList.add("dead");
    lane.classList.add("crash");
    tg?.HapticFeedback?.notificationOccurred("error");
    endRun(`Сбило катером! Ставка ${bet} ⭐ сгорела`);
  };
  const bet = run.bet;

  if (!alive) {
    ambient?.el.remove();
    traffic = traffic.filter((b) => b !== ambient);
    const hitY = track.clientHeight / 2 - 70;
    hit = { boat: makeBoat(lane, -60, (hitY + 60) / 0.25), landed, done: crash };
    return;
  }

  // полоса пройдена: катер успевает уплыть, новые не заходят
  if (ambient) {
    if (ambient.y > -50) ambient.speed = 520;
    else {
      ambient.el.remove();
      traffic = traffic.filter((b) => b !== ambient);
    }
  }
  setTimeout(() => {
    lane.classList.add("passed");
    run.step = next;
    jumping = false;
    tg?.HapticFeedback?.impactOccurred("light");
    if (next === level.steps) return takeRoad();
    updateRoad();
  }, 450);
}

const roadView = rq(".road");
let drag = null;
roadView.onpointerdown = (event) => {
  if (event.pointerType === "mouse") drag = { x: event.clientX, left: roadView.scrollLeft };
};
window.addEventListener("pointermove", (event) => {
  if (drag) roadView.scrollLeft = drag.left - (event.clientX - drag.x);
});
window.addEventListener("pointerup", () => (drag = null));
roadView.addEventListener("wheel", (event) => {
  if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
  const before = roadView.scrollLeft;
  roadView.scrollLeft += event.deltaY;
  if (roadView.scrollLeft !== before) event.preventDefault();
}, { passive: false });
rq(".road-arrow.prev").onclick = () => roadView.scrollBy({ left: -192, behavior: "smooth" });
rq(".road-arrow.next").onclick = () => roadView.scrollBy({ left: 192, behavior: "smooth" });

rq(".road-go").onclick = stepRoad;
rq(".road-take").onclick = takeRoad;
betInput.oninput = () => { buildRoad(); updateRoad(); };
roadBox.querySelectorAll("[data-road]").forEach((button) => {
  button.onclick = () => {
    roadLevel = Number(button.dataset.road);
    setRoadBet(Math.min(roadBet(), ROADS[roadLevel].max));
    buildRoad();
    updateRoad();
  };
});
roadBox.querySelectorAll("[data-bet]").forEach((button) => {
  button.onclick = () => {
    const { max } = ROADS[roadLevel];
    const value = { half: roadBet() / 2, double: roadBet() * 2, max }[button.dataset.bet];
    setRoadBet(Math.max(1, Math.floor(Math.min(value, max, coins))));
    buildRoad();
    updateRoad();
  };
});
setRoadBet(5);
buildRoad();
updateRoad();

// меню игр: плашка открывает свою игру
const gamesTab = $("games");
const fishingBox = document.createElement("div");
const pairsBox = document.createElement("div");
const menu = document.createElement("div");
const backToGames = document.createElement("button");
backToGames.className = "btn";
backToGames.textContent = "← Все игры";

const parts = [...gamesTab.children];
const split = parts.indexOf(pairTitle);
fishingBox.append(...parts.slice(0, split));
pairsBox.append(...parts.slice(split));
menu.innerHTML = "<h2>Игры</h2>";

function showGame(box) {
  menu.hidden = Boolean(box);
  backToGames.hidden = !box;
  fishingBox.hidden = box !== fishingBox;
  pairsBox.hidden = box !== pairsBox;
  minesBox.hidden = box !== minesBox;
  if (box === minesBox) updateMines();
  roadBox.hidden = box !== roadBox;
  if (box === roadBox && !run) { buildRoad(); updateRoad(); }
}

[
  { box: fishingBox, art: "img/game-fishing.webp", hook: "🎣 Раз в сутки", title: "БОЛЬШОЙ УЛОВ", reward: "до 7 ⭐" },
  { box: pairsBox, art: "img/game-pairs.webp", hook: "🧠 Проверь память", title: "НАЙДИ ПАРУ", reward: "до 2 ⭐ раз в сутки" },
  { box: minesBox, art: "img/game-mines.webp", hook: "💣 Рискни", title: "МОРСКИЕ МИНЫ", reward: "Ставка ⭐" },
].forEach((game) => {
  const button = document.createElement("button");
  button.className = "banner game";
  if (game.box === minesBox) button.classList.add("tall");
  button.style.backgroundImage = `url(${game.art})`;
  button.dataset.art = game.art.match(/game-(\w+)/)[1];
  button.innerHTML = `<span><small>${game.hook}</small><b>${game.title}</b><em>${game.reward}</em></span>`;
  button.onclick = () => {
    if (game.box === pairsBox) deal();
    showGame(game.box);
  };
  menu.append(button);
});

const roadButton = document.createElement("button");
roadButton.className = "banner game upBanner";
roadButton.dataset.art = "road";
roadButton.innerHTML = `<span class="upArrow">${HERO_EMOJI}</span><span><small>🌊 Шаг за шагом</small><b>ЧЕРЕЗ ТЕЧЕНИЕ</b><em>до ×16</em></span>`;
roadButton.onclick = () => showGame(roadBox);
menu.append(roadButton);

backToGames.onclick = () => showGame(null);
menu.classList.add("gameMenu");
minesBox.querySelector(".mines-head")?.setAttribute("data-art", "mines");
gamesTab.querySelector(".fish-head")?.setAttribute("data-art", "fishing");
fishingBox.querySelector(".fish-head")?.setAttribute("data-art", "fishing");
gamesTab.append(menu, backToGames, fishingBox, pairsBox, minesBox, roadBox);
showGame(null);
document.querySelector('nav [data-tab="games"]').addEventListener("click", () => showGame(null));

// ===== ОКНО ВЫИГРЫША: продать или улучшить =====
const winBox = document.createElement("div");
winBox.id = "winBox";
winBox.hidden = true;
document.body.append(winBox);

function showWin(chest, gifts, stars) {
  let left = [...gifts];
  const draw = () => {
    if (!left.length) {
      winBox.hidden = true;
      update(chest);
      return;
    }
    const total = left.reduce((sum, i) => sum + sellValue(i), 0);
    winBox.innerHTML = `<div class="winCard">
      <h3>Твой улов!</h3>
      ${stars ? `<p>и ещё ⭐ +${stars} уже на балансе</p>` : ""}
      <div class="winList">${left
        .map((item, n) => {
          const [emoji, ...words] = item.name.split(" ");
  const name = words.join(" ");
          return `<div class="winRow"><span class="winIcon ${item.type}">${emoji}</span>
            <b>${name}<small>⭐ ${sellValue(item)}</small></b>
            <button data-sell="${n}">Продать</button>
            <button class="up" data-up="${n}">Улучшить</button></div>`;
        })
        .join("")}</div>
      ${left.length > 1 ? `<button class="btn" data-all>Продать всё за ${total} ⭐</button>` : ""}
      <button class="ghost" data-keep>Оставить себе</button>
    </div>`;
    winBox.querySelectorAll("[data-sell]").forEach((button) => {
      button.onclick = () => {
        sell(left.splice(Number(button.dataset.sell), 1)[0]);
        draw();
      };
    });
    winBox.querySelectorAll("[data-up]").forEach((button) => {
      button.onclick = () => {
        winBox.hidden = true;
        page.hidden = true;
        openUpgrade(left[Number(button.dataset.up)]);
      };
    });
    const all = winBox.querySelector("[data-all]");
    if (all) all.onclick = () => { left.forEach(sell); left = []; draw(); };
    winBox.querySelector("[data-keep]").onclick = () => { left = []; draw(); };
  };
  winBox.hidden = false;
  draw();
}

// ===== АПГРЕЙД ПОДАРКОВ =====
const UP_EDGE = 0.9; // шанс = 90% от (цена твоего подарка / цена цели)
const UP_MAX = 0.75; // но не больше 75%
const upPage = document.createElement("div");
upPage.id = "upgrade";
upPage.hidden = true;
document.body.append(upPage);

let source = null;
let target = null;
let upgrading = false;
let upMessage = "";

const chanceOf = (from, to) => Math.min(UP_MAX, (UP_EDGE * from.value) / to.value);
const better = () => items.filter((i) => source && i.value > source.value).sort((a, b) => a.value - b.value);

const giftCard = (item, attr, extraText, active) => {
  const [emoji, ...words] = item.name.split(" ");
  const name = words.join(" ");
  return `<button class="drop ${item.type}${active ? " picked" : ""}" ${attr}>
    <small>${extraText}</small><span class="icon">${emoji}</span><b>${name}</b><i>⭐ ${item.value}</i></button>`;
};
// свои анимированные значки вместо эмодзи
const SLOT_ART = {
  gift: `<svg class="fx fx-gift" viewBox="0 0 100 100" aria-hidden="true">
    <circle class="spin" cx="50" cy="50" r="44" stroke-dasharray="3 9"/>
    <circle class="spin back-spin" cx="50" cy="50" r="36" stroke-dasharray="60 170"/>
    <g class="bob">
      <path d="M33 50h34v20a4 4 0 0 1-4 4H37a4 4 0 0 1-4-4zM50 50v24"/>
      <g class="lid"><path d="M29 40h42v10H29zM50 40v10M50 40c-4-11-17-9-12-3 2 3 7 3 12 3s10 0 12-3c5-6-8-8-12 3"/></g>
    </g>
    <g class="sparks"><path d="M22 24v8M18 28h8"/><path d="M78 66v8M74 70h8"/><path d="M79 22v6M76 25h6"/></g>
  </svg>`,
  target: `<svg class="fx fx-target" viewBox="0 0 100 100" aria-hidden="true">
    <circle class="spin" cx="50" cy="50" r="44" stroke-dasharray="40 29"/>
    <circle class="ping" cx="50" cy="50" r="30"/><circle class="ping late" cx="50" cy="50" r="30"/>
    <path d="M50 2v14M50 84v14M2 50h14M84 50h14"/>
    <g class="rise"><path d="M36 50l14-13 14 13"/><path d="M36 64l14-13 14 13"/></g>
  </svg>`,
};

const slot = (item, empty) => {
  if (!item) return `<div class="slot empty">${SLOT_ART[empty[0]]}<p>${empty[1]}</p></div>`;
  const [emoji, ...words] = item.name.split(" ");
  const name = words.join(" ");
  return `<div class="slot ${item.type}"><span class="icon">${emoji}</span><b>${name}</b><i>⭐ ${item.value}</i></div>`;
};

function openUpgrade(item) {
  source = item && owned[item.name] ? item : null;
  target = source ? better()[0] ?? null : null;
  upMessage = "";
  upPage.hidden = false;
  upPage.scrollTop = 0;
  drawUpgrade();
}

let shownChance = 0;
function countUp(element, to) {
  const from = shownChance;
  const started = performance.now();
  shownChance = to;
  const frame = (now) => {
    const t = Math.min((now - started) / 600, 1);
    element.textContent = (from + (to - from) * (1 - (1 - t) ** 3)).toFixed(1) + "%";
    if (t < 1 && element.isConnected) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function drawUpgrade() {
  if (source && !owned[source.name]) source = target = null;
  const chance = source && target ? chanceOf(source, target) : 0;
  const mine = items.filter((i) => owned[i.name]);
  upPage.innerHTML = `
    <div class="chestHead">
      <button id="upBack">‹ Назад</button>
    </div>
    <h2 class="upTitle"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l7-7 7 7M5 19l7-7 7 7"/></svg>Апгрейд</h2>
    <div class="slots ${source && target ? "ready" : ""}">
      <div class="flow" aria-hidden="true"><i></i><i></i><i></i></div>
      ${slot(source, ["gift", "Выбери подарок"])}
      ${slot(target, ["target", "Выбери цель"])}
    </div>
    <div class="machine upMachine">
      <div class="dial" style="--p:${chance * 100}%">
        <svg class="orbit ticks" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" pathLength="360" stroke-dasharray="1 5"/></svg>
        <svg class="orbit arcs" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" pathLength="360" stroke-dasharray="50 130"/></svg>
        <span class="wave"></span><span class="wave late"></span>
        <div class="dialCore"><b>${(chance * 100).toFixed(1)}%</b><span>шанс</span></div>
        <div id="needle"><i></i></div>
      </div>
      <p id="upResult">${upMessage}</p>
      <button class="btn" id="upGo">${source && target ? "Улучшить" : "Выбери подарок и цель"}</button>
      <div class="quick">${[["×2", 2], ["×4", 4], ["×8", 8], ["35%", 0.35], ["55%", 0.55], ["75%", 0.75]]
        .map(([label, v]) => `<button data-quick="${v}">${label}</button>`)
        .join("")}</div>
    </div>
    <div class="upPanel">
    <h3 class="dropTitle">Мои подарки</h3>
    ${mine.length
      ? `<div class="drops">${mine.map((i) => giftCard(i, `data-src="${items.indexOf(i)}"`, "× " + owned[i.name], i === source)).join("")}</div>`
      : `<p class="upEmpty">Пока пусто. Открой сундук, чтобы получить подарок.</p>`}
    ${source ? `<button class="ghost" id="upSell">Продать ${source.name} за ${sellValue(source)} ⭐</button>` : ""}
    </div>
    <div class="upPanel">
    <h3 class="dropTitle">Цели</h3>
    ${better().length
      ? `<div class="drops">${better().map((i) => giftCard(i, `data-dst="${items.indexOf(i)}"`, (chanceOf(source, i) * 100).toFixed(1) + "%", i === target)).join("")}</div>`
      : `<p class="upEmpty">${source ? "Это уже самый дорогой подарок" : "Сначала выбери свой подарок"}</p>`}
    </div>`;

  countUp(upPage.querySelector(".dialCore b"), chance * 100);
  const q = (selector) => upPage.querySelector(selector);
  const all = (selector) => upPage.querySelectorAll(selector);
  q("#upBack").onclick = () => (upPage.hidden = true);
  q("#upGo").disabled = !source || !target;
  q("#upGo").onclick = runUpgrade;
  all("[data-src]").forEach((button) => {
    button.onclick = () => {
      source = items[button.dataset.src];
      target = better()[0] ?? null;
      upMessage = "";
      drawUpgrade();
    };
  });
  all("[data-dst]").forEach((button) => {
    button.onclick = () => {
      target = items[button.dataset.dst];
      upMessage = "";
      drawUpgrade();
      upPage.scrollTop = 0;
    };
  });
  all("[data-quick]").forEach((button) => {
    const v = Number(button.dataset.quick);
    button.disabled = !better().length;
    button.onclick = () => {
      // ×2, ×4, ×8 ищут цену цели, проценты ищут шанс
      const gap = (i) => Math.abs(v > 1 ? i.value - source.value * v : chanceOf(source, i) - v);
      target = better().reduce((best, i) => (gap(i) < gap(best) ? i : best));
      upMessage = "";
      drawUpgrade();
    };
  });
  if (source) q("#upSell").onclick = () => { sell(source); drawUpgrade(); };
}

function runUpgrade() {
  if (upgrading || !source || !target || !owned[source.name]) return;
  upgrading = true;
  const chance = chanceOf(source, target);
  const roll = Math.random();
  const win = roll < chance;
  const from = source;
  const to = target;
  owned[from.name]--;
  money.turnover += from.value;
  if (win) {
    gain(to);
    money.won += to.value;
  }
  render();

  const seconds = Math.min(Math.max(spinSound.duration || 3.7, 2), 8);
  upPage.querySelectorAll("button").forEach((button) => (button.disabled = true));
  $("me").disabled = true;
  upPage.querySelector("#upResult").textContent = "Крутим...";
  upPage.scrollTop = 0;
  const needle = upPage.querySelector("#needle");
  upPage.classList.add("charging");
  upPage.style.setProperty("--spin-time", seconds + "s");
  needle.getBoundingClientRect();
  needle.style.transition = `transform ${seconds}s cubic-bezier(.1, .8, .2, 1)`;
  needle.style.transform = `rotate(${5 * 360 + roll * 360}deg)`;
  if (hasSpinSound && !muted) {
    spinSound.currentTime = 0;
    spinSound.play().catch(() => {});
  }

  setTimeout(() => {
    spinSound.pause();
    tg?.HapticFeedback?.notificationOccurred(win ? "success" : "error");
    upPage.querySelector("#upResult").textContent = win ? `Успех! Теперь у тебя ${to.name}` : `Не повезло, ${from.name} утонул`;
    upPage.classList.remove("charging");
    upPage.classList.add(win ? "won" : "lost");
    // даём посмотреть, где остановилась стрелка
    setTimeout(() => {
      upPage.classList.remove("won", "lost");
      upgrading = false;
      $("me").disabled = false;
      upMessage = upPage.querySelector("#upResult").textContent;
      source = win ? to : owned[from.name] ? from : null;
      target = source ? better()[0] ?? null : null;
      drawUpgrade();
    }, 1800);
  }, seconds * 1000 + 200);
}

// плашка апгрейда в меню игр
const upEntry = document.createElement("button");
upEntry.className = "banner game upBanner";
upEntry.dataset.art = "upgrade";
upEntry.innerHTML = `<span class="upArrow">🔱</span><span><small>⚡ Рискни подарком</small><b>АПГРЕЙД</b><em>Подарки ⬆</em></span>`;
upEntry.onclick = () => openUpgrade();
menu.append(upEntry);

// ===== ШАПКА: всегда сверху, в том числе в сундуке и апгрейде =====
const header = document.querySelector("header");
const fitHeader = () => document.documentElement.style.setProperty("--head", header.offsetHeight + 12 + "px");
new ResizeObserver(fitHeader).observe(header);
fitHeader();
// нажатие на аватарку закрывает открытую страницу и ведёт в профиль
$("me").addEventListener("click", () => {
  page.hidden = true;
  upPage.hidden = true;
});

// ===== АДМИН-ПАНЕЛЬ =====
// ID админов из профиля, нескольких пиши через запятую
const ADMIN_IDS = [5246066513];

const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);

if (user?.id) {
  const idText = document.createElement("p");
  idText.className = "my-id";
  idText.textContent = `Твой ID: ${user.id}`;
  $("profile").append(idText);
}

// ================= КОДЫ НА ЗВЁЗДЫ =================
// У сайта нет сервера, поэтому админ не может менять чужой баланс напрямую.
// Вместо этого он подписывает код секретным ключом, а игрок вводит его у себя.
// В игре лежит только открытый ключ (keys.js): проверить код им можно, подделать нельзя.
const ECDSA = { name: "ECDSA", namedCurve: "P-256" };
const SIGN = { name: "ECDSA", hash: "SHA-256" };
const toText = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const toBytes = (text) => Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const encode = (text) => new TextEncoder().encode(text);

const redeemBox = document.createElement("div");
redeemBox.className = "redeem";
redeemBox.innerHTML = `<b>🎟 Код на звёзды</b>
  <input type="text" placeholder="Вставь код" autocomplete="off" autocapitalize="off">
  <button class="btn">Получить</button><p></p>`;
$("stats").after(redeemBox);
redeemBox.querySelector("button").onclick = async () => {
  const input = redeemBox.querySelector("input");
  const answer = await redeem(input.value.trim());
  redeemBox.querySelector("p").textContent = answer;
  if (answer.startsWith("Начислено")) input.value = "";
};

let redeeming = false;
async function redeem(code) {
  if (redeeming) return "Подожди секунду";
  redeeming = true;
  try {
    const [mark, id, amount, nonce, until, signature] = code.split(".");
    if (mark !== "OU" || !signature) return "Это не похоже на код";
    if (!window.OCEAN_ADMIN_KEY) return "Коды ещё не включены";
    const key = await crypto.subtle.importKey("raw", toBytes(window.OCEAN_ADMIN_KEY), ECDSA, false, ["verify"]);
    const real = await crypto.subtle.verify(SIGN, key, toBytes(signature), encode([mark, id, amount, nonce, until].join(".")));
    if (!real) return "Код неверный";
    if (Number(id) !== user?.id) return "Этот код выдан другому игроку";
    if (Date.now() > Number(until)) return "Срок кода истёк";
    const used = load("codes", {});
    if (used[nonce]) return "Этот код уже использован";
    Object.keys(used).forEach((old) => used[old] < Date.now() && delete used[old]);
    used[nonce] = Number(until);
    save("codes", used);
    add(Number(amount));
    return `Начислено ⭐ ${amount}`;
  } catch {
    return "Не получилось проверить код";
  } finally {
    redeeming = false;
  }
}

// секретный ключ админа: в его личном облаке Telegram или на этом устройстве
const cloudStore = tg?.isVersionAtLeast?.("6.9") ? tg.CloudStorage : null;
const readSecret = () => new Promise((done) => {
  const local = localStorage.getItem("adminKey");
  if (local || !cloudStore) return done(local);
  cloudStore.getItem("adminKey", (error, value) => done(error ? null : value || null));
});
function writeSecret(value) {
  localStorage.setItem("adminKey", value);
  cloudStore?.setItem("adminKey", value);
}

// ================= ИНСТРУМЕНТЫ АДМИНА =================
function adminTools(panel) {
  const tools = document.createElement("div");
  tools.className = "tools";
  tools.innerHTML = `
    <b>💸 Звёзды игроку</b>
    <input id="giveId" type="text" inputmode="numeric" placeholder="Telegram ID игрока">
    <input id="giveSum" type="number" inputmode="numeric" placeholder="Сколько ⭐">
    <button class="btn" id="giveMake">Создать код</button>
    <details><summary>Ключ для кодов</summary>
      <button class="btn" id="keyMake">Создать ключ (один раз)</button>
      <button class="btn" id="keyShow">Показать keys.js</button>
      <button class="btn" id="keyBackup">Резервная копия ключа</button>
      <input id="keyPaste" type="text" placeholder="Вставить резервную копию">
      <button class="btn" id="keyRestore">Восстановить ключ</button>
    </details>
    <b>📦 Свои кейсы</b>
    <input id="caseTitle" type="text" maxlength="28" placeholder="Название">
    <input id="caseHook" type="text" maxlength="28" placeholder="Подпись, например 🔥 Хит">
    <input id="casePrice" type="number" inputmode="numeric" placeholder="Цена в ⭐">
    <label>Цвет свечения <input id="caseColor" type="color" value="#2f8dff"></label>
    <p>Нажми на подарки. Первый выбранный будет в центре обложки.</p>
    <div id="casePick"></div>
    <button class="btn" id="caseAdd">Добавить кейс</button>
    <div id="caseMine"></div>
    <button class="btn" id="caseExport">Скопировать cases.js</button>
    <p id="adminSay"></p>
    <textarea id="adminOut" rows="4" readonly hidden></textarea>`;
  panel.append(tools);
  const q = (id) => tools.querySelector("#" + id);
  const say = (text) => (q("adminSay").textContent = text);
  async function give(text, note) {
    q("adminOut").hidden = false;
    q("adminOut").value = text;
    try {
      await navigator.clipboard.writeText(text);
      say(`Скопировано. ${note}`);
    } catch {
      say(`Выдели и скопируй текст ниже. ${note}`);
    }
  }
  const keysFile = (open) => `// открытый ключ для проверки кодов, его можно выкладывать\nwindow.OCEAN_ADMIN_KEY = "${open}";\n`;
  const openFrom = (jwk) => toText(Uint8Array.from([4, ...toBytes(jwk.x), ...toBytes(jwk.y)]));

  q("keyMake").onclick = async () => {
    if (await readSecret()) return say("Ключ уже есть. Нажми «Показать keys.js»");
    const pair = await crypto.subtle.generateKey(ECDSA, true, ["sign", "verify"]);
    const jwk = await crypto.subtle.exportKey("jwk", pair.privateKey);
    writeSecret(JSON.stringify(jwk));
    give(keysFile(openFrom(jwk)), "Вставь это в keys.js и залей на GitHub");
  };
  q("keyShow").onclick = async () => {
    const secret = await readSecret();
    if (!secret) return say("Ключа пока нет");
    give(keysFile(openFrom(JSON.parse(secret))), "Это содержимое keys.js");
  };
  q("keyBackup").onclick = async () => {
    const secret = await readSecret();
    if (!secret) return say("Ключа пока нет");
    give(secret, "СЕКРЕТ: никому не отправляй и не клади на GitHub");
  };
  q("keyRestore").onclick = async () => {
    try {
      const jwk = JSON.parse(q("keyPaste").value);
      await crypto.subtle.importKey("jwk", jwk, ECDSA, false, ["sign"]);
      writeSecret(JSON.stringify(jwk));
      q("keyPaste").value = "";
      say("Ключ восстановлен");
    } catch {
      say("Это не похоже на ключ");
    }
  };
  q("giveMake").onclick = async () => {
    const id = q("giveId").value.trim();
    const amount = Math.floor(Number(q("giveSum").value));
    if (!/^\d{5,15}$/.test(id)) return say("Впиши Telegram ID цифрами (игрок видит его в профиле)");
    if (!(amount > 0 && amount <= 1000000)) return say("Сумма от 1 до 1 000 000");
    const secret = await readSecret();
    if (!secret) return say("Сначала создай ключ");
    const key = await crypto.subtle.importKey("jwk", JSON.parse(secret), ECDSA, false, ["sign"]);
    const nonce = toText(crypto.getRandomValues(new Uint8Array(6)));
    const text = ["OU", id, amount, nonce, Date.now() + 7 * 864e5].join(".");
    give(`${text}.${toText(await crypto.subtle.sign(SIGN, key, encode(text)))}`, "Отправь код игроку, действует 7 дней");
  };

  const picked = [];
  q("casePick").replaceChildren(...items.map((item) => {
    const emoji = item.name.split(" ")[0];
    const button = document.createElement("button");
    button.type = "button";
    button.title = item.name;
    button.innerHTML = `<span class="drop"><span class="icon">${emoji}</span></span><small>${item.value}</small>`;
    button.onclick = () => {
      const at = picked.indexOf(emoji);
      if (at < 0) picked.push(emoji);
      else picked.splice(at, 1);
      button.classList.toggle("on", at < 0);
    };
    return button;
  }));

  function refresh() {
    reloadCustom();
    render();
    q("caseMine").replaceChildren(...myCases().map((c) => {
      const row = document.createElement("div");
      row.innerHTML = `<span>${escape(c.title)} · ${c.price} ⭐</span><button type="button">Удалить</button>`;
      row.querySelector("button").onclick = () => {
        save("myCases", myCases().filter((other) => other.id !== c.id));
        refresh();
      };
      return row;
    }));
  }
  q("caseAdd").onclick = () => {
    const title = q("caseTitle").value.trim().toUpperCase();
    const price = Math.floor(Number(q("casePrice").value));
    if (!title) return say("Впиши название");
    if (!(price > 0)) return say("Впиши цену");
    if (picked.length < 3) return say("Выбери хотя бы 3 подарка");
    if (!fits(price, picked)) return say("Цена слишком большая для таких подарков: выбери дороже подарки или снизь цену");
    save("myCases", [...myCases(), { id: Date.now(), title, hook: q("caseHook").value.trim(), price,
      color: q("caseColor").value, hero: picked[0], gifts: [...picked] }]);
    refresh();
    say("Кейс добавлен. Игроки увидят его после обновления cases.js на GitHub");
  };
  q("caseExport").onclick = () =>
    give(`// кейсы из админ-панели\nwindow.OCEAN_CASES = ${JSON.stringify(myCases(), null, 2)};\n`, "Замени этим всё в cases.js и залей на GitHub");
  setTimeout(refresh);
}

if (isLocal || ADMIN_IDS.includes(user?.id)) {
  const panel = document.createElement("div");
  panel.className = "admin";
  panel.innerHTML = `<b>🛠 Админ-панель</b>
    <input type="number" inputmode="numeric" value="1000">
    <button class="btn" data-act="add">Выдать ⭐</button>
    <button class="btn" data-act="set">Поставить баланс</button>
    <button class="btn" data-act="reset">Сбросить все кд</button>`;
  const input = panel.querySelector("input");
  panel.querySelectorAll("button").forEach((button) => {
    button.onclick = () => {
      // рыбалка, найди пару, дневные задания и календарь снова доступны
      if (button.dataset.act === "reset") {
        fishing.next = 0;
        fishing.last = "";
        save("fishing", fishing);
        pairs.next = 0;
        pairsBusy = false;
        save("pairs", pairs);
        day.done = [];
        calendar.date = "";
        render();
        updateFishing();
        return deal();
      }
      const value = Math.floor(Number(input.value) || 0);
      add(button.dataset.act === "set" ? Math.max(value, 0) - coins : Math.max(value, -coins));
    };
  });
  $("stats").after(panel);
  adminTools(panel);
}

// ===== ТЕЛЕФОН: без приближения и с убирающейся клавиатурой =====
// iPhone не всегда слушается viewport, поэтому жест двумя пальцами гасим сами
["gesturestart", "gesturechange"].forEach((type) =>
  document.addEventListener(type, (event) => event.preventDefault(), { passive: false }));
document.addEventListener("touchmove", (event) => {
  if (event.touches.length > 1) event.preventDefault();
}, { passive: false });

// тап мимо поля или «Готово» убирают клавиатуру
const typing = () => (document.activeElement?.tagName === "INPUT" ? document.activeElement : null);
document.addEventListener("pointerup", (event) => {
  if (event.target.tagName !== "INPUT") typing()?.blur();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Enter") typing()?.blur();
});
document.querySelectorAll('input[type="number"]').forEach((input) => (input.enterKeyHint = "done"));