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
  { name: "🐙 Осьминог", type: "rare", weight: 12 },
  { name: "🐢 Черепаха", type: "rare", weight: 8 },
  { name: "🐬 Дельфин", type: "epic", weight: 4 },
  { name: "🦈 Акула", type: "epic", weight: 2 },
  { name: "🐋 Кит", type: "legend", weight: 1 },
];

const chests = [
  { icon: "🪸", name: "Риф", price: 10, pool: items.slice(0, 5) },
  { icon: "🌑", name: "Глубина", price: 30, pool: items.slice(2, 7) },
  { icon: "⚓", name: "Затонувший корабль", price: 60, pool: items.slice(3) },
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

function open(chest) {
  if (coins < chest.price) return;
  coins -= chest.price;
  const win = pick(chest.pool);
  owned[win.name] = (owned[win.name] || 0) + 1;
  day.opened++;
  xp++;
  render();

  $("modal").hidden = false;
  $("close").disabled = true;
  let steps = 0;
  const spin = setInterval(() => {
    const item = ++steps < 18 ? pick(chest.pool) : win;
    const [icon, name] = item.name.split(" ");
    $("drop").textContent = icon;
    $("dropName").textContent = name;
    if (steps === 18) {
      clearInterval(spin);
      $("close").disabled = false;
      tg?.HapticFeedback?.notificationOccurred("success");
    }
  }, 90);
}

function render() {
  save("coins", coins);
  save("oceanup", owned);
  save("day", day);
  save("calendar", calendar);
  $("coins").textContent = coins;
  save("xp", xp);
  levelText.textContent = `⭐ Уровень ${Math.floor(xp / 5) + 1} · до следующего сундуков: ${5 - (xp % 5)}`;
  sellButton.textContent = `Продать дубликаты +${extra()} 🦪`;
  sellButton.disabled = extra() === 0;

  $("chestList").replaceChildren(...chests.map((chest) => {
    const card = document.createElement("button");
    card.className = "card";
    card.disabled = coins < chest.price;
    card.innerHTML = `<span class="icon">${chest.icon}</span>${chest.name}<br>🦪 ${chest.price}`;
    card.onclick = () => open(chest);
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