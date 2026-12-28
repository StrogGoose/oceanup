// Сохранение прогресса: главная копия лежит на сервере (воркер), по ID аккаунта Telegram.
// Один аккаунт в любых клиентах (Telegram, AyuGram, компьютер) видит одно и то же.
(() => {
  const keys = ["coins", "oceanup", "day", "calendar", "xp", "awards", "seen", "found", "money", "fishing", "pairs", "codes", "stats30", "rocket"];
  const url = String(window.STARTON?.checkUrl || "https://proud-butterfly-380e.misaborisenko835.workers.dev").trim().replace(/\/+$/, "") + "/sync";
  // до этой даты старый прогресс устройства один раз объединяется с основным
  const MERGE_UNTIL = Date.parse("2027-01-11");
  const app = window.Telegram?.WebApp;
  const uid = app?.initDataUnsafe?.user?.id;
  const cloud = app?.isVersionAtLeast?.("6.9") ? app.CloudStorage : null;
  const original = Storage.prototype.setItem;
  const put = (key, value) => original.call(localStorage, key, value);
  let started = false, frozen = false, sending = false, timer = 0, meta = null;

  // статус сохранения виден в профиле
  const status = document.createElement("p");
  status.textContent = "☁️ Прогресс только на этом устройстве";
  document.getElementById("profile")?.append(status);
  const say = (text) => (status.textContent = "☁️ " + text);

  function start() {
    if (started) return;
    started = true;
    // по очереди: игре «Шторм» нужен уже загруженный app.js
    ["app.js?v=106", "storm.js?v=103", "rocket.js?v=2", "quests.js?v=1", "live.js?v=105"].forEach((src) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = false;
      document.body.append(script);
    });
  }

  // вне Telegram (например, в Live Server) играем без сервера
  if (!app?.initData || !uid) return start();

  const read = () => Object.fromEntries(keys.map((k) => [k, localStorage.getItem(k)]).filter(([, v]) => v !== null));
  const apply = (data) => keys.forEach((k) => (typeof data[k] === "string" ? put(k, data[k]) : localStorage.removeItem(k)));
  const remember = () => put("syncMeta", JSON.stringify(meta));

  async function ask(body, keepalive = false) {
    const stop = new AbortController();
    const wait = setTimeout(() => stop.abort(), 7000);
    try {
      const answer = await fetch(url, { method: "POST", keepalive, signal: stop.signal, body: JSON.stringify({ init: app.initData, dev: meta.dev, ...body }) });
      const data = await answer.json();
      if (!answer.ok && answer.status !== 409) throw new Error(answer.status);
      return { ...data, conflict: answer.status === 409 };
    } finally {
      clearTimeout(wait);
    }
  }

  // сервер ушёл вперёд с другого устройства: берём его копию и перезапускаемся
  function takeServer(server) {
    frozen = true;
    apply(server.data);
    meta.rev = server.rev;
    meta.dirty = false;
    remember();
    location.reload();
  }

  async function push(keepalive = false) {
    clearTimeout(timer);
    if (frozen || sending || !meta.dirty) return;
    sending = true;
    meta.dirty = false;
    try {
      const answer = await ask({ rev: meta.rev, data: read() }, keepalive);
      if (answer.conflict) return takeServer(answer);
      meta.rev = answer.rev;
      say("Прогресс сохранён на сервере");
    } catch {
      meta.dirty = true;
      say("Нет связи с сервером, сохраним позже");
    } finally {
      sending = false;
      remember();
    }
    if (meta.dirty) timer = setTimeout(push, 5000);
  }

  async function check() {
    if (frozen || sending) return;
    try {
      const server = await ask({});
      if (server.rev > meta.rev && server.dev !== meta.dev) takeServer(server);
      else if (meta.dirty) push();
    } catch {}
  }

  // объединение двух копий: берём большее и ничего не складываем, чтобы не задвоить
  function merge(a, b) {
    const parse = (s) => { try { return JSON.parse(s); } catch { return undefined; } };
    const union = (x = [], y = []) => [...new Set([...x, ...y])];
    const highest = (x = {}, y = {}) => Object.fromEntries(union(Object.keys(x), Object.keys(y)).map((k) => [k, Math.max(x[k] || 0, y[k] || 0)]));
    const later = (x, y) => (Date.parse(x.date) || 0) >= (Date.parse(y.date) || 0) ? x : y;
    const rules = {
      coins: Math.max, xp: Math.max, oceanup: highest, money: highest,
      found: union, awards: union, seen: (x, y) => x || y,
      codes: (x, y) => ({ ...x, ...y }),
      fishing: (x, y) => ((x.next || 0) >= (y.next || 0) ? x : y),
      pairs: (x, y) => ((x.next || 0) >= (y.next || 0) ? x : y),
      rocket: (x, y) => ((x.free || "") >= (y.free || "") ? { ...y, ...x, best: Math.max(x.best || 0, y.best || 0) } : { ...x, ...y, best: Math.max(x.best || 0, y.best || 0) }),
      day: (x, y) => (x.date !== y.date ? later(x, y)
        : { date: x.date, opened: Math.max(x.opened || 0, y.opened || 0), played: x.played || y.played, done: union(x.done, y.done) }),
      calendar: (x, y) => (x.date === y.date ? ((x.count || 0) >= (y.count || 0) ? x : y) : later(x, y)),
      stats30: (x, y) => {
        const all = { ...x };
        for (const d in y) if (!all[d] || y[d][1] > all[d][1]) all[d] = y[d];
        return all;
      },
    };
    const result = {};
    for (const key of keys) {
      const x = parse(a[key]), y = parse(b[key]);
      if (x === undefined && y === undefined) continue;
      result[key] = JSON.stringify(x === undefined ? y : y === undefined ? x : rules[key](x, y));
    }
    return result;
  }

  // то, что лежит в старом облаке Telegram
  const fromCloud = () => new Promise((done) => {
    if (!cloud) return done({});
    setTimeout(() => done({}), 3000);
    cloud.getItems(keys, (error, data) => done(error ? {} : Object.fromEntries(Object.entries(data).filter(([, v]) => v))));
  });

  // пока на воркере нет /sync: сохраняем по-старому, в облако Telegram
  function oldCloud() {
    if (!cloud) return start();
    const timeout = setTimeout(start, 4000);
    cloud.getItems([...keys, "stamp"], (error, data) => {
      clearTimeout(timeout);
      // если облако не ответило, не перезаписываем его
      if (error || started) return start();
      say("Прогресс синхронизируется с Telegram");
      const cloudStamp = Number(data.stamp || 0);
      let localStamp = Number(localStorage.getItem("stamp") || 0);
      if (cloudStamp > localStamp) {
        keys.forEach((key) => data[key] && put(key, data[key]));
        put("stamp", cloudStamp);
      } else {
        if (!localStamp && localStorage.getItem("coins") !== null) put("stamp", (localStamp = Date.now()));
        keys.forEach((key) => {
          const value = localStorage.getItem(key);
          if (value !== null) cloud.setItem(key, value);
        });
        if (localStamp) cloud.setItem("stamp", String(localStamp));
      }
      Storage.prototype.setItem = function (key, value) {
        const changed = this.getItem(key) !== String(value);
        original.call(this, key, value);
        if (this === localStorage && changed && keys.includes(key)) {
          const stamp = String(Date.now());
          original.call(this, "stamp", stamp);
          cloud.setItem(key, String(value));
          cloud.setItem("stamp", stamp);
        }
      };
      start();
    });
  }

  async function begin() {
    try { meta = JSON.parse(localStorage.getItem("syncMeta")); } catch {}
    // на этом устройстве играли под другим аккаунтом: его прогресс не берём
    const stranger = meta && meta.uid !== uid;
    if (stranger) keys.forEach((k) => localStorage.removeItem(k));
    const first = !meta;
    if (first || stranger) meta = { uid, rev: 0, dirty: false, dev: Math.random().toString(36).slice(2, 12) };

    say("Синхронизация…");
    try {
      const server = await ask({});
      const mine = meta.rev === server.rev || meta.dev === server.dev;
      if (server.rev && first && Date.now() < MERGE_UNTIL) {
        apply(merge(server.data, merge(read(), await fromCloud())));
        meta.dirty = true;
      } else if (server.rev && !(mine && meta.dirty)) {
        apply(server.data);
        meta.dirty = false;
      } else if (!server.rev) {
        if (first) apply(merge(read(), await fromCloud()));
        meta.dirty = true;
      }
      meta.rev = server.rev;
      say("Прогресс сохранён на сервере");
    } catch {
      say("Нет связи с сервером, прогресс пока на этом устройстве");
      // метку первого входа не сохраняем: объединим, когда сервер ответит
      if (first) return oldCloud();
    }
    remember();
    watch();
  }

  function watch() {
      Storage.prototype.setItem = function (key, value) {
        const synced = this === localStorage && keys.includes(key);
        if (synced && frozen) return;
        const changed = synced && this.getItem(key) !== String(value);
        original.call(this, key, value);
        if (!changed) return;
        meta.dirty = true;
        remember();
        cloud?.setItem(key, String(value));
        clearTimeout(timer);
        timer = setTimeout(push, 2000);
      };
      document.addEventListener("visibilitychange", () => (document.hidden ? push(true) : check()));
      setInterval(() => document.hidden || check(), 120000);
    start();
    push();
  }

  begin();
})();
