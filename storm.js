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
  const stormIcon = svg(`<circle cx="50" cy="50" r="46" fill="#d7950f"/><path fill="none" stroke="#ffd75a" stroke-width="7" stroke-linecap="round" d="M14 56q2-40 42-40 30 2 30 30-4 26-28 26-20-2-20-20 4-14 18-12"/><path fill="none" stroke="#fceec2" stroke-width="4" stroke-linecap="round" d="M24 76q28 20 56-2"/><path fill="#ffe66d" stroke="#8a5a00" stroke-width="2" d="M58 8L34 54h14l-10 38 34-52H56l12-32z"/>`);
  const crystal = (color) => svg(`<path fill="${color}" d="M50 4l30 26-10 52-20 14-20-14-10-52z"/><path fill="#ffffff" opacity=".45" d="M50 4L38 34 20 30zM38 34l12 62-20-14z"/><path fill="none" stroke="#ffffff" stroke-width="2.5" d="M20 30l18 4 12-30 12 30 18-4M38 34h24L50 96z"/>`);
  const color = (v) => (v >= 100 ? "#ff3d7f" : v >= 25 ? "#ffb020" : v >= 8 ? "#ffd75b" : "#ffc92f");
  const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

  const view = document.createElement("div");
  view.id = "storm";
  view.hidden = true;
  view.innerHTML = `
    <div class="st-sky"><i></i><i></i></div>
    <div class="st-body">
      <div class="st-top"><button class="st-small" data-st="back">‹ Назад</button><div class="st-title"><b>ЗВЕЗДОПАД</b><span>StarTON</span></div><button class="st-small" data-st="help">?</button></div>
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
        <button class="st-small" data-st="sound" aria-label="Звук"></button>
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
    if (c.k === "S") box.innerHTML = `<img alt="Вихрь" src="${stormIcon}">`;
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
    act("buy").innerHTML = `<b>Купить звездопад</b><small>${value * STORM.BUY} ⭐</small>`;
    act("double").disabled = busy;
    act("double").classList.toggle("on", double);
    act("double").innerHTML = `<b>Двойной шанс: ${double ? "вкл" : "выкл"}</b><small>спин ${cost()} ⭐</small>`;
    act("less").disabled = busy || bet === 0;
    act("more").disabled = busy || bet === BETS.length - 1;
    act("back").disabled = busy;
    $("me").disabled = busy;
    act("speed").textContent = `Скорость ${"●".repeat(speed + 1)}${"○".repeat(2 - speed)}`;
    act("sound").textContent = muted ? "🔇" : "🔊";
    act("auto").textContent = auto ? `Стоп (${auto})` : "Автоспин ×10";
    q(".st-net").textContent = net ? `За этот заход: ${net > 0 ? "+" : "−"}${Math.abs(net)} ⭐` : "";
  }

  // ===== звуки: всё синтезируется в браузере, общий выключатель с остальной игрой =====
  let ac, master, noiseData;
  function sound() {
    if (muted || !window.AudioContext) return null;
    if (!ac) {
      ac = new AudioContext();
      master = ac.createDynamicsCompressor(); // чтобы наложенные звуки не хрипели
      master.connect(ac.destination);
      noiseData = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const data = noiseData.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    ac.resume();
    return ac;
  }
  function envelope(at, length, volume) {
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length);
    gain.connect(master);
    return gain;
  }
  function tone(freq, { delay = 0, length = 0.15, volume = 0.12, type = "triangle", to } = {}) {
    if (!sound()) return;
    const at = ac.currentTime + delay;
    const osc = ac.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, at + length);
    osc.connect(envelope(at, length, volume));
    osc.start(at);
    osc.stop(at + length + 0.02);
  }
  function noise({ delay = 0, length = 0.3, volume = 0.15, from = 800, to = 200, type = "lowpass" } = {}) {
    if (!sound()) return;
    const at = ac.currentTime + delay;
    const source = ac.createBufferSource();
    source.buffer = noiseData;
    const filter = ac.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + length);
    source.connect(filter).connect(envelope(at, length, volume));
    source.start(at);
    source.stop(at + length + 0.02);
  }
  const notes = (list, gap, options) => list.forEach((freq, i) => tone(freq, { ...options, delay: i * gap }));
  const SFX = {
    spin: () => noise({ from: 300, to: 3000, length: 0.28, volume: 0.1, type: "bandpass" }),
    land: () => [0, 1, 2, 3, 4, 5].forEach((i) => tone(190 + i * 14, { delay: 0.16 + i * 0.03, length: 0.07, volume: 0.07, type: "sine", to: 90 })),
    // с каждым осыпанием подряд мелодия выше
    win: (chain) => { const base = 520 * 2 ** (Math.min(chain, 7) / 6); notes([base, base * 1.26, base * 1.5, base * 2], 0.06, { length: 0.22 }); },
    pop: () => { noise({ from: 5000, to: 900, length: 0.18, volume: 0.12, type: "highpass" }); tone(900, { length: 0.1, to: 200, volume: 0.08, type: "square" }); },
    crystal: () => notes([1568, 2093, 2637], 0.05, { length: 0.3, volume: 0.07, type: "sine" }),
    vortex: () => { tone(110, { length: 0.5, to: 440, type: "sawtooth", volume: 0.09 }); noise({ from: 2500, to: 200, length: 0.4, volume: 0.1 }); },
    multiply: () => { tone(300, { length: 0.45, to: 1500, type: "sawtooth", volume: 0.07 }); notes([1047, 1319, 1568], 0.07, { delay: 0.4, length: 0.3 }); noise({ delay: 0.4, from: 1200, to: 100, length: 0.5, volume: 0.2 }); },
    storm: () => { noise({ from: 900, to: 60, length: 1.3, volume: 0.35 }); notes([392, 523, 659, 784, 1047], 0.13, { length: 0.4, volume: 0.12 }); },
    big: () => { notes([523, 659, 784, 1047, 784, 1047, 1319, 1568], 0.11, { length: 0.35, volume: 0.13 }); noise({ from: 6000, to: 2000, length: 1.2, volume: 0.06, type: "highpass" }); },
    coin: () => tone(1760, { length: 0.05, volume: 0.05, type: "square" }),
  };

  // ===== эффекты: искры и падающие звёзды на одном холсте, всплывающие суммы, тряска =====
  const calm = () => document.documentElement.classList.contains("no-anim");
  const canvas = document.createElement("canvas");
  canvas.className = "st-fx";
  view.append(canvas);
  const paintbrush = canvas.getContext("2d");
  let sparks = [], frame = 0, last = 0;
  function emit(list) {
    if (calm()) return;
    sparks.push(...list);
    if (sparks.length > 240) sparks.splice(0, sparks.length - 240); // потолок, чтобы не лагало
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }
  function tick(now) {
    const step = Math.min(now - last, 50) / 1000;
    last = now;
    if (canvas.width !== innerWidth || canvas.height !== innerHeight) { canvas.width = innerWidth; canvas.height = innerHeight; }
    paintbrush.clearRect(0, 0, canvas.width, canvas.height);
    paintbrush.lineCap = "round";
    sparks = sparks.filter((p) => (p.life -= step) > 0);
    for (const p of sparks) {
      p.vy += p.gravity * step;
      p.x += p.vx * step;
      p.y += p.vy * step;
      paintbrush.globalAlpha = Math.min(1, p.life * 2);
      paintbrush.strokeStyle = p.color;
      paintbrush.lineWidth = p.size;
      paintbrush.beginPath();
      paintbrush.moveTo(p.x, p.y);
      paintbrush.lineTo(p.x - p.vx * p.tail, p.y - p.vy * p.tail); // хвост по направлению полёта
      paintbrush.stroke();
    }
    frame = sparks.length && !view.hidden ? requestAnimationFrame(tick) : 0;
    if (!frame) { sparks = []; paintbrush.clearRect(0, 0, canvas.width, canvas.height); }
  }
  const any = (list) => list[Math.floor(Math.random() * list.length)];
  function burst(element, count = 7, power = 190) {
    const box = element.getBoundingClientRect();
    emit(Array.from({ length: count }, () => {
      const angle = Math.random() * 7, force = power * (0.4 + Math.random());
      return { x: box.left + box.width / 2, y: box.top + box.height / 2, vx: Math.cos(angle) * force, vy: Math.sin(angle) * force - 60,
        gravity: 420, life: 0.4 + Math.random() * 0.4, size: 2 + Math.random() * 2.5, tail: 0.04, color: any(["#fff6d0", "#ffd666", "#ffb000", "#ffffff"]) };
    }));
  }
  function meteors(count = 14) {
    emit(Array.from({ length: count }, (_, i) => ({ x: Math.random() * innerWidth * 1.4, y: -40 - i * 55, vx: -260, vy: 620,
      gravity: 0, life: 1.4 + i * 0.07, size: 1.5 + Math.random() * 2, tail: 0.13, color: any(["#ffd666", "#ffffff", "#ffc52e"]) })));
  }
  function restart(element, name) {
    element.classList.remove(name);
    void element.offsetWidth;
    element.classList.add(name);
  }
  const shake = () => !calm() && restart(gridBox, "shake");
  function floating(text) {
    const tag = document.createElement("div");
    tag.className = "st-float";
    tag.textContent = text;
    tag.style.top = `${gridBox.offsetTop + gridBox.offsetHeight / 2}px`;
    q(".st-body").append(tag);
    setTimeout(() => tag.remove(), 900);
  }
  // большое поздравление только за настоящий крупный выигрыш
  async function celebrate(win, times) {
    const title = times >= 100 ? "ЗВЁЗДНЫЙ ВЫИГРЫШ" : times >= 30 ? "ОГРОМНЫЙ ВЫИГРЫШ" : "КРУПНЫЙ ВЫИГРЫШ";
    const box = document.createElement("button");
    box.className = "st-big";
    box.innerHTML = `<span>${title}</span><b></b><small>нажми, чтобы продолжить</small>`;
    view.append(box);
    let closed = false;
    const done = new Promise((resolve) => (box.onclick = () => { closed = true; resolve(); }));
    SFX.big();
    meteors(24);
    const started = performance.now();
    let coinAt = 0;
    const count = (now) => {
      const part = closed ? 1 : Math.min(1, (now - started) / 1400);
      box.querySelector("b").textContent = `${Math.round(win * (1 - (1 - part) ** 3))} ⭐`;
      if (part < 1) {
        if (now - coinAt > 90) { coinAt = now; SFX.coin(); }
        requestAnimationFrame(count);
      } else burst(box.querySelector("b"), 40, 320);
    };
    requestAnimationFrame(count);
    await Promise.race([done, sleep(3200)]);
    closed = true;
    box.remove();
  }

  // показываем готовый результат: осыпания по очереди
  async function show(result) {
    const wait = (ms) => sleep(ms * SPEEDS[speed]);
    const value = BETS[bet];
    let shown = 0;
    for (const one of result.spins) {
      if (one.free) {
        q(".st-free").hidden = false;
        q(".st-free").textContent = `🌠 Звездопад: осталось ${one.left} · множитель ×${Math.max(one.stack, 1)} · ${Math.round(shown * value)} ⭐`;
      }
      for (let i = 0; i < one.steps.length; i++) {
        const step = one.steps[i];
        SFX.spin();
        draw(step.grid, i === 0);
        SFX.land();
        await wait(520);
        // только что упавшие кристаллы и вихри дают о себе знать
        const fresh = [...gridBox.querySelectorAll(".cell.special.fall")];
        if (fresh.some((box) => box.data.k === "M")) SFX.crystal();
        if (fresh.some((box) => box.data.k === "S")) SFX.vortex();
        fresh.forEach((box) => burst(box, 6, 110));
        if (!step.winners.length) continue;
        const gone = new Set(step.winners.map((w) => w.k));
        gridBox.querySelectorAll(".cell").forEach((box) => gone.has(box.data.k) && box.classList.add("win"));
        say(step.winners.map((w) => `${STORM.SYMBOLS[w.k][0]} × ${w.n}`).join("   ") + ` = ${Math.round(step.gain * value)} ⭐`);
        SFX.win(i);
        floating(`+${Math.round(step.gain * value)} ⭐`);
        await wait(650);
        SFX.pop();
        gridBox.querySelectorAll(".cell.win").forEach((box) => { burst(box); box.classList.add("gone"); });
        await wait(220);
      }
      if (one.times > 1) {
        SFX.multiply();
        gridBox.querySelectorAll(".cell.special").forEach((box) => {
          if (box.data.k !== "M") return;
          box.classList.add("boom");
          burst(box, 18, 260);
        });
        say(`Множитель ×${one.times}`, true);
        floating(`×${one.times}`);
        await wait(450);
        shake();
        await wait(350);
      }
      if (one.scatterPay || (!one.free && one.bonus)) {
        SFX.vortex();
        gridBox.querySelectorAll(".cell.special").forEach((box) => {
          if (box.data.k !== "S") return;
          box.classList.add("boom");
          burst(box, 16, 230);
        });
      }
      shown += one.win;
      if (one.bonus) {
        say(`Начинается звездопад: ${STORM.FREE} бесплатных спинов`, true);
        view.classList.add("raging");
        SFX.storm();
        meteors(30);
        restart(view, "flash");
        shake();
        await wait(1400);
      }
      if (one.more) {
        say(`Ещё +${one.more} спинов`, true);
        await wait(900);
      }
      if (one.free) { if (Math.random() < 0.6) meteors(4); await wait(250); }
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
    statBet(4, price);
    statWin(4, price, win);
    render();
    // выигрыш сохраняем сразу: если игру закроют во время анимации, он не пропадёт
    save("coins", coins + win);
    pending = win;
    controls();
    say(buy ? "Звездопад куплен" : "…");
    sound(); // браузер разрешает звук только сразу после нажатия
    if (buy) { view.classList.add("raging"); SFX.storm(); meteors(30); restart(view, "flash"); }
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
    else say(win ? `Вернулось ${win} из ${price} ⭐` : "Пусто, небо спокойно");
    if (win >= value * 10 && win > price && !view.hidden) await celebrate(win, win / value);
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
      <p>4 и больше вихрей: ${STORM.FREE} бесплатных спинов и ${STORM.SCATTER_PAY[4] * value}–${STORM.SCATTER_PAY[6] * value} ⭐. В звездопаде множитель копится, 3 вихря добавляют ${STORM.MORE} спинов.</p>
      <p>Максимум за раунд: ${STORM.MAX_WIN} ставок. Звездопад выпадает примерно раз в 300 спинов, с двойным шансом раз в 140.</p>
      <p>В среднем игра возвращает около 94% ставки (двойной шанс 91%, покупка 90%), на коротком отрезке результат может быть любым. Звёзды только игровые.</p>`;
  }

  act("spin").onclick = () => play(false);
  act("buy").onclick = () => {
    const question = `Купить звездопад за ${BETS[bet] * STORM.BUY} ⭐?`;
    // в Telegram обычное окно подтверждения открывается не везде, поэтому берём его собственное
    if (tg?.isVersionAtLeast?.("6.2")) tg.showConfirm(question, (yes) => yes && play(true));
    else if (confirm(question)) play(true);
  };
  act("double").onclick = () => { double = !double; controls(); };
  act("less").onclick = () => { bet--; rules(); controls(); };
  act("more").onclick = () => { bet++; rules(); controls(); };
  act("sound").onclick = () => { setMuted(!muted); controls(); };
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
  entry.innerHTML = `<span class="upArrow">⚡</span><span><small>🌠 Крути подарки</small><b>ЗВЕЗДОПАД</b><em>до ×${STORM.MAX_WIN}</em></span>`;
  entry.onclick = () => {
    view.hidden = false;
    view.scrollTop = 0;
    if (!gridBox.childElementCount) {
      // стартовое поле просто для вида, без выигрыша
      draw(Array.from({ length: STORM.COLS }, (_, x) => Array.from({ length: STORM.ROWS }, (_, y) => ({ k: (x * 3 + y) % STORM.SYMBOLS.length }))), true);
    }
    controls();
  };
  gameCover(entry, 5);
  menu.append(entry);

  const style = document.createElement("style");
  style.textContent = `
html body [data-art="storm"] { --icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Cpath d='M28 3L10 27h11l-3 18 20-26H26z'/%3E%3C/svg%3E"); }
#storm { position: fixed; inset: 0; z-index: 4; overflow-y: auto; overflow-x: hidden; padding: var(--head, 90px) 10px 24px; color: #ffffff; text-align: center; background: linear-gradient(#19150e, #282216 55%, #0e0c08); }
#storm[hidden] { display: none; }
.st-body { position: relative; max-width: 460px; margin: 0 auto; }
.st-sky { position: fixed; inset: 0; pointer-events: none; overflow: hidden; }
.st-sky::before { content: ""; position: absolute; inset: 0; opacity: .55; background: radial-gradient(1.5px 1.5px at 12% 18%, #ffffff, transparent), radial-gradient(2px 2px at 78% 9%, #ffd666, transparent), radial-gradient(1.5px 1.5px at 45% 33%, #ffffff, transparent), radial-gradient(2px 2px at 91% 47%, #ffffff, transparent), radial-gradient(1.5px 1.5px at 7% 61%, #ffd666, transparent), radial-gradient(1.5px 1.5px at 63% 76%, #ffffff, transparent), radial-gradient(2px 2px at 28% 88%, #ffd666, transparent); }
.st-sky::after { content: ""; position: absolute; inset: 0; background: radial-gradient(80% 45% at 50% 0, #ffc52e40, transparent); }
.st-sky i { display: none; }
#storm.raging .st-sky::after { background: radial-gradient(100% 70% at 50% 0, #ffc52e80, transparent); }
#storm button { font: inherit; color: #ffffff; cursor: pointer; touch-action: manipulation; }
#storm button:disabled { opacity: .45; }
.st-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.st-title b { display: block; font-size: 22px; letter-spacing: .1em; text-shadow: 0 0 14px #ffd75a; }
.st-title span { font-size: 10px; letter-spacing: .3em; color: #ffdd5c; }
.st-small { min-width: 44px; padding: 8px 14px; border: 1px solid #ffffff2b; border-radius: 999px; background: #1d1910cc; font-size: 13px !important; }
.st-free { margin-bottom: 8px; padding: 8px; border-radius: 12px; background: linear-gradient(90deg, #ffc92f, #ffd34f); font-weight: 800; font-size: 13px; }
.st-help { margin-bottom: 10px; padding: 12px; border-radius: 16px; background: #1d1910f2; font-size: 12px; line-height: 1.45; text-align: left; }
.st-help table { width: 100%; text-align: center; }
#storm .cell.mini { width: 34px; margin: 0 auto; } #storm .cell.mini > .icon { font-size: 22px; }
.st-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 4px; padding: 6px; border: 1px solid #ffd75a55; border-radius: 18px; background: #14110bd9; box-shadow: 0 0 24px #ffc92f55; overflow: hidden; }
.st-grid > div { display: grid; gap: 4px; min-width: 0; }
.cell { position: relative; display: grid; place-items: center; aspect-ratio: 1; min-width: 0; border-radius: 50%; background: radial-gradient(#be8b27, #1b170f); transition: transform .2s, opacity .2s; }
.cell > .icon { font-size: clamp(30px, 11vw, 50px); line-height: 1; }
.cell > .icon .gift-art { display: block; width: 1.05em; height: 1.05em; }
.cell > img { width: 88%; }
.cell em { position: absolute; bottom: 0; font: italic 900 13px system-ui; text-shadow: 0 0 3px #000000, 0 0 3px #000000; }
.cell.fall { animation: st-fall .34s cubic-bezier(.3, .8, .4, 1.15) backwards; animation-delay: calc((4 - var(--row)) * 35ms); }
@keyframes st-fall { from { transform: translateY(-520%); opacity: 0; } }
.cell.win { box-shadow: 0 0 0 2px #ffda5c, 0 0 16px #ffd75a; animation: st-pop .32s ease-in-out 2; }
.cell.boom { box-shadow: 0 0 0 2px #ffe66d, 0 0 18px #ffb020; animation: st-pop .4s ease-in-out 2; }
@keyframes st-pop { 50% { transform: scale(1.14); } }
.cell.gone { transform: scale(0); opacity: 0; }
.st-say { min-height: 22px; margin: 10px 0; font-size: 14px; color: #fceebf; }
.st-say.strong { font-size: 19px; font-weight: 900; color: #ffffff; text-shadow: 0 0 12px #ffd75a; }
.st-row { display: flex; gap: 8px; margin-bottom: 8px; justify-content: center; }
.st-card { flex: 1; padding: 9px 6px; border: 1px solid #ffffff2b; border-radius: 14px; background: #221d13e6; }
.st-card b { display: block; font-size: 13px; } .st-card small { color: #ffdd5c; }
.st-card.on { border-color: #5ae0a0; background: #252015; }
.st-main { align-items: center; }
.st-bet { flex: 1; display: flex; align-items: center; justify-content: space-between; padding: 6px; border-radius: 999px; background: #221d13e6; }
.st-bet button { width: 44px; height: 44px; border: 0; border-radius: 50%; background: #ffffff1a; font-size: 22px !important; }
.st-bet b { font-size: 20px; }
.st-spin { width: 76px; height: 76px; flex: none; border: 0; border-radius: 50%; background: linear-gradient(135deg, #ffce3f, #ffcd3b); box-shadow: 0 0 22px #ffce3f; }
.st-spin svg { width: 36px; height: 36px; fill: none; stroke: #ffffff; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.st-fx { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 6; pointer-events: none; }
.st-float { position: absolute; left: 0; right: 0; z-index: 2; pointer-events: none; font: italic 900 34px system-ui; color: #ffe08a; text-shadow: 0 2px 0 #7a4b00, 0 0 16px #ffb000; animation: st-up .9s ease-out forwards; }
@keyframes st-up { 0% { transform: scale(.5); opacity: 0; } 25% { transform: scale(1.2); opacity: 1; } 100% { transform: translateY(-70px); opacity: 0; } }
.st-grid.shake { animation: st-shake .4s linear; }
@keyframes st-shake { 20%, 60% { transform: translate(-6px, 2px); } 40%, 80% { transform: translate(6px, -2px); } }
#storm.flash::after { content: ""; position: fixed; inset: 0; z-index: 5; pointer-events: none; background: #fff3c4; animation: st-blink .6s ease-out forwards; }
@keyframes st-blink { from { opacity: .7; } to { opacity: 0; } }
#storm .st-big { position: fixed; inset: 0; z-index: 5; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; border: 0; background: #000c; animation: st-in .35s cubic-bezier(.2, 1.6, .4, 1); }
.st-big span { font: italic 900 28px system-ui; color: #fff; text-shadow: 0 0 18px #ffb000; }
.st-big b { font-size: 52px; color: #ffd666; text-shadow: 0 3px 0 #7a4b00, 0 0 26px #ffb000; }
.st-big small { color: #ffffff99; }
@keyframes st-in { from { transform: scale(.6); opacity: 0; } }
.st-net { min-height: 16px; margin: 4px 0; font-size: 12px; color: #d1bf87; }
`;
  document.head.append(style);
})();
