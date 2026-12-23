const tg = window.Telegram?.WebApp;
tg?.ready();
tg?.expand();

const $ = (id) => document.getElementById(id);
const load = (key, fallback) => JSON.parse(localStorage.getItem(key)) ?? fallback;
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const today = new Date().toDateString();

// ================= НАСТРОЙКА ПРИЗОВ И ШАНСОВ =================
// weight это вес: чем больше число, тем чаще выпадает приз.
// Проценты в сундуках пересчитываются и показываются игроку сами.
// type: "" обычный, "rare" редкий, "epic" эпический, "legend" легендарный.
const items = [
  { name: "💝 Сердце", type: "", weight: 30 },
  { name: "🧸 Мишка", type: "", weight: 25 },
  { name: "🎁 Подарок", type: "", weight: 20 },
  { name: "🌹 Роза", type: "", weight: 18 },
  { name: "🍬 Леденец", type: "", weight: 18 },
  { name: "🎂 Торт", type: "rare", weight: 12 },
  { name: "💐 Букет", type: "rare", weight: 10 },
  { name: "🎅 Колпак", type: "rare", weight: 10 },
  { name: "🚀 Ракета", type: "rare", weight: 8 },
  { name: "🏮 Фонарь", type: "rare", weight: 8 },
  { name: "🎒 Рюкзак", type: "epic", weight: 5 },
  { name: "🐸 Лягушка", type: "epic", weight: 4 },
  { name: "🐈‍⬛ Котик", type: "epic", weight: 4 },
  { name: "🏆 Кубок", type: "epic", weight: 3 },
  { name: "💍 Кольцо", type: "legend", weight: 1 },
  { name: "👑 Корона", type: "legend", weight: 0.5 },
];

// собираем содержимое сундука по эмодзи
const pool = (...icons) => items.filter((i) => icons.includes(i.name.split(" ")[0]));

const chests = [
  { icon: "🎄", name: "Новогодний", art: "img/chest-gift.webp", title: "ПОД ЁЛКОЙ", hook: "🔥 Новогодний хит", price: 40, pool: pool("🍬", "🧸", "🎅", "🏮", "💍") },
  { icon: "🪸", name: "Риф", art: "img/chest-pearl.webp", title: "МИЛЫЙ СЮРПРИЗ", hook: "⚡ Лёгкий старт", price: 10, pool: pool("💝", "🧸", "🎁", "🌹", "🎂", "💐") },
  { icon: "🌑", name: "Глубина", art: "img/chest-dolphin.webp", title: "БЕЗДНА ЗОВЁТ", hook: "🚀 А вдруг котик?", price: 30, pool: pool("🌹", "🚀", "🏮", "🎒", "🐸", "🐈‍⬛") },
  { icon: "⚓", name: "Затонувший корабль", art: "img/chest-anchor.webp", title: "ОХОТА ЗА КОРОНОЙ", hook: "👑 Легенды внутри", price: 60, pool: pool("🚀", "🎒", "🐸", "🏆", "💍", "👑") },
];
// ==============================================================

let coins = load("coins", 50);
const owned = load("oceanup", {});
let day = load("day", {});
if (day.date !== today) day = { date: today, opened: 0, played: false, done: [] };
const calendar = load("calendar", { count: 0, date: "" });

// уровни и продажа дубликатов
const sellPrice = { "": 2, rare: 8, epic: 25, legend: 80 };
let xp = load("xp", 0);

const levelText = document.createElement("p");
const sellButton = document.createElement("button");
sellButton.className = "btn";
$("chestList").before(levelText);
$("collection").before(sellButton);

// по одной копии каждого вида остаётся в коллекции
const extra = () => items.reduce(
  (sum, i) => sum + Math.max((owned[i.name] || 0) - 1, 0) * sellPrice[i.type], 0);

sellButton.onclick = () => {
  const total = extra();
  items.forEach((i) => { if (owned[i.name] > 1) owned[i.name] = 1; });
  add(total);
};

