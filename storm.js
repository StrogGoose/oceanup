// ================= ИГРА «ШТОРМ» =================
// Подарки выпадают по всему полю 6×5: 8 одинаковых и больше дают выигрыш, исчезают, сверху падают новые.
// Звёзды игровые. Результат каждой клетки честно случайный: ничего не подкручивается по балансу или ставке.
const STORM = (() => {
  const COLS = 6, ROWS = 5, MIN = 8;
  // эмодзи подарка, шанс появления (вес), выплата × ставка за 8–9, 10–11, 12+
  const SYMBOLS = [
    ["🍡", 24, [0.2, 0.6, 1.6]], ["🍀", 21, [0.4, 0.8, 2]], ["🔔", 18, [0.4, 1, 3]], ["🎩", 15, [0.6, 1.2, 4]],
    ["⌚", 13, [0.8, 1.6, 6]], ["💖", 11, [1, 2, 8]], ["🧢", 9, [2, 4, 12]], ["🐸", 7, [4, 10, 30]],
  ];
  const MULTS = [[2, 40], [3, 27], [5, 17], [8, 8], [10, 5], [25, 2], [50, 0.7], [100, 0.25], [500, 0.03]];
  const SCATTER_PAY = { 4: 2, 5: 4, 6: 20 }; // 4 и больше «штормов»
  const TUNE = { mult: 0.003, bonusMult: 0.068, scatter: 0.0165, doubleScatter: 0.0205 }; // шанс на клетку
  const FREE = 10, MORE = 5, MAX_FREE = 50, MAX_WIN = 500; // максимум за спин: 500 ставок
  const BUY = 100, DOUBLE = 1.4;

  const secure = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
  function choose(list, weight, random) {
    let roll = random() * list.reduce((sum, item) => sum + weight(item), 0);
    return list.find((item) => (roll -= weight(item)) < 0) ?? list[list.length - 1];
  }
  function cell(chances, random) {
    const roll = random();
    if (roll < chances.mult) return { k: "M", v: choose(MULTS, (m) => m[1], random)[0] };
    if (roll < chances.mult + chances.scatter) return { k: "S" };
    return { k: SYMBOLS.indexOf(choose(SYMBOLS, (s) => s[1], random)) };
  }

  // один спин со всеми осыпаниями; поле хранится по столбцам, сверху вниз
  function spin(chances, random, start) {
    let grid = start ?? Array.from({ length: COLS }, () => Array.from({ length: ROWS }, () => cell(chances, random)));
    const steps = [];
    let pay = 0; // в долях ставки, умноженных на 5, чтобы не копить ошибки дробей
    for (;;) {
      const counts = new Map();
      grid.flat().forEach((c) => typeof c.k === "number" && counts.set(c.k, (counts.get(c.k) || 0) + 1));
      const winners = [...counts].filter(([, n]) => n >= MIN);
      const gain = winners.reduce((sum, [k, n]) => sum + Math.round(SYMBOLS[k][2][n >= 12 ? 2 : n >= 10 ? 1 : 0] * 5), 0);
      steps.push({ grid, winners: winners.map(([k, n]) => ({ k, n })), gain: gain / 5 });
      if (!gain) break;
      pay += gain;
      const gone = new Set(winners.map(([k]) => k));
      grid = grid.map((column) => {
        const left = column.filter((c) => !gone.has(c.k));
        return [...Array.from({ length: ROWS - left.length }, () => cell(chances, random)), ...left];
      });
    }
    const last = grid.flat();
    return {
      steps,
      pay: pay / 5,
      scatters: last.filter((c) => c.k === "S").length,
      mults: last.filter((c) => c.k === "M").reduce((sum, c) => sum + c.v, 0),
    };
  }

  // весь раунд считается сразу: обычный спин и, если выпал шторм, бесплатные спины
  function round({ double = false, buy = false } = {}, random = secure) {
    const spins = [];
    let total = 0; // × ставка
    let bonus = buy;
    if (!buy) {
      const base = spin({ mult: TUNE.mult, scatter: double ? TUNE.doubleScatter : TUNE.scatter }, random);
      const times = base.pay && base.mults ? base.mults : 1;
      const scatterPay = base.scatters >= 4 ? SCATTER_PAY[Math.min(base.scatters, 6)] : 0;
      total = base.pay * times + scatterPay;
      bonus = base.scatters >= 4;
      spins.push({ ...base, times, scatterPay, win: total, free: false, bonus });
    }
    if (bonus) {
      let left = FREE, played = 0, stack = 0;
      while (left > 0 && total < MAX_WIN) {
        left--;
        played++;
        const result = spin({ mult: TUNE.bonusMult, scatter: TUNE.scatter }, random);
        let times = 1;
        if (result.pay && result.mults) {
          stack += result.mults;
          times = stack;
        }
        const more = result.scatters >= 3 ? Math.min(MORE, MAX_FREE - played - left) : 0;
        left += more;
        const win = result.pay * times;
        total += win;
        spins.push({ ...result, times, stack, win, left, more, free: true });
      }
    }
    return { spins, total: Math.round(Math.min(total, MAX_WIN) * 5) / 5, capped: total >= MAX_WIN, bonus };
  }

  return { COLS, ROWS, SYMBOLS, SCATTER_PAY, TUNE, FREE, MORE, MAX_WIN, BUY, DOUBLE, round };
})();
if (typeof module !== "undefined") module.exports = STORM;

