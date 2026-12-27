// лента LIVE: настоящие выпадения игроков, их хранит воркер (worker.js)
(() => {
  const base = String(window.STARTON?.checkUrl || "").trim().replace(/\/+$/, "");
  const LIMIT = 20;
  const byName = new Map(items.map((i) => [i.name, i]));
  const tg = window.Telegram?.WebApp;
  const myName = String(tg?.initDataUnsafe?.user?.first_name || "Игрок").slice(0, 24);
  let mine = [];
  try { mine = JSON.parse(localStorage.getItem("myDrops")) || []; } catch {}
  let shared = null; // null, пока сервер не ответил: тогда показываем свои

  const box = document.createElement("div"); // не section: секции это вкладки
  box.id = "live";
  box.innerHTML = `<div class="live-tag"><b><i></i>LIVE</b></div><div class="live-row"></div>`;
  document.querySelector("main").prepend(box);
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

  async function refresh() {
    // пока ты листаешь ленту или приложение свёрнуто, не обновляем
    if (!base || document.hidden || row.scrollLeft > 10) return;
    try {
      const answer = await fetch(`${base}/live`);
      const data = await answer.json();
      if (Array.isArray(data)) shared = data;
    } catch {}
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
      .then(refresh)
      .catch(() => {});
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
  setInterval(refresh, 20000);
  document.addEventListener("visibilitychange", refresh);
})();
