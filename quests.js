// Задания «StarTON в профиле» и «Приведи друга». Проверяет всё сервер (воркер).
(() => {
  const base = String(window.STARTON?.checkUrl || "https://proud-butterfly-380e.misaborisenko835.workers.dev").trim().replace(/\/+$/, "");
  const app = window.Telegram?.WebApp;
  const BIO_TEXT = "звездопад от @starton_app";

  async function ask(path, body = {}) {
    if (!app?.initData) throw new Error("Открой игру через Telegram");
    let answer, data;
    try {
      answer = await fetch(base + path, { method: "POST", body: JSON.stringify({ init: app.initData, ...body }) });
      data = await answer.json();
    } catch { throw new Error("Нет связи с сервером"); }
    if (!answer.ok) throw new Error("Задание пока не работает, попробуй позже");
    return data;
  }

  const style = document.createElement("style");
  style.textContent = `
    .qwin { position: fixed; inset: 0; z-index: 9; display: grid; place-items: center; padding: 16px; background: #000000cc; }
    .qwin > div { width: min(380px, 100%); max-height: 100%; overflow-y: auto; box-sizing: border-box; padding: 18px; border: 1px solid #ffc94a66; border-radius: 22px; background: #0f0d09; text-align: center; }
    .qwin h3 { margin: 0 0 10px; } .qwin p { margin: 8px 0; font-size: 13px; color: #ffffffb0; }
    .qwin .row { display: flex; gap: 8px; align-items: center; margin: 8px 0; padding: 10px 12px; border-radius: 14px; background: #ffffff0d; font-size: 13px; text-align: left; }
    .qwin .row span { flex: 1; min-width: 0; overflow-wrap: anywhere; -webkit-user-select: text; user-select: text; }
    .qwin .row button { border: 1px solid #ffc94a66; border-radius: 99px; background: none; color: #ffd66b; font-weight: 800; padding: 6px 10px; }
    .qwin .btn { width: 100%; margin: 8px 0 0; }
    .qwin .close { background: #ffffff14 !important; color: #fff !important; }`;
  document.head.append(style);

  const el = (tag, text = "", cls = "") => Object.assign(document.createElement(tag), { textContent: text, className: cls });
  function button(text, onclick, cls = "btn") {
    const b = el("button", text, cls);
    b.onclick = onclick;
    return b;
  }
  function copy(text, b) {
    navigator.clipboard?.writeText(text).then(() => (b.textContent = "Готово"), () => (b.textContent = "Выдели текст"));
  }
  function row(text, copyText) {
    const line = el("div", "", "row");
    line.append(el("span", text));
    if (copyText) line.append(button("Копировать", (e) => copy(copyText, e.target), ""));
    return line;
  }
  function open(title) {
    const back = el("div", "", "qwin");
    const box = el("div"), body = el("div");
    box.append(el("h3", title), body, button("Закрыть", () => back.remove(), "btn close"));
    back.append(box);
    back.onclick = (e) => e.target === back && back.remove();
    document.body.append(back);
    return body;
  }
  const hours = (s) => `${Math.floor(s / 3600)} ч ${Math.ceil((s % 3600) / 60) % 60} мин`;

  // ---- StarTON в профиле ----
  function profileWindow() {
    const body = open("StarTON в профиле");
    const state = el("div");
    const check = button("Проверить", () => run(false));
    const take = button("Забрать награду", () => run(true));
    take.disabled = true;
    body.append(
      el("p", "1. Добавь StarTON к своему имени в Telegram:"), row("StarTON", "StarTON"),
      el("p", "2. Добавь в описание профиля («О себе»):"), row(BIO_TEXT, BIO_TEXT),
      el("p", "Награда раз в 24 часа и зависит от уровня твоего профиля Telegram: от 5 ₽ до 60 ₽."),
      state, check, take,
    );
    async function run(claim) {
      check.disabled = take.disabled = true;
      try {
        const data = await ask("/quest/profile", { claim });
        if (data.error) throw new Error("Открой нашего бота, нажми Start и проверь снова");
        if (data.stars) add(data.stars);
        const ok = data.name && data.bio;
        state.replaceChildren(
          row(`${data.name ? "✅" : "❌"} StarTON в имени`),
          row(`${data.bio ? "✅" : "❌"} Текст в описании`),
          row(`Уровень ${data.level} · награда ${data.reward} ⭐ в сутки`),
          el("p", data.stars ? `Начислено +${data.stars} ⭐` : data.wait ? `Следующая награда через ${hours(data.wait)}`
            : ok ? "Всё выполнено, забирай награду" : "Если уже добавил, проверь, что описание видно всем (Настройки → Конфиденциальность)"),
        );
        take.disabled = !ok || data.wait > 0;
      } catch (error) {
        state.replaceChildren(el("p", error.message));
      }
      check.disabled = false;
    }
  }

  // ---- Приведи друга ----
  function friendsWindow() {
    const body = open("Приведи друга");
    body.append(el("p", "Загружаю…"));
    async function load(claim) {
      try {
        const data = await ask("/quest/friends", { claim });
        if (data.stars) add(data.stars);
        const share = `https://t.me/share/url?url=${encodeURIComponent(data.link)}&text=${encodeURIComponent("Залетай в StarTON ⭐")}`;
        const take = button(data.ready ? `Забрать ${data.ready * data.each} ⭐` : "Пока нечего забирать", () => { take.disabled = true; load(true); });
        take.disabled = !data.ready;
        body.replaceChildren(
          el("p", `За каждого друга +${data.each} ⭐. Друг засчитывается, когда зайдёт по твоей ссылке впервые и потратит звёзды в сундуке или игре.`),
          row(data.link || "Ссылка пока недоступна", data.link),
          button("Отправить другу", () => (app.openTelegramLink ? app.openTelegramLink(share) : window.open(share, "_blank"))),
          row(`Пришли по ссылке: ${data.invited} · засчитано: ${data.done}`),
          take,
        );
        if (data.stars) body.append(el("p", `Начислено +${data.stars} ⭐`));
      } catch (error) {
        body.replaceChildren(el("p", error.message));
      }
    }
    load(false);
  }

  // плашки в разделе заданий
  const list = el("div");
  [["✨", "StarTON в профиле", "Имя и описание. Награда каждые 24 часа", "5–60 ₽", profileWindow],
   ["🤝", "Приведи друга", "Засчитываем, когда друг начнёт играть", "+5 ⭐", friendsWindow]].forEach(([icon, title, note, reward, show]) => {
    const card = el("div", "", "quest");
    card.innerHTML = `<span class="quest-icon">${icon}</span><div><b>${title}</b><small>${note}</small></div><i>${reward}</i>`;
    card.append(button("Открыть", show));
    list.append(card);
  });
  document.getElementById("questList").after(list);

  // ---- сторона приглашённого друга ----
  if (!app?.initData) return;
  if (/^ref_\d+$/.test(app.initDataUnsafe?.start_param || "") && !localStorage.getItem("refSent")) {
    // новый игрок: ещё ни разу не тратил звёзды и не открывал сундуки
    const fresh = !(xp > 0) && Object.keys(load("stats30", {})).length === 0;
    ask("/quest/friends", { fresh }).then(() => localStorage.setItem("refSent", "1")).catch(() => {});
  }
  const spent = statBet;
  let telling = false;
  statBet = function (game, bet) {
    spent(game, bet);
    if (!(bet > 0) || telling || localStorage.getItem("refActDone")) return;
    telling = true;
    ask("/quest/friends", { act: true })
      .then(() => localStorage.setItem("refActDone", "1"))
      .catch(() => {})
      .finally(() => (telling = false));
  };
})();
