// Сохранение прогресса в Telegram CloudStorage
(() => {
  const keys = ["coins", "oceanup", "day", "calendar", "xp", "skins", "awards", "seen", "found", "money", "fishing", "pairs", "codes"];
  const app = window.Telegram?.WebApp;
  let started = false;

  // статус сохранения виден в профиле
  const status = document.createElement("p");
  status.textContent = "☁️ Облако недоступно: прогресс только на этом устройстве";
  document.getElementById("profile")?.append(status);

  function start() {
    if (started) return;
    started = true;
    // по очереди: игре «Шторм» нужен уже загруженный app.js
    ["app.js?v=65", "storm.js?v=65"].forEach((src) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = false;
      document.body.append(script);
    });
  }

  // вне Telegram (например, в Live Server) играем без облака
  if (!app?.isVersionAtLeast("6.9")) return start();

  const cloud = app.CloudStorage;
  const timeout = setTimeout(start, 4000);

  cloud.getItems([...keys, "stamp"], (error, data) => {
    clearTimeout(timeout);
    // если облако не ответило, не перезаписываем его
    if (error || started) return start();

    status.textContent = "☁️ Прогресс синхронизируется с Telegram";
    const cloudStamp = Number(data.stamp || 0);
    let localStamp = Number(localStorage.getItem("stamp") || 0);
    if (cloudStamp > localStamp) {
      keys.forEach((key) => data[key] && localStorage.setItem(key, data[key]));
      localStorage.setItem("stamp", cloudStamp);
    } else {
      // на этом устройстве новее (или облако пустое): отправляем в облако.
      // Если метки ещё нет нигде, первое открывшее игру устройство становится главным
      if (!localStamp && localStorage.getItem("coins") !== null) {
        localStamp = Date.now();
        localStorage.setItem("stamp", localStamp);
      }
      keys.forEach((key) => {
        const value = localStorage.getItem(key);
        if (value !== null) cloud.setItem(key, value);
      });
      if (localStamp) cloud.setItem("stamp", String(localStamp));
    }

    const original = Storage.prototype.setItem;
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
})();