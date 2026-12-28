// Ракета: общий раунд на всех, множитель растёт, надо забрать ставку до взрыва.
(() => {
  const CAP = 100; // выше этого множителя ракета не летит (считает сервер)
  const MAX_BET = 100;

  const base = String(window.STARTON?.checkUrl || "https://proud-butterfly-380e.misaborisenko835.workers.dev").trim().replace(/\/+$/, "");
  const app = window.Telegram?.WebApp;
  let memory = load("rocket", {});
  let pending = load("rocketBet", null); // ставка, за которую ещё не пришёл результат
  let bet = 5, state = null, offset = 0, open = false, busy = false, waiting = 0, problem = "";
  const seen = new Set(); // кого уже показали выпрыгнувшим
  const fmt = (m) => "×" + m.toFixed(2);
  const now = () => Date.now() + offset;
  const calm = () => document.documentElement.classList.contains("no-anim");

  const view = document.createElement("div");
  view.id = "rocket";
  view.hidden = true;
  view.innerHTML = `<div class="rk-body">
    <div class="rk-top"><button class="rk-back">‹ Назад</button><b>РАКЕТА</b><span class="rk-count"></span></div>
    <div class="rk-history"></div>
    <div class="rk-sky"><div class="rk-stars"></div><div class="rk-pops"></div><strong></strong><small></small><span class="rk-ship"><i></i>🚀</span></div>
    <div class="rk-bet"><button data-step="-5">−</button><b></b><button data-step="5">+</button><button data-half>½</button><button data-double>2×</button></div>
    <label class="rk-auto">Забрать самому на ×<input type="number" inputmode="decimal" min="1.1" step="0.1" placeholder="выкл"></label>
    <button class="btn rk-go"></button>
    <button class="rk-free"></button>
    <div class="rk-list"></div>
    <p class="rk-note">Раунд общий для всех, взрыв выбирает сервер. Шанс долететь до ×N: 95% / N. Твоё имя и фото видны тем, кто в этом раунде.</p>
  </div>`;
  document.body.append(view);
  const q = (s) => view.querySelector(s);
  const sky = q(".rk-sky"), big = q(".rk-sky strong"), say = q(".rk-sky small"), ship = q(".rk-ship");
  const go = q(".rk-go"), free = q(".rk-free"), input = q(".rk-auto input");

  async function ask(action, body = {}) {
    const answer = await fetch(`${base}/rocket/${action}`, { method: "POST", body: JSON.stringify({ init: app.initData, ...body }) });
    if (!answer.ok) throw new Error(answer.status);
    return answer.json();
  }

  function avatar(player) {
    const face = document.createElement("span");
    face.className = "rk-face";
    face.textContent = [...player.n][0]?.toUpperCase() || "?";
    if (player.p) {
      const img = document.createElement("img");
      img.src = player.p;
      img.alt = "";
      img.onerror = () => img.remove();
      face.append(img);
    }
    return face;
  }

  // расчёт по моей ставке: начисляем один раз
  function settle(x) {
    if (!pending) return;
    const mine = pending;
    pending = null;
    save("rocketBet", null);
    if (!(x > 0)) return;
    const won = Math.floor(mine.stake * x);
    memory.best = Math.max(memory.best || 0, x);
    save("rocket", memory);
    add(won);
    if (mine.free) window.LIVE?.win(7, 0, won);
    else statWin(7, mine.stake, won);
    app?.HapticFeedback?.notificationOccurred("success");
  }

  // кто выпрыгнул, пока ракета летит
  function pop(player, key) {
    if (seen.has(key)) return;
    seen.add(key);
    const chip = document.createElement("div");
    chip.className = "rk-pop" + (player.me ? " me" : "");
    const height = Math.min(Math.log(player.x) / Math.log(10), 1);
    chip.style.left = `${8 + height * 58}%`;
    chip.style.bottom = `${4 + height * 30 + (seen.size % 3) * 9}%`;
    const text = document.createElement("b");
    text.textContent = fmt(player.x);
    chip.append(avatar(player), text);
    q(".rk-pops").append(chip);
  }

  function list() {
    const bets = state?.bets || [];
    const boom = state?.round.phase === "boom";
    q(".rk-count").textContent = bets.length ? `👥 ${bets.length}` : "";
    const rows = bets.map((b) => {
      const row = document.createElement("div");
      row.className = "rk-row " + (b.x ? "won" : boom ? "lost" : "") + (b.me ? " me" : "");
      const name = document.createElement("span");
      name.textContent = b.me ? "Ты" : b.n;
      const stake = document.createElement("i");
      stake.textContent = (b.free ? "🎁 " : "") + b.stake + " ⭐";
      const result = document.createElement("b");
      result.textContent = b.x ? `${fmt(b.x)} · +${Math.floor(b.stake * b.x)} ⭐` : boom ? "сгорела" : state.round.phase === "fly" ? "летит" : "готов";
      row.append(avatar(b), name, stake, result);
      return row;
    });
    if (!rows.length) rows.push(Object.assign(document.createElement("p"), { textContent: "В этом раунде ставок пока нет. Будь первым." }));
    q(".rk-list").replaceChildren(...rows);
    q(".rk-history").replaceChildren(...(state?.history || []).map((m) => {
      const chip = document.createElement("i");
      chip.textContent = fmt(m);
      chip.className = m >= 10 ? "top" : m >= 2 ? "high" : "";
      return chip;
    }));
  }

  // кнопки и картинка неба, перерисовываются часто
  function frame() {
    const round = state?.round;
    const flying = round && round.phase !== "boom" && now() >= round.start;
    const betting = round && round.phase === "bet" && now() < round.start - 300;
    const inRound = pending && round && pending.round === round.id;
    const m = flying ? Math.floor(Math.exp(((now() - round.start) / 1000) * 0.15) * 100) / 100 : 1;

    sky.className = "rk-sky " + (!round ? "" : round.phase === "boom" ? "boom" : flying ? "flying" : "betting");
    if (!round) { big.textContent = "…"; say.textContent = problem || "Подключаюсь"; }
    else if (round.phase === "boom") { big.textContent = fmt(round.crash); say.textContent = "Взорвалась"; }
    else if (flying) { big.textContent = fmt(m); say.textContent = inRound ? `Твоя ставка ${pending.stake} ⭐` : "Летит"; }
    else { big.textContent = `${Math.max(Math.ceil((round.start - now()) / 1000), 0)}`; say.textContent = problem || "Делай ставку"; }
    const height = flying ? Math.min(Math.log(m) / Math.log(10), 1) : 0;
    ship.style.left = `${8 + height * 66}%`;
    ship.style.bottom = `${7 + height * 34}%`;
    sky.style.setProperty("--speed", `${Math.max(2.4 - height * 2, 0.35)}s`);

    const riding = flying && inRound && !state.bets.find((b) => b.me)?.x;
    if (riding) { go.disabled = busy; go.textContent = `Забрать ${Math.floor(pending.stake * m)} ⭐`; }
    else if (inRound) { go.disabled = true; go.textContent = round.phase === "bet" ? "Ставка принята, ждём взлёта" : "Ждём следующий раунд"; }
    else {
      go.disabled = busy || !betting || coins < bet || !!pending;
      go.textContent = !betting ? "Ставки со следующего раунда" : coins < bet ? "Не хватает звёзд" : `Поставить ${bet} ⭐`;
    }
    const used = state?.freeUsed;
    free.disabled = busy || used || !betting || !!pending;
    free.textContent = used ? "Бесплатный полёт будет завтра" : "🎁 Бесплатный полёт на 5 ⭐ (забирает до ×10)";
    q(".rk-bet b").textContent = bet + " ⭐";
    view.querySelectorAll(".rk-bet button").forEach((b) => (b.disabled = !!inRound));
    input.disabled = !!inRound;
  }

  function take(data) {
    offset = data.now - Date.now();
    if (state && data.round.id < state.round.id) return; // опоздавший ответ
    if (!state || state.round.id !== data.round.id) {
      seen.clear();
      q(".rk-pops").replaceChildren();
    }
    const boomed = data.round.phase === "boom" && state?.round.phase !== "boom";
    state = data;
    problem = "";
    if (boomed && open && !calm()) app?.HapticFeedback?.impactOccurred("heavy");
    data.bets.forEach((b, i) => b.x && pop(b, `${data.round.id}:${i}`));
    if (data.check && pending?.round === data.check.round && data.check.done) settle(data.check.x);
    list();
    frame();
  }

  const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
  let running = false;
  async function loop() {
    if (running || !app?.initData) return;
    running = true;
    // пока окно открыто или есть нерассчитанная ставка
    while (open || pending) {
      if (!document.hidden) {
        try {
          take(await ask("state", { check: pending?.round }));
          // один долгий запрос ждёт взрыв на сервере
          if (open && state.round.phase === "fly" && waiting !== state.round.id) {
            waiting = state.round.id;
            ask("state", { wait: true, check: pending?.round }).then(take).catch(() => (waiting = 0));
          }
        } catch {
          state = null;
          problem = "Нет связи с сервером";
        }
      }
      let pause = 2500;
      if (state?.round.phase === "bet") pause = Math.min(2000, Math.max(state.round.start - now() + 150, 300));
      await sleep(pause);
    }
    running = false;
  }
  setInterval(() => open && !document.hidden && frame(), 60);

  async function place(isFree) {
    if (busy || pending) return;
    const stake = isFree ? 5 : bet;
    if (!isFree && coins < stake) return;
    busy = true;
    frame();
    try {
      const data = await ask("bet", { stake, auto: Number(String(input.value).replace(",", ".")), free: isFree });
      if (data.ok) {
        pending = { round: data.round, stake: data.stake, free: data.free };
        save("rocketBet", pending);
        if (!isFree) {
          add(-data.stake);
          statBet(7, data.stake);
        }
        take(await ask("state"));
      } else problem = data.error === "free used" ? "Бесплатный полёт уже был" : "Не успел, попробуй в следующем раунде";
    } catch {
      problem = "Нет связи с сервером";
    }
    busy = false;
    frame();
  }

  async function cash() {
    if (busy || !pending) return;
    busy = true;
    go.disabled = true;
    try {
      const { x } = await ask("cash", { round: pending.round });
      if (x > 0) settle(x);
      take(await ask("state", { check: pending?.round }));
    } catch {
      problem = "Нет связи с сервером";
    }
    busy = false;
  }

  go.onclick = () => (pending && state?.round.id === pending.round && now() >= state.round.start ? cash() : place(false));
  free.onclick = () => place(true);
  const setBet = (n) => { bet = Math.min(Math.max(Math.round(n), 1), MAX_BET); frame(); };
  view.querySelectorAll("[data-step]").forEach((b) => (b.onclick = () => setBet(bet + Number(b.dataset.step))));
  q("[data-half]").onclick = () => setBet(bet / 2);
  q("[data-double]").onclick = () => setBet(bet * 2);
  const close = () => { open = false; view.hidden = true; };
  q(".rk-back").onclick = close;
  $("me").addEventListener("click", close);
  if (pending) loop(); // остался расчёт с прошлого раза

  const entry = document.createElement("button");
  entry.className = "banner game upBanner";
  entry.dataset.art = "rocket";
  entry.innerHTML = `<span class="upArrow">🚀</span><span><small>🔥 Успей забрать</small><b>РАКЕТА</b><em>до ×${CAP}</em></span>`;
  entry.onclick = () => {
    memory = load("rocket", {});
    state = null;
    problem = app?.initData ? "" : "Открой игру через Telegram";
    open = true;
    view.hidden = false;
    view.scrollTop = 0;
    list();
    frame();
    loop();
  };
  gameCover(entry, 6);
  document.querySelector(".gameMenu").append(entry);

  const style = document.createElement("style");
  style.textContent = `
#rocket { position: fixed; inset: 0; z-index: 4; overflow-y: auto; padding: var(--head, 90px) 12px 30px; text-align: center; color: #fff; background: #050403; }
#rocket[hidden] { display: none; }
.rk-body { max-width: 460px; margin: 0 auto; }
.rk-top { display: grid; grid-template-columns: 80px 1fr 80px; align-items: center; margin: 6px 0; letter-spacing: .14em; }
#rocket button { border: 1px solid #ffffff1f; border-radius: 12px; background: #15130f; color: #fff; font: 800 14px system-ui, sans-serif; padding: 9px 12px; }
#rocket button:disabled { opacity: .45; }
html body #rocket .btn.rk-go { width: 100%; margin: 8px 0; padding: 14px; font-size: 16px; color: #1b1200; background: linear-gradient(135deg, #fff, #ffd75a); }
#rocket .rk-free { width: 100%; }
.rk-history { display: flex; gap: 6px; overflow: hidden; height: 24px; margin-bottom: 6px; }
.rk-history i { flex: none; padding: 3px 8px; border-radius: 99px; background: #ffffff12; font: normal 700 12px system-ui; }
.rk-history i.high { color: #ffd66b; } .rk-history i.top { background: #ffd66b; color: #1b1200; }
.rk-sky { position: relative; isolation: isolate; overflow: hidden; height: 260px; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; padding-top: 14px; border: 1px solid #ffc94a55; border-radius: 22px; background: radial-gradient(circle at 50% 100%, #3a1d5c, #0d0a14 70%); }
.rk-sky strong { font-size: 54px; font-weight: 900; font-variant-numeric: tabular-nums; z-index: 2; }
.rk-sky small { color: #ffffffb0; z-index: 2; }
.rk-sky.betting strong { color: #ffd66b; }
.rk-stars { position: absolute; inset: -250px 0 0; z-index: -1; opacity: .55; background-image: radial-gradient(1.5px 1.5px at 20% 30%, #fff, transparent), radial-gradient(1px 1px at 70% 15%, #fff, transparent), radial-gradient(2px 2px at 45% 70%, #ffd66b, transparent), radial-gradient(1px 1px at 85% 60%, #fff, transparent), radial-gradient(1.5px 1.5px at 10% 85%, #fff, transparent); background-size: 100% 250px; }
html:not(.no-anim) .rk-sky.flying .rk-stars { animation: rk-fall var(--speed, 2s) linear infinite; }
@keyframes rk-fall { to { transform: translateY(250px); } }
.rk-ship { position: absolute; font-size: 46px; line-height: 1; z-index: 1; }
.rk-ship i { position: absolute; top: 36px; right: 36px; width: 90px; height: 6px; border-radius: 9px; transform-origin: right center; transform: rotate(-45deg); background: linear-gradient(90deg, transparent, #ffb02e, #fff); opacity: 0; }
.rk-sky.flying .rk-ship i { opacity: .9; }
html:not(.no-anim) .rk-sky.flying .rk-ship { animation: rk-shake .12s linear infinite alternate; }
@keyframes rk-shake { to { transform: translate(2px, -2px); } }
.rk-sky.boom { background: radial-gradient(circle at 50% 100%, #7a1620, #140a0b 70%); }
.rk-sky.boom strong { color: #ff8a8a; }
.rk-sky.boom .rk-ship { font-size: 0; left: 44% !important; bottom: 20% !important; }
.rk-sky.boom .rk-ship::after { content: "💥"; font-size: 54px; }
.rk-pops { position: absolute; inset: 0; z-index: 3; pointer-events: none; }
.rk-pop { position: absolute; display: flex; align-items: center; gap: 3px; padding: 2px 7px 2px 2px; border-radius: 99px; background: #000000b0; font: 800 11px system-ui; color: #8dffa8; }
.rk-pop.me { border: 1px solid #ffd66b; color: #ffd66b; }
html:not(.no-anim) .rk-pop { animation: rk-pop .45s cubic-bezier(.2, 1.8, .4, 1); }
@keyframes rk-pop { from { transform: scale(0); } }
.rk-face { position: relative; flex: none; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; overflow: hidden; background: #4a3a78; color: #fff; font: 800 11px system-ui; }
.rk-face img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.rk-list { margin-top: 12px; display: grid; gap: 6px; }
.rk-list p { margin: 4px; font-size: 12px; color: #ffffff73; }
.rk-row { display: grid; grid-template-columns: 24px minmax(0, 1fr) auto 112px; gap: 8px; align-items: center; padding: 7px 10px; border-radius: 12px; border: 1px solid #ffffff14; background: #100e0a; font-size: 13px; text-align: left; }
.rk-row span:not(.rk-face) { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.rk-row i { font-style: normal; color: #ffffffa0; }
.rk-row b { text-align: right; font-size: 12px; color: #ffffffa0; }
.rk-row.me { border-color: #ffd66b88; }
.rk-row.won { background: #0f2416; } .rk-row.won b { color: #8dffa8; }
.rk-row.lost { background: #241012; } .rk-row.lost b { color: #ff8a8a; }
.rk-bet { display: flex; gap: 6px; align-items: center; margin: 10px 0 8px; }
.rk-bet b { flex: 1; font-size: 18px; }
.rk-auto { display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 13px; color: #ffffffa0; }
.rk-auto input { width: 80px; padding: 8px; border: 0; border-radius: 10px; background: #211c13; color: #fff; font: 16px system-ui; text-align: center; }
.rk-note { font-size: 11px; color: #ffffff73; }`;
  document.head.append(style);
})();