function pick(pool) {
  let n = Math.random() * pool.reduce((sum, i) => sum + i.weight, 0);
  return pool.find((i) => (n -= i.weight) < 0) ?? pool[pool.length - 1];
}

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
  const [icon, name] = item.name.split(" ");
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
    <p>🧰 Трать их на сундуки и собирай коллекцию призов.</p>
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

const icon = (item) => item.name.split(" ")[0];
const rarity = { "": "обычный", rare: "редкий", epic: "эпический", legend: "легенда" };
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
      <p class="balance">⭐ <span id="pageCoins"></span></p>
    </div>
    <div class="banner chestArt" style="background-image:url(${chest.art})"><span><small>${chest.hook}</small><b>${chest.title}</b></span></div>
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
        const [emoji, name] = i.name.split(" ");
        return `<div class="drop ${i.type}"><small>${((i.weight / total) * 100).toFixed(1)}%</small>
          <span class="icon">${emoji}</span><b>${name}</b>
          <em>${rarity[i.type]}</em><i>⭐ ${sellPrice[i.type]}</i></div>`;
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
  $("pageCoins").textContent = coins;
  page.querySelectorAll("#counts button[data-count]").forEach((button) => {
    button.classList.toggle("active", Number(button.dataset.count) === count);
    button.disabled = spinning;
  });
  $("back").disabled = spinning;
  $("spin").disabled = spinning || coins < price;
  $("spin").textContent = spinning ? "Крутим..."
    : coins < price ? `Не хватает ⭐ ${price - coins}`
    : `Открыть за ${price} ⭐`;
}

