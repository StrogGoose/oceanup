// снег на фоне: маленькие мягкие точки медленно падают вниз
(() => {
  const canvas = document.createElement("canvas");
  canvas.id = "snow";
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  // мягкая точка рисуется один раз и потом только копируется: так не лагает
  const dot = document.createElement("canvas");
  dot.width = dot.height = 32;
  const d = dot.getContext("2d");
  const soft = d.createRadialGradient(16, 16, 0, 16, 16, 16);
  soft.addColorStop(0, "#ffffff");
  soft.addColorStop(0.4, "#ffffffcc");
  soft.addColorStop(1, "#ffffff00");
  d.fillStyle = soft;
  d.fillRect(0, 0, 32, 32);

  let flakes = [], frame = 0, last = 0, width = 0, height = 0;
  const make = (y) => ({ x: Math.random() * width, y, size: 3 + Math.random() * 5, speed: 9 + Math.random() * 16,
    sway: 4 + Math.random() * 12, phase: Math.random() * 7, alpha: 0.25 + Math.random() * 0.45 });
  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    flakes = Array.from({ length: Math.min(70, Math.round((width * height) / 6500)) }, () => make(Math.random() * height));
  }
  function tick(time) {
    frame = requestAnimationFrame(tick);
    const passed = time - last;
    if (passed < 32) return; // 30 кадров в секунду хватает
    last = time;
    const step = Math.min(passed, 100) / 1000;
    ctx.clearRect(0, 0, width, height);
    flakes.forEach((f, i) => {
      f.y += f.speed * step;
      if (f.y > height + 10) f = flakes[i] = make(-10);
      ctx.globalAlpha = f.alpha;
      ctx.drawImage(dot, f.x + Math.sin(time / 2200 + f.phase) * f.sway, f.y, f.size, f.size);
    });
  }
  // с выключенными анимациями и в свёрнутом приложении снег не идёт
  function toggle() {
    const on = !document.documentElement.classList.contains("no-anim") && !document.hidden;
    canvas.hidden = !on;
    if (on && !frame) frame = requestAnimationFrame(tick);
    if (!on && frame) { cancelAnimationFrame(frame); frame = 0; }
  }
  resize();
  toggle();
  let lastWidth = width;
  window.addEventListener("resize", () => {
    // клавиатура меняет только высоту: снег из-за неё не пересоздаём
    if (window.innerWidth !== lastWidth) { lastWidth = window.innerWidth; resize(); }
  });
  document.addEventListener("visibilitychange", toggle);
  new MutationObserver(toggle).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
})();
