// лента LIVE: только настоящие выпадения, выдуманных игроков здесь нет
(() => {
  const base = String(window.STARTON?.liveUrl || "").replace(/\/+$/, "");
  const LIMIT = 20;
  const byName = new Map(items.map((i) => [i.name, i]));
  const myName = String(window.Telegram?.WebApp?.initDataUnsafe?.user?.first_name || "Игрок").slice(0, 24);
  let mine = [];
  try { mine = JSON.parse(localStorage.getItem("myDrops")) || []; } catch {}
  const shared = {}; // записи из общей базы по ключу

  const box = document.createElement("div"); // не section: секции это вкладки
  box.id = "live";
  box.innerHTML = `<div class="live-tag"><b><i></i>LIVE</b></div><div class="live-row"></div>`;
  document.querySelector("main").prepend(box);
  const row = box.querySelector(".live-row");

  // ---- предпросмотр ленты: выдуманные выпадения только для аккаунтов из preview.js и Live Server ----
  const PREVIEW = window.PREVIEW || {};
  const viewer = isLocal || (PREVIEW.ids || []).includes(window.Telegram?.WebApp?.initDataUnsafe?.user?.id);
  const NAMES = (PREVIEW.names || []).map((n) => String(n).replace("@", ""));
  const preview = viewer && PREVIEW.on !== false && NAMES.length > 0;
  // дороже 70 000 не берём; 45 000–70 000 очень редко; дешёвые чаще дорогих
  const usual = items.filter((i) => i.value <= 45000);
  const rare = items.filter((i) => i.value > 45000 && i.value <= 70000);
  const randomOf = (list) => list[Math.floor(Math.random() * list.length)];
  function demoGift() {
    if (rare.length && Math.random() < 0.01) return randomOf(rare);
    let roll = Math.random() * usual.reduce((sum, i) => sum + i.value ** -0.6, 0);
    return usual.find((i) => (roll -= i.value ** -0.6) <= 0) ?? usual[0];
  }
  const demoEntry = () => ({ n: randomOf(NAMES), g: demoGift().name });
  let fakes = [];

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

  function draw() {
    const list = preview ? fakes : (base ? Object.keys(shared).sort().map((key) => shared[key]) : mine)
      .filter((d) => d && byName.has(d.g)).slice(-LIMIT).reverse();
    if (!list.length) {
      row.innerHTML = `<p>Здесь появятся выбитые подарки</p>`;
      return;
    }
    row.replaceChildren(...list.map(card));
  }

  if (preview) {
    fakes = Array.from({ length: 60 }, demoEntry);
    // сначала каждый ник по одному разу, в случайном порядке
    [...NAMES].sort(() => Math.random() - 0.5).slice(0, 60).forEach((name, i) => (fakes[i].n = name));
    setInterval(() => {
      // пока ты листаешь ленту, она не дёргается
      if (document.hidden || row.scrollLeft > 10) return;
      const entry = demoEntry();
      fakes = [entry, ...fakes].slice(0, 60);
      row.prepend(card(entry));
      row.lastElementChild.remove();
    }, 2500);
  }

  // задержка, чтобы лента не выдала приз раньше, чем докрутится анимация
  window.LIVE = {
    drop(gift, delay = 9000) {
      setTimeout(() => {
        const entry = { n: myName, g: gift.name, v: gift.value };
        mine = [...mine, entry].slice(-LIMIT);
        try { localStorage.setItem("myDrops", JSON.stringify(mine)); } catch {}
        if (base) {
          fetch(`${base}/live.json`, { method: "POST", body: JSON.stringify({ ...entry, t: { ".sv": "timestamp" } }) })
            .catch(() => {});
        } else draw();
      }, delay);
    },
  };

  draw();
  if (!base || !window.EventSource) return;
  // база сама присылает новые записи, пока приложение открыто
  const stream = new EventSource(`${base}/live.json?orderBy=${encodeURIComponent('"$key"')}&limitToLast=${LIMIT}`);
  const update = (event) => {
    const { path, data } = JSON.parse(event.data);
    if (path === "/") {
      if (event.type === "put") Object.keys(shared).forEach((key) => delete shared[key]);
      Object.assign(shared, data || {});
    } else {
      const key = path.split("/")[1];
      if (data) shared[key] = data;
      else delete shared[key];
    }
    draw();
  };
  stream.addEventListener("put", update);
  stream.addEventListener("patch", update);
})();
