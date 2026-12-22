const tg = window.Telegram?.WebApp;
tg?.ready();
tg?.expand();

const $ = (id) => document.getElementById(id);
const load = (key, fallback) => JSON.parse(localStorage.getItem(key)) ?? fallback;
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const today = new Date().toDateString();

// шанс выпадения задаётся весом: чем больше, тем чаще
const items = [
  { name: "🐚 Ракушка", type: "", weight: 30 },
  { name: "🐠 Рыбка", type: "", weight: 25 },
  { name: "🦀 Краб", type: "", weight: 18 },
  { name: "🐡 Фугу", type: "", weight: 16 },
  { name: "🐧 Пингвин", type: "", weight: 16 },
  { name: "🐙 Осьминог", type: "rare", weight: 12 },
  { name: "🦑 Кальмар", type: "rare", weight: 10 },
  { name: "⛄ Снеговик", type: "rare", weight: 10 },
  { name: "🐢 Черепаха", type: "rare", weight: 8 },
  { name: "🦞 Лобстер", type: "rare", weight: 8 },
  { name: "🪼 Медуза", type: "epic", weight: 5 },
  { name: "🐬 Дельфин", type: "epic", weight: 4 },
  { name: "🦭 Тюлень", type: "epic", weight: 4 },
  { name: "🦈 Акула", type: "epic", weight: 2 },
  { name: "🐋 Кит", type: "legend", weight: 1 },
  { name: "🧜‍♀️ Русалка", type: "legend", weight: 0.5 },
];

// собираем содержимое сундука по эмодзи
const pool = (...icons) => items.filter((i) => icons.includes(i.name.split(" ")[0]));

const chests = [
  { icon: "🎄", name: "Новогодний", price: 40, pool: pool("🐠", "🐧", "⛄", "🦭", "🐋") },
  { icon: "🪸", name: "Риф", price: 10, pool: pool("🐚", "🐠", "🦀", "🐡", "🐙", "🐢") },
  { icon: "🌑", name: "Глубина", price: 30, pool: pool("🦀", "🐙", "🦑", "🪼", "🐬", "🦈") },
  { icon: "⚓", name: "Затонувший корабль", price: 60, pool: pool("🦑", "🦞", "🐬", "🦈", "🐋", "🧜‍♀️") },
];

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
soundButton.textContent = muted ? "🔇" : "🔊";
soundButton.onclick = () => {
  muted = !muted;
  save("mute", muted);
  soundButton.textContent = muted ? "🔇" : "🔊";
};
document.querySelector("header .balance").before(soundButton);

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

function celebrate(wins) {
  const rare = wins.some((w) => w.type === "epic" || w.type === "legend");
  (rare ? [523, 659, 784, 1047] : [523, 784]).forEach((f, i) => beep(f, i * 0.12, 0.25));
  if (!rare) return;
  for (let i = 0; i < 60; i++) {
    const piece = document.createElement("i");
    piece.className = "confetti";
    piece.style.left = Math.random() * 100 + "%";
    piece.style.background = `hsl(${Math.random() * 360} 90% 60%)`;
    piece.style.animationDelay = Math.random() * 0.5 + "s";
    piece.onanimationend = () => piece.remove();
    document.body.append(piece);
  }
}

// пузырьки на фоне
for (let i = 0; i < 12; i++) {
  const bubble = document.createElement("i");
  bubble.className = "bubble";
  bubble.style.left = Math.random() * 100 + "%";
  bubble.style.width = bubble.style.height = 6 + Math.random() * 14 + "px";
  bubble.style.animationDuration = 8 + Math.random() * 10 + "s";
  bubble.style.animationDelay = -Math.random() * 15 + "s";
  document.body.append(bubble);
}

// приветствие для новичка, показывается один раз
if (!load("seen", false)) {
  const welcome = document.createElement("div");
  welcome.id = "welcome";
  welcome.innerHTML = `<div class="box">
    <img class="logo" src="logo.png" alt="OceanUP">
    <h2>Добро пожаловать!</h2>
    <p>🦪 Жемчужины зарабатываются в играх, заданиях и ежедневных бонусах.</p>
    <p>🧰 Трать их на сундуки и собирай морских жителей.</p>
    <p>👤 В профиле можно купить фоны и рамки.</p>
    <p><small>Жемчужины игровые: их нельзя купить или вывести.</small></p>
    <button class="btn">Нырнуть!</button>
  </div>`;
  welcome.querySelector("button").onclick = () => {
    save("seen", true);
    welcome.remove();
  };
  document.body.append(welcome);
}

function showChest(chest) {
  const total = chest.pool.reduce((sum, i) => sum + i.weight, 0);
  page.innerHTML = `
    <button class="btn" id="back">← Назад</button>
    <h2>${chest.icon} ${chest.name}</h2>
    <p>Баланс: 🦪 ${coins}</p>
    <button class="btn" id="one">Открыть · ${chest.price} 🦪</button>
    <button class="btn" id="five">×5 · ${chest.price * 5} 🦪</button>
    <h3>Что внутри</h3>
    <div class="grid three">${chest.pool
      .map((i) => card(i, `<br>${((i.weight / total) * 100).toFixed(1)}%`))
      .join("")}</div>`;
  page.hidden = false;
  $("back").onclick = () => (page.hidden = true);
  $("one").disabled = coins < chest.price;
  $("five").disabled = coins < chest.price * 5;
  $("one").onclick = () => open(chest, 1);
  $("five").onclick = () => open(chest, 5);
}