// ================= ЭКРАН ИГРЫ =================
if (typeof document !== "undefined") (() => {
  const BETS = [5, 10, 25, 50, 100, 250];
  const SPEEDS = [1, 0.6, 0.35];
  const svg = (body) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${body}</svg>`);
  // свои значки: водоворот с молнией («шторм») и грозовой кристалл (множитель)
  const stormIcon = svg(`<circle cx="50" cy="50" r="46" fill="#123a8c"/><path fill="none" stroke="#5ad1ff" stroke-width="7" stroke-linecap="round" d="M14 56q2-40 42-40 30 2 30 30-4 26-28 26-20-2-20-20 4-14 18-12"/><path fill="none" stroke="#bfeeff" stroke-width="4" stroke-linecap="round" d="M24 76q28 20 56-2"/><path fill="#ffe66d" stroke="#8a5a00" stroke-width="2" d="M58 8L34 54h14l-10 38 34-52H56l12-32z"/>`);
  const crystal = (color) => svg(`<path fill="${color}" d="M50 4l30 26-10 52-20 14-20-14-10-52z"/><path fill="#fff" opacity=".45" d="M50 4L38 34 20 30zM38 34l12 62-20-14z"/><path fill="none" stroke="#fff" stroke-width="2.5" d="M20 30l18 4 12-30 12 30 18-4M38 34h24L50 96z"/>`);
  const color = (v) => (v >= 100 ? "#ff3d7f" : v >= 25 ? "#ffb020" : v >= 8 ? "#a35bff" : "#2f9bff");
  const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

  const view = document.createElement("div");
  view.id = "storm";
  view.hidden = true;
  view.innerHTML = `
    <div class="st-sky"><i></i><i></i></div>
    <div class="st-body">
      <div class="st-top"><button class="st-small" data-st="back">‹ Назад</button><div class="st-title"><b>ШТОРМ</b><span>OceanUP</span></div><button class="st-small" data-st="help">?</button></div>
      <div class="st-help" hidden></div>
      <div class="st-free" hidden></div>
      <div class="st-grid"></div>
      <p class="st-say">Собери 8 одинаковых подарков</p>
      <div class="st-row">
        <button class="st-card" data-st="buy"></button>
        <button class="st-card" data-st="double"></button>
      </div>
      <div class="st-row st-main">
        <div class="st-bet"><button data-st="less">−</button><b></b><button data-st="more">+</button></div>
        <button class="st-spin" data-st="spin" aria-label="Крутить"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5"/></svg></button>
      </div>
      <div class="st-row">
        <button class="st-small" data-st="speed"></button>
        <button class="st-small" data-st="auto"></button>
      </div>
      <p class="st-net"></p>
    </div>`;
  document.body.append(view);
  const q = (selector) => view.querySelector(selector);
  const act = (name) => view.querySelector(`[data-st="${name}"]`);
  const gridBox = q(".st-grid");

  let bet = 0, speed = 0, double = false, busy = false, auto = 0, pending = 0, net = 0;

  const cost = () => (double ? Math.round(BETS[bet] * STORM.DOUBLE) : BETS[bet]);
  const say = (text, strong) => {
    q(".st-say").textContent = text;
    q(".st-say").classList.toggle("strong", Boolean(strong));
  };

  function node(c, row) {
    const box = document.createElement("div");
    box.className = "cell";
    box.style.setProperty("--row", row);
    if (c.k === "S") box.innerHTML = `<img alt="Шторм" src="${stormIcon}">`;
    else if (c.k === "M") box.innerHTML = `<img alt="" src="${crystal(color(c.v))}"><em>×${c.v}</em>`;
    else box.innerHTML = `<span class="icon">${STORM.SYMBOLS[c.k][0]}</span>`;
    if (typeof c.k !== "number") box.classList.add("special");
    box.data = c;
    return box;
  }
  // рисуем поле; клетки, которых раньше не было, падают сверху
  function draw(grid, fresh) {
    const old = new Set([...gridBox.querySelectorAll(".cell")].map((x) => x.data));
    gridBox.replaceChildren(...grid.map((column) => {
      const line = document.createElement("div");
      line.append(...column.map((c, row) => {
        const box = node(c, row);
        if (fresh || !old.has(c)) box.classList.add("fall");
        return box;
      }));
      return line;
    }));
  }

  function controls() {
    const value = BETS[bet];
    q(".st-bet b").textContent = `${value} ⭐`;
    act("spin").disabled = busy || coins < cost();
    act("buy").disabled = busy || coins < value * STORM.BUY;
    act("buy").innerHTML = `<b>Купить шторм</b><small>${value * STORM.BUY} ⭐</small>`;
    act("double").disabled = busy;
    act("double").classList.toggle("on", double);
    act("double").innerHTML = `<b>Двойной шанс: ${double ? "вкл" : "выкл"}</b><small>спин ${cost()} ⭐</small>`;
    act("less").disabled = busy || bet === 0;
    act("more").disabled = busy || bet === BETS.length - 1;
    act("back").disabled = busy;
    $("me").disabled = busy;
    act("speed").textContent = `Скорость ${"●".repeat(speed + 1)}${"○".repeat(2 - speed)}`;
    act("auto").textContent = auto ? `Стоп (${auto})` : "Автоспин ×10";
    q(".st-net").textContent = net ? `За этот заход: ${net > 0 ? "+" : "−"}${Math.abs(net)} ⭐` : "";
  }

  // показываем готовый результат: осыпания по очереди
  async function show(result) {
    const wait = (ms) => sleep(ms * SPEEDS[speed]);
    const value = BETS[bet];
    let shown = 0;
    for (const one of result.spins) {
      if (one.free) {
        q(".st-free").hidden = false;
        q(".st-free").textContent = `⚡ Шторм: осталось ${one.left} · множитель ×${Math.max(one.stack, 1)} · ${Math.round(shown * value)} ⭐`;
      }
      for (let i = 0; i < one.steps.length; i++) {
        const step = one.steps[i];
        draw(step.grid, i === 0);
        await wait(520);
        if (!step.winners.length) continue;
        const gone = new Set(step.winners.map((w) => w.k));
        gridBox.querySelectorAll(".cell").forEach((box) => gone.has(box.data.k) && box.classList.add("win"));
        say(step.winners.map((w) => `${STORM.SYMBOLS[w.k][0]} × ${w.n}`).join("   ") + ` = ${Math.round(step.gain * value)} ⭐`);
        await wait(650);
        gridBox.querySelectorAll(".cell.win").forEach((box) => box.classList.add("gone"));
        await wait(220);
      }
      if (one.times > 1) {
        gridBox.querySelectorAll(".cell.special").forEach((box) => box.data.k === "M" && box.classList.add("boom"));
        say(`Множитель ×${one.times}`, true);
        await wait(800);
      }
      if (one.scatterPay || (!one.free && one.bonus)) {
        gridBox.querySelectorAll(".cell.special").forEach((box) => box.data.k === "S" && box.classList.add("boom"));
      }
      shown += one.win;
      if (one.bonus) {
        say(`Начинается шторм: ${STORM.FREE} бесплатных спинов`, true);
        view.classList.add("raging");
        await wait(1400);
      }
      if (one.more) {
        say(`Ещё +${one.more} спинов`, true);
        await wait(900);
      }
      if (one.free) await wait(250);
    }
  }

  async function play(buy) {
    const price = buy ? BETS[bet] * STORM.BUY : cost();
    if (busy || coins < price) {
      auto = 0;
      return controls();
    }
    busy = true;
    const value = BETS[bet];
    const result = STORM.round({ double: double && !buy, buy });
    const win = Math.round(result.total * value);
    coins -= price;
    money.turnover += price;
    money.won += win;
    render();
    // выигрыш сохраняем сразу: если игру закроют во время анимации, он не пропадёт
    save("coins", coins + win);
    pending = win;
    controls();
    say(buy ? "Шторм куплен" : "…");
    if (buy) view.classList.add("raging");
    await show(result);
    coins += pending;
    pending = 0;
    net += win - price;
    render();
    q(".st-free").hidden = true;
    view.classList.remove("raging");
    // возврат меньше ставки не празднуем как победу
    if (result.capped) say(`Максимальный выигрыш: ${win} ⭐`, true);
    else if (win > price) say(`Выигрыш ${win} ⭐`, true);
    else say(win ? `Вернулось ${win} из ${price} ⭐` : "Пусто, море спокойно");
    busy = false;
    controls();
    if (auto) {
      auto--;
      if (result.bonus) auto = 0; // после шторма автоспин останавливается
      if (auto) setTimeout(() => !view.hidden && play(false), 500);
      controls();
    }
  }

  function rules() {
    const value = BETS[bet];
    q(".st-help").innerHTML = `
      <p>Выигрыш дают 8 и больше одинаковых подарков в любых местах поля. Они исчезают, сверху падают новые.</p>
      <table><tr><th></th><th>8–9</th><th>10–11</th><th>12+</th></tr>${STORM.SYMBOLS.map(([emoji, , pays]) =>
        `<tr><td><span class="cell mini"><span class="icon">${emoji}</span></span></td>${pays.map((p) => `<td>${Math.round(p * value)} ⭐</td>`).join("")}</tr>`).join("")}</table>
      <p>Кристаллы ×2–×500 складываются и умножают выигрыш спина.</p>
      <p>4 и больше водоворотов: ${STORM.FREE} бесплатных спинов и ${STORM.SCATTER_PAY[4] * value}–${STORM.SCATTER_PAY[6] * value} ⭐. В шторме множитель копится, 3 водоворота добавляют ${STORM.MORE} спинов.</p>
      <p>Максимум за раунд: ${STORM.MAX_WIN} ставок. Шторм выпадает примерно раз в 300 спинов, с двойным шансом раз в 140.</p>
      <p>В среднем игра возвращает около 94% ставки (двойной шанс 91%, покупка 90%), на коротком отрезке результат может быть любым. Звёзды только игровые.</p>`;
  }

  act("spin").onclick = () => play(false);
  act("buy").onclick = () => {
    const question = `Купить шторм за ${BETS[bet] * STORM.BUY} ⭐?`;
    // в Telegram обычное окно подтверждения открывается не везде, поэтому берём его собственное
    if (tg?.isVersionAtLeast?.("6.2")) tg.showConfirm(question, (yes) => yes && play(true));
    else if (confirm(question)) play(true);
  };
  act("double").onclick = () => { double = !double; controls(); };
  act("less").onclick = () => { bet--; rules(); controls(); };
  act("more").onclick = () => { bet++; rules(); controls(); };
  act("speed").onclick = () => { speed = (speed + 1) % 3; controls(); };
  act("auto").onclick = () => {
    if (auto) auto = 0;
    else auto = 10;
    controls();
    if (auto && !busy) play(false);
  };
  act("help").onclick = () => { rules(); q(".st-help").hidden = !q(".st-help").hidden; };
  act("back").onclick = () => { auto = 0; view.hidden = true; };
  $("me").addEventListener("click", () => { auto = 0; view.hidden = true; });

  const entry = document.createElement("button");
  entry.className = "banner game upBanner";
  entry.dataset.art = "storm";
  entry.innerHTML = `<span class="upArrow">⚡</span><span><small>🌊 Крути подарки</small><b>ШТОРМ</b><em>до ×${STORM.MAX_WIN}</em></span>`;
  entry.onclick = () => {
    view.hidden = false;
    view.scrollTop = 0;
    if (!gridBox.childElementCount) {
      // стартовое поле просто для вида, без выигрыша
      draw(Array.from({ length: STORM.COLS }, (_, x) => Array.from({ length: STORM.ROWS }, (_, y) => ({ k: (x * 3 + y) % STORM.SYMBOLS.length }))), true);
    }
    controls();
  };
  menu.append(entry);

  const style = document.createElement("style");
  style.textContent = `
html body [data-art="storm"] { --icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Cpath d='M28 3L10 27h11l-3 18 20-26H26z'/%3E%3C/svg%3E"); }
#storm { position: fixed; inset: 0; z-index: 4; overflow-y: auto; overflow-x: hidden; padding: var(--head, 90px) 10px 24px; color: #fff; text-align: center; background: linear-gradient(#0b1230, #0a2a55 55%, #03101f); }
#storm[hidden] { display: none; }
.st-body { position: relative; max-width: 460px; margin: 0 auto; }
.st-sky { position: fixed; inset: 0; pointer-events: none; overflow: hidden; }
.st-sky::before { content: ""; position: absolute; inset: -40px 0 0; opacity: .25; background: repeating-linear-gradient(105deg, transparent 0 23px, #9fd8ff 23px 24px, transparent 24px 47px); -webkit-mask: repeating-linear-gradient(#000 0 14px, transparent 14px 40px); mask: repeating-linear-gradient(#000 0 14px, transparent 14px 40px); animation: st-rain .5s linear infinite; }
.st-sky::after { content: ""; position: absolute; inset: 0; background: radial-gradient(70% 40% at 70% 0, #9fd8ff, transparent); opacity: 0; animation: st-flash 7s infinite; }
.st-sky i { position: absolute; left: -10%; right: -10%; bottom: -30px; height: 110px; border-radius: 45% 55% 0 0; background: #1667b355; animation: st-wave 5s ease-in-out infinite alternate; }
.st-sky i + i { bottom: -55px; background: #2f9bff44; animation-duration: 3.6s; animation-direction: alternate-reverse; }
#storm.raging .st-sky::after { animation-duration: 1.8s; }
@keyframes st-rain { to { transform: translate(-10px, 40px); } }
@keyframes st-flash { 0%, 91%, 95%, 100% { opacity: 0; } 92% { opacity: .5; } 97% { opacity: .3; } }
@keyframes st-wave { to { transform: translateX(7%) rotate(1.5deg); } }
#storm button { font: inherit; color: #fff; cursor: pointer; touch-action: manipulation; }
#storm button:disabled { opacity: .45; }
.st-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.st-title b { display: block; font-size: 26px; letter-spacing: .18em; text-shadow: 0 0 14px #5ad1ff; }
.st-title span { font-size: 10px; letter-spacing: .3em; color: #9fd8ff; }
.st-small { min-width: 44px; padding: 8px 14px; border: 1px solid #ffffff2b; border-radius: 999px; background: #0d1b38cc; font-size: 13px !important; }
.st-free { margin-bottom: 8px; padding: 8px; border-radius: 12px; background: linear-gradient(90deg, #2f7dff, #7a4fff); font-weight: 800; font-size: 13px; }
.st-help { margin-bottom: 10px; padding: 12px; border-radius: 16px; background: #0d1b38f2; font-size: 12px; line-height: 1.45; text-align: left; }
.st-help table { width: 100%; text-align: center; }
#storm .cell.mini { width: 34px; margin: 0 auto; } #storm .cell.mini > .icon { font-size: 22px; }
.st-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 4px; padding: 6px; border: 1px solid #5ad1ff55; border-radius: 18px; background: #06122bd9; box-shadow: 0 0 24px #2f7dff55; overflow: hidden; }
.st-grid > div { display: grid; gap: 4px; min-width: 0; }
.cell { position: relative; display: grid; place-items: center; aspect-ratio: 1; min-width: 0; border-radius: 50%; background: radial-gradient(#1d3566, #0c1836); transition: transform .2s, opacity .2s; }
.cell > .icon { font-size: clamp(30px, 11vw, 50px); line-height: 1; }
.cell > .icon .gift-art { display: block; width: 1.05em; height: 1.05em; }
.cell > img { width: 88%; }
.cell em { position: absolute; bottom: 0; font: italic 900 13px system-ui; text-shadow: 0 0 3px #000, 0 0 3px #000; }
.cell.fall { animation: st-fall .34s cubic-bezier(.3, .8, .4, 1.15) backwards; animation-delay: calc((4 - var(--row)) * 35ms); }
@keyframes st-fall { from { transform: translateY(-520%); opacity: 0; } }
.cell.win { box-shadow: 0 0 0 2px #7de8ff, 0 0 16px #5ad1ff; animation: st-pop .32s ease-in-out 2; }
.cell.boom { box-shadow: 0 0 0 2px #ffe66d, 0 0 18px #ffb020; animation: st-pop .4s ease-in-out 2; }
@keyframes st-pop { 50% { transform: scale(1.14); } }
.cell.gone { transform: scale(0); opacity: 0; }
.st-say { min-height: 22px; margin: 10px 0; font-size: 14px; color: #bcd8ff; }
.st-say.strong { font-size: 19px; font-weight: 900; color: #fff; text-shadow: 0 0 12px #5ad1ff; }
.st-row { display: flex; gap: 8px; margin-bottom: 8px; justify-content: center; }
.st-card { flex: 1; padding: 9px 6px; border: 1px solid #ffffff2b; border-radius: 14px; background: #101f42e6; }
.st-card b { display: block; font-size: 13px; } .st-card small { color: #9fd8ff; }
.st-card.on { border-color: #5ae0a0; background: #0f4a46; }
.st-main { align-items: center; }
.st-bet { flex: 1; display: flex; align-items: center; justify-content: space-between; padding: 6px; border-radius: 999px; background: #101f42e6; }
.st-bet button { width: 44px; height: 44px; border: 0; border-radius: 50%; background: #ffffff1a; font-size: 22px !important; }
.st-bet b { font-size: 20px; }
.st-spin { width: 76px; height: 76px; flex: none; border: 0; border-radius: 50%; background: linear-gradient(135deg, #3fb8ff, #3b4bff); box-shadow: 0 0 22px #3f9dff; }
.st-spin svg { width: 36px; height: 36px; fill: none; stroke: #fff; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.st-net { min-height: 16px; margin: 4px 0; font-size: 12px; color: #8fa6c9; }
@media (prefers-reduced-motion: reduce) { .st-sky::after, .st-sky::before { animation: none; opacity: 0; } }`;
  document.head.append(style);
})();