function spin(chest) {
  if (spinning || coins < chest.price * count) return;
  spinning = true;
  coins -= chest.price * count;
  const wins = Array.from({ length: count }, () => pick(chest.pool));
  wins.forEach((win) => (owned[win.name] = (owned[win.name] || 0) + 1));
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
    const summary = {};
    wins.forEach((w) => (summary[w.name] = (summary[w.name] || 0) + 1));
    $("result").textContent = Object.entries(summary)
      .map(([name, n]) => (n > 1 ? `${name} ×${n}` : name))
      .join(", ");
    update(chest);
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

function renderProfile() {
  const found = items.filter((i) => owned[i.name]);
  // список items идёт от частых к редким, значит последний найденный самый редкий
  const rarest = found[found.length - 1]?.name ?? "пока нет";
  const stats = [
    ["Уровень", Math.floor(xp / 5) + 1, "level"],
    ["Сундуков", xp, "chests"],
    ["Коллекция", `${found.length} из ${items.length}`, "book"],
    ["Самая редкая", rarest.replace(/^\S+ (?=\S)/, found.length ? "" : "$&"), "gem"],
  ];
  $("stats").innerHTML = stats
    .map(([label, value, art]) => `<div class="stat" style="background-image:url(img/stat-${art}.webp)">
      <span>${label}</span><b class="${String(value).length > 5 ? "long" : ""}">${value}</b></div>`)
    .join("");
}

// магазин оформления
const shop = {
  bg: [
    { id: "sea", icon: "❄️", name: "Зима", price: 0, value: "url(img/bg-winter.webp) center / cover no-repeat #0b2750" },
    { id: "sunset", icon: "🌅", name: "Закат", price: 100, value: "linear-gradient(#c2556b, #2a1745)" },
    { id: "abyss", icon: "🌌", name: "Бездна", price: 250, value: "linear-gradient(#1b1a4a, #02020c)" },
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
          if (!confirm(`Купить «${skin.name}» за ${skin.price} звёзд?`)) return;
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
  const found = items.filter((i) => owned[i.name]).length;
  const list = [
    { id: "first", text: "Первый сундук", now: xp, goal: 1, reward: 10 },
    { id: "open25", text: "Открой 25 сундуков", now: xp, goal: 25, reward: 60 },
    { id: "open100", text: "Открой 100 сундуков", now: xp, goal: 100, reward: 250 },
    { id: "half", text: "Найди 4 приза", now: found, goal: 4, reward: 40 },
    { id: "all", text: "Собери всю коллекцию", now: found, goal: items.length, reward: 500 },
  ];

  $("achievements").replaceChildren(...list.map((a) => {
    const row = document.createElement("div");
    const claimed = awards.includes(a.id);
    row.className = "task";
    row.innerHTML = `<span>${a.text}<br><small>${Math.min(a.now, a.goal)} из ${a.goal}</small></span>
      <button class="btn">${claimed ? "✓" : "+" + a.reward}</button>`;
    const button = row.querySelector("button");
    button.disabled = claimed || a.now < a.goal;
    button.onclick = () => { awards.push(a.id); add(a.reward); };
    return row;
  }));
}

function render() {
  save("coins", coins);
  save("oceanup", owned);
  save("day", day);
  save("calendar", calendar);
  $("coins").textContent = coins;
  save("xp", xp);
  renderProfile();
  renderShop();
  renderAwards();
  levelText.textContent = `🏅 Уровень ${Math.floor(xp / 5) + 1} · до следующего сундуков: ${5 - (xp % 5)}`;
  sellButton.textContent = `Продать дубликаты +${extra()} ⭐`;
  sellButton.disabled = extra() === 0;

  $("chestList").replaceChildren(...chests.map((chest) => {
    const card = document.createElement("button");
    card.className = "banner";
    card.style.backgroundImage = `url(${chest.art})`;
    card.innerHTML = `<span><small>${chest.hook}</small><b>${chest.title}</b><em>⭐ ${chest.price}</em></span>`;
    card.onclick = () => showChest(chest);
    return card;
  }));

  $("collection").innerHTML = items.map((i) => {
    const [icon, name] = i.name.split(" ");
    const count = owned[i.name] || 0;
    return `<div class="card ${i.type} ${count ? "" : "locked"}">
      <span class="icon">${icon}</span>${name}<br>× ${count}</div>`;
  }).join("");

  const tasks = [
    { id: "open", text: "Открой 3 сундука", ok: day.opened >= 3, reward: 20 },
    { id: "play", text: "Сыграй в «Поймай рыбку»", ok: day.played, reward: 10 },
    { id: "rare", text: "Найди 5 разных призов", ok: Object.keys(owned).length >= 5, reward: 30 },
  ];
  $("taskList").replaceChildren(...tasks.map((task) => {
    const row = document.createElement("div");
    row.className = "task";
    const claimed = day.done.includes(task.id);
    row.innerHTML = `<span>${task.text}</span>
      <button class="btn">${claimed ? "✓" : "+" + task.reward}</button>`;
    const button = row.querySelector("button");
    button.disabled = claimed || !task.ok;
    button.onclick = () => { day.done.push(task.id); add(task.reward); };
    return row;
  }));

  const rewards = [20, 25, 30, 35, 40, 50, 100];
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

// мини-игра
const fish = $("fish");
function moveFish() {
  fish.style.left = Math.random() * 80 + "%";
  fish.style.top = Math.random() * 80 + "%";
}

$("start").onclick = () => {
  let left = 15;
  $("start").disabled = true;
  fish.hidden = false;
  moveFish();
  $("timer").textContent = `Осталось: ${left} с`;
  const timer = setInterval(() => {
    $("timer").textContent = `Осталось: ${--left} с`;
    if (left % 2 === 0) moveFish();
    if (left === 0) {
      clearInterval(timer);
      fish.hidden = true;
      $("start").disabled = false;
      day.played = true;
      render();
    }
  }, 1000);
};
fish.onclick = () => { add(1); moveFish(); };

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
  <p>Открой все пары и получи +10 ⭐</p>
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

function deal() {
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
  pairMessage.textContent = "Нажми на карточку";
  show();

  board.replaceChildren(...deck.map((icon, index) => {
    const card = document.createElement("button");
    card.className = "flip";
    card.style.animationDelay = index * 40 + "ms";
    card.innerHTML = `<span class="inner"><span class="side back"></span><span class="side front">${icon}</span></span>`;
    card.onclick = () => {
      if (busy || card.classList.contains("open")) return;
      card.classList.add("open");
      if (!first) { first = { card, icon }; return; }

      moves++;
      const previous = first;
      first = null;
      if (previous.icon === icon) {
        found++;
        card.classList.add("matched");
        previous.card.classList.add("matched");
        if (found === icons.length) {
          pairMessage.textContent = `Победа за ${moves} ходов! +10 ⭐`;
          day.played = true;
          add(10);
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
      <div><span class="mines-label">Звёзды на поле</span><div class="mines-row safe-count">⭐ <b id="safeCount">22</b></div></div>
    </div>
    <div class="presets">${[1, 3, 5, 10, 24].map((n) => `<button class="tool" data-bombs="${n}">${n}</button>`).join("")}</div>
    <button id="mineAction"></button>
  </div>`;
const el = (selector) => minesBox.querySelector(selector);
let round = null;

// множитель растёт с каждой открытой клеткой и тем быстрее, чем больше мин
function multiplier(bombs, opened) {
  let value = 0.97;
  for (let i = 0; i < opened; i++) value *= (CELLS - i) / (CELLS - bombs - i);
  return opened ? value : 1;
}

const betValue = () => Math.floor(Number(el("#bet").value) || 0);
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
  add(win);
  finishRound(`Забрано ${win} ⭐`);
}

function startRound() {
  const bet = betValue();
  if (bet < 1 || bet > coins) return;
  const bombs = bombValue();
  el("#bet").value = bet;
  el("#bombs").value = bombs;
  const mines = new Set();
  while (mines.size < bombs) mines.add(Math.floor(Math.random() * CELLS));
  round = { bet, bombs, mines, opened: 0 };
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
      el("#bet").value = Math.max(1, Math.floor(Math.min(value, coins)));
    } else {
      el("#bombs").value = bombs ?? Math.min(Math.max(bombValue() + Number(step), 1), CELLS - 1);
    }
    updateMines();
  };
});
drawField();
el("#field").querySelectorAll(".cell").forEach((cell) => (cell.disabled = true));
updateMines();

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
}

[
  { box: fishingBox, art: "img/game-fishing.webp", hook: "🎣 15 секунд азарта", title: "БОЛЬШОЙ УЛОВ", reward: "+1 ⭐ за рыбку" },
  { box: pairsBox, art: "img/game-pairs.webp", hook: "🧠 Проверь память", title: "НАЙДИ ПАРУ", reward: "+10 ⭐" },
  { box: minesBox, art: "img/game-mines.webp", hook: "💣 Рискни", title: "МОРСКИЕ МИНЫ", reward: "Ставка ⭐" },
].forEach((game) => {
  const button = document.createElement("button");
  button.className = "banner game";
  if (game.box === minesBox) button.classList.add("tall");
  button.style.backgroundImage = `url(${game.art})`;
  button.innerHTML = `<span><small>${game.hook}</small><b>${game.title}</b><em>${game.reward}</em></span>`;
  button.onclick = () => {
    if (game.box === pairsBox) deal();
    showGame(game.box);
  };
  menu.append(button);
});

backToGames.onclick = () => showGame(null);
gamesTab.append(menu, backToGames, fishingBox, pairsBox, minesBox);
showGame(null);
document.querySelector('nav [data-tab="games"]').addEventListener("click", () => showGame(null));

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

if (isLocal || ADMIN_IDS.includes(user?.id)) {
  const panel = document.createElement("div");
  panel.className = "admin";
  panel.innerHTML = `<b>🛠 Админ-панель</b>
    <input type="number" inputmode="numeric" value="1000">
    <button class="btn" data-act="add">Выдать ⭐</button>
    <button class="btn" data-act="set">Поставить баланс</button>`;
  const input = panel.querySelector("input");
  panel.querySelectorAll("button").forEach((button) => {
    button.onclick = () => {
      const value = Math.floor(Number(input.value) || 0);
      add(button.dataset.act === "set" ? Math.max(value, 0) - coins : Math.max(value, -coins));
    };
  });
  $("stats").after(panel);
}