function open(chest, count) {
  if (coins < chest.price * count) return;
  coins -= chest.price * count;
  const wins = Array.from({ length: count }, () => pick(chest.pool));
  wins.forEach((win) => (owned[win.name] = (owned[win.name] || 0) + 1));
  day.opened += count;
  xp += count;
  render();

  $("modal").hidden = false;
  $("close").disabled = true;
  $("dropName").textContent = "Открываем...";

  const finish = (text) => {
    celebrate(wins);
    $("dropName").textContent = text;
    $("close").disabled = false;
    showChest(chest);
    tg?.HapticFeedback?.notificationOccurred("success");
  };

  if (count > 1) {
    $("drop").innerHTML = `<div class="grid three">${wins.map((w) => card(w)).join("")}</div>`;
    return finish("Твой улов!");
  }

  // лента: выигранный предмет стоит на 26-м месте
  const reel = Array.from({ length: 30 }, (_, i) => (i === 25 ? wins[0] : pick(chest.pool)));
  $("drop").innerHTML = `<div class="reel"><div class="strip">${reel
    .map((i) => `<span>${i.name.split(" ")[0]}</span>`)
    .join("")}</div></div>`;
  const strip = $("drop").querySelector(".strip");
  strip.getBoundingClientRect();
  strip.style.transform = `translateX(${$("drop").clientWidth / 2 - (25 * 80 + 40)}px)`;
  ticks();
  setTimeout(() => finish(wins[0].name), 3200);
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
}

function renderProfile() {
  const found = items.filter((i) => owned[i.name]);
  // список items идёт от частых к редким, значит последний найденный самый редкий
  const rarest = found[found.length - 1]?.name ?? "пока нет";
  const stats = [
    ["⭐ Уровень", Math.floor(xp / 5) + 1],
    ["🧰 Открыто сундуков", xp],
    ["📖 Коллекция", `${found.length} из ${items.length}`],
    ["💎 Самая редкая", rarest],
  ];
  $("stats").innerHTML = stats
    .map(([label, value]) => `<div class="card">${label}<h3>${value}</h3></div>`)
    .join("");
}

// магазин оформления
const shop = {
  bg: [
    { id: "sea", icon: "🌊", name: "Море", price: 0, value: "linear-gradient(#075a7d, #031827)" },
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
  document.body.style.background = `${current("bg").value} fixed`;
  $("avatar").style.borderColor = $("avatarStub").style.borderColor = current("frame").value;

  for (const type of ["bg", "frame"]) {
    $(type === "bg" ? "shopBg" : "shopFrame").replaceChildren(...shop[type].map((skin) => {
      const button = document.createElement("button");
      const have = skins.owned.includes(skin.id);
      const active = skins[type] === skin.id;
      button.className = "card" + (active ? " legend" : "");
      button.disabled = !have && coins < skin.price;
      button.innerHTML = `<span class="icon">${skin.icon}</span>${skin.name}<br>` +
        (active ? "✓ Выбрано" : have ? "Выбрать" : `🦪 ${skin.price}`);
      button.onclick = () => {
        if (!have) {
          if (!confirm(`Купить «${skin.name}» за ${skin.price} жемчужин?`)) return;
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
    { id: "half", text: "Найди 4 жителей", now: found, goal: 4, reward: 40 },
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
  levelText.textContent = `⭐ Уровень ${Math.floor(xp / 5) + 1} · до следующего сундуков: ${5 - (xp % 5)}`;
  sellButton.textContent = `Продать дубликаты +${extra()} 🦪`;
  sellButton.disabled = extra() === 0;

  $("chestList").replaceChildren(...chests.map((chest) => {
    const card = document.createElement("button");
    card.className = "card";
    card.innerHTML = `<span class="icon">${chest.icon}</span>${chest.name}<br>🦪 ${chest.price}`;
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
    { id: "rare", text: "Найди 5 разных жителей", ok: Object.keys(owned).length >= 5, reward: 30 },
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
    card.innerHTML = `День ${i + 1}<span class="icon">${claimed ? "✅" : "🎁"}</span>🦪 ${reward}`;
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

document.querySelectorAll("nav button").forEach((button) => {
  button.onclick = () => {
    document.querySelectorAll("section, nav button").forEach((el) => el.classList.remove("active"));
    button.classList.add("active");
    $(button.dataset.tab).classList.add("active");
    window.scrollTo(0, 0);
  };
});

render();

// мини-игра «Найди пару»
const pairTitle = document.createElement("h2");
pairTitle.textContent = "Найди пару";
const pairInfo = document.createElement("p");
const pairStart = document.createElement("button");
pairStart.className = "btn";
pairStart.textContent = "Новая партия";
const board = document.createElement("div");
board.className = "grid three";
board.style.marginTop = "12px";
$("games").append(pairTitle, pairInfo, pairStart, board);
pairInfo.textContent = "Открой все пары. За каждую партию +10 🦪";

pairStart.onclick = () => {
  const icons = ["🐠", "🦀", "🐙", "🐢", "🐬", "🐋"];
  const deck = [...icons, ...icons].sort(() => Math.random() - 0.5);
  let first = null, busy = false, found = 0;
  pairInfo.textContent = "Ищи пары!";

  board.replaceChildren(...deck.map((icon) => {
    const card = document.createElement("button");
    card.className = "card";
    card.innerHTML = '<span class="icon">🌊</span>';
    card.onclick = () => {
      if (busy || card === first?.card || card.disabled) return;
      card.firstChild.textContent = icon;
      if (!first) { first = { card, icon }; return; }

      if (first.icon === icon) {
        card.disabled = first.card.disabled = true;
        first = null;
        if (++found === icons.length) {
          pairInfo.textContent = "Все пары найдены! +10 🦪";
          day.played = true;
          add(10);
        }
      } else {
        busy = true;
        const previous = first.card;
        first = null;
        setTimeout(() => {
          previous.firstChild.textContent = card.firstChild.textContent = "🌊";
          busy = false;
        }, 700);
      }
    };
    return card;
  }));
};