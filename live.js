// лента LIVE: настоящие выпадения игроков, их хранит воркер (worker.js)
(() => {
  // если в starton.js адрес пустой, берём адрес воркера отсюда
  const base = String(window.STARTON?.checkUrl || "https://proud-butterfly-380e.misaborisenko835.workers.dev").trim().replace(/\/+$/, "");
  const LIMIT = 20;
  const byName = new Map(items.map((i) => [i.name, i]));
  const tg = window.Telegram?.WebApp;
  const myName = String(tg?.initDataUnsafe?.user?.first_name || "Игрок").slice(0, 24);
  let mine = [];
  try { mine = JSON.parse(localStorage.getItem("myDrops")) || []; } catch {}
  let shared = null; // null, пока сервер не ответил: тогда показываем свои

  const box = document.createElement("div"); // не section: секции это вкладки
  box.id = "live";
  box.innerHTML = `<div class="live-tag"><b><i></i>LIVE</b><small hidden></small></div><div class="live-row"></div>`;
  // между шапкой и страницей: остаётся на виду в сундуках и играх
  const header = document.querySelector("header");
  header.after(box);
  // окна игр открываются сразу под лентой
  const fit = () => {
    const root = document.documentElement.style;
    root.setProperty("--live-top", header.offsetHeight + "px");
    root.setProperty("--head", header.offsetHeight + box.offsetHeight + 4 + "px");
  };
  fit();
  window.addEventListener("resize", () => setTimeout(fit, 50));
  if (window.ResizeObserver) {
    const watch = new ResizeObserver(fit);
    watch.observe(header);
    watch.observe(box);
  }
  setTimeout(fit, 500);
  const row = box.querySelector(".live-row");

  function card(d) {
    const el = document.createElement("div");
    el.className = "live-card " + byName.get(d.g).type;
    el.innerHTML = `<span class="stat-gift"></span><span><b></b><em></em></span>`;
    // имена приходят от других людей: только textContent, без HTML
    el.querySelector(".stat-gift").textContent = d.g.split(" ")[0];
    el.querySelector("b").textContent = String(d.n).slice(0, 24);
    el.querySelector("em").textContent = d.g.split(" ").slice(1).join(" ");
    return el;
  }

  let shown = "";
  function draw() {
    const list = (shared ?? [...mine].reverse()).filter((d) => d && byName.has(d.g)).slice(0, LIMIT);
    const key = JSON.stringify(list);
    if (key === shown) return; // ничего нового: ленту не дёргаем
    shown = key;
    if (!list.length) row.innerHTML = `<p>Здесь появятся выбитые подарки</p>`;
    else row.replaceChildren(...list.map(card));
  }

  // если сервер не отвечает, админ видит причину прямо под словом LIVE
  const admin = ADMIN_IDS.includes(tg?.initDataUnsafe?.user?.id);
  const status = box.querySelector("small");
  const report = (problem) => {
    status.hidden = !admin || !problem;
    status.textContent = problem;
  };
  if (!base) report("нет адреса");

  async function refresh() {
    // пока ты листаешь ленту или приложение свёрнуто, не обновляем
    if (!base || document.hidden || row.scrollLeft > 10) return;
    try {
      const answer = await fetch(`${base}/live`, { cache: "no-store" });
      const data = await answer.json();
      if (Array.isArray(data)) {
        shared = data;
        report("");
      } else report("ошибка " + answer.status);
    } catch {
      report("нет связи");
    }
    draw();
  }

  // несколько подарков за один прокрут уходят одним запросом
  const queue = new Map();
  function send(delay) {
    const gifts = queue.get(delay);
    queue.delete(delay);
    mine = [...mine, ...gifts.map((g) => ({ n: myName, g }))].slice(-LIMIT);
    try { localStorage.setItem("myDrops", JSON.stringify(mine)); } catch {}
    draw();
    if (!base || !tg?.initData) return;
    fetch(`${base}/drop`, { method: "POST", body: JSON.stringify({ init: tg.initData, gifts }), keepalive: true })
      .then((answer) => (answer.ok ? refresh() : report("отказ " + answer.status)))
      .catch(() => report("нет связи"));
  }

  // задержка, чтобы лента не выдала приз раньше, чем докрутится анимация
  window.LIVE = {
    drop(gift, delay = 9000) {
      if (!queue.has(delay)) {
        queue.set(delay, []);
        setTimeout(() => send(delay), delay);
      }
      queue.get(delay).push(gift.name);
    },
  };

  draw();
  refresh();
  setInterval(refresh, 15000);
  document.addEventListener("visibilitychange", refresh);
})();
