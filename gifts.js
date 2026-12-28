// свои анимированные подарки вместо эмодзи (рисунки сделаны для этой игры)
(() => {
  const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const spark = (x, y, delay, size = 6) =>
    `<path class="spark" style="animation-delay:${delay}s" fill="#fff" d="M${x} ${y - size}q1 ${size - 1} ${size} ${size}q-${size - 1} 1-${size} ${size}q-1-${size - 1}-${size}-${size}q${size - 1}-1 ${size}-${size}z"/>`;
  const BASE = `[class]{transform-box:fill-box;transform-origin:center}
.spark{animation:spark 1.8s ease-in-out infinite}@keyframes spark{0%,100%{opacity:0;transform:scale(.2)}50%{opacity:1;transform:scale(1) rotate(45deg)}}
.float{animation:float 2.4s ease-in-out infinite}@keyframes float{50%{transform:translateY(-4px)}}
.swing{transform-origin:50% 0;animation:swing 1.8s ease-in-out infinite}@keyframes swing{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}
.pulse{animation:pulse 1.4s ease-in-out infinite}@keyframes pulse{35%{transform:scale(1.08)}}
.bounce{transform-origin:50% 100%;animation:bounce 1.5s ease-in-out infinite}@keyframes bounce{40%{transform:translateY(-6px) scale(.96,1.05)}65%{transform:scale(1.06,.94)}}
.shake{animation:shake 1.8s ease-in-out infinite}@keyframes shake{0%,60%,100%{transform:none}68%,84%{transform:rotate(-8deg)}76%,92%{transform:rotate(8deg)}}
.twist{animation:twist 6s linear infinite}@keyframes twist{to{transform:rotate(360deg)}}
.blink{animation:blink 3s infinite}@keyframes blink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}`;

  const art = {
    "💝": [`.beat{animation:beat 1.2s ease-in-out infinite}@keyframes beat{15%,45%{transform:scale(1.12)}30%{transform:scale(1)}}`,
      `${grad("a", "#ff8ac2", "#e0246b")}${grad("b", "#ffe27a", "#f5a623")}`,
      `<g class="beat"><path fill="url(#a)" d="M50 88C20 68 8 52 8 34 8 20 19 12 30 12c9 0 16 5 20 12 4-7 11-12 20-12 11 0 22 8 22 22 0 18-12 34-42 54z"/><path fill="#fff" opacity=".35" d="M18 32c0-8 6-13 13-13 4 0 3 5-1 6-5 2-7 5-8 10-1 4-4 2-4-3z"/><path fill="url(#b)" d="M12 46l76-6 1 10-75 6zM46 20l10-1 4 64-10 5z"/><path fill="url(#b)" stroke="#c87f0a" stroke-width="1.5" d="M51 45C40 30 24 36 30 45c4 6 14 3 21 0 7 2 18 4 21-3 4-9-12-13-21 3z"/></g>${spark(84, 18, 0)}${spark(14, 72, .9, 5)}`],

    "🧸": [`.wave{transform-origin:20% 90%;animation:wave 1.4s ease-in-out infinite}@keyframes wave{50%{transform:rotate(-26deg)}}.blink{animation:blink 3s infinite}@keyframes blink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}`,
      `${grad("a", "#d99a5b", "#9a5a2b")}`,
      `<g class="float"><ellipse cx="33" cy="84" rx="13" ry="11" fill="url(#a)"/><ellipse cx="67" cy="84" rx="13" ry="11" fill="url(#a)"/><ellipse cx="50" cy="68" rx="24" ry="23" fill="url(#a)"/><ellipse cx="50" cy="72" rx="13" ry="14" fill="#f1cd9d"/><ellipse cx="26" cy="64" rx="8" ry="14" transform="rotate(30 26 64)" fill="url(#a)"/><g class="wave"><ellipse cx="77" cy="55" rx="8" ry="15" transform="rotate(42 77 55)" fill="url(#a)"/></g><circle cx="29" cy="17" r="11" fill="url(#a)"/><circle cx="71" cy="17" r="11" fill="url(#a)"/><circle cx="29" cy="17" r="5" fill="#f1cd9d"/><circle cx="71" cy="17" r="5" fill="#f1cd9d"/><circle cx="50" cy="34" r="25" fill="url(#a)"/><ellipse cx="50" cy="43" rx="13" ry="10" fill="#f1cd9d"/><g class="blink"><circle cx="40" cy="30" r="3.5" fill="#26150a"/><circle cx="60" cy="30" r="3.5" fill="#26150a"/></g><ellipse cx="50" cy="39" rx="5" ry="3.5" fill="#26150a"/><path d="M45 46q5 4 10 0" fill="none" stroke="#26150a" stroke-width="2" stroke-linecap="round"/><path fill="#e0344e" d="M50 58l-13-6v13zM50 58l13-6v13z"/><circle cx="50" cy="58" r="4" fill="#ff6b7f"/></g>`],

    "🎁": [`.lid{animation:lid 2s ease-in-out infinite}@keyframes lid{0%,50%,100%{transform:none}68%{transform:translateY(-13px) rotate(-8deg)}84%{transform:translateY(2px)}}`,
      `${grad("a", "#6fb4ff", "#2c5fe0")}${grad("b", "#ffe27a", "#f29c1f")}`,
      `<rect x="18" y="46" width="64" height="44" rx="6" fill="url(#a)"/><rect x="43" y="46" width="14" height="44" fill="url(#b)"/><g class="lid"><rect x="12" y="32" width="76" height="17" rx="5" fill="url(#a)"/><rect x="43" y="32" width="14" height="17" fill="url(#b)"/><path fill="url(#b)" d="M50 32C40 6 16 16 26 26c5 6 16 6 24 6 8 0 19 0 24-6 10-10-14-20-24 6z"/></g>${spark(14, 22, .2)}${spark(88, 16, 1)}${spark(84, 64, .6, 4)}`],

    "🌹": [`.sway{transform-origin:50% 100%;animation:sway 2.6s ease-in-out infinite}@keyframes sway{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}.fall{animation:fall 2.8s ease-in infinite}@keyframes fall{0%{opacity:0;transform:none}20%{opacity:1}100%{opacity:0;transform:translate(16px,46px) rotate(220deg)}}`,
      `${grad("a", "#ff5c6c", "#b30f2e")}${grad("b", "#6fe08a", "#178a44")}`,
      `<g class="sway"><path d="M50 50q-4 22 0 44" fill="none" stroke="url(#b)" stroke-width="5" stroke-linecap="round"/><path fill="url(#b)" d="M49 72q-24 2-27-16 22-3 27 16zM51 80q22 0 26-18-22-2-26 18z"/><path fill="url(#a)" d="M50 56C30 56 22 40 26 18q12 4 16 10 2-14 8-20 6 6 8 20 4-6 16-10c4 22-4 38-24 38z"/><path fill="#ff8a94" d="M50 46c-11 0-16-9-14-18 8 8 20 8 28 0 2 9-3 18-14 18z"/><path d="M42 30q8-10 16 0-6 7-11 2 2-5 6-2" fill="none" stroke="#8c0820" stroke-width="2.5" stroke-linecap="round"/></g><path class="fall" fill="#ff5c6c" d="M66 34q9 0 9 9-10 2-9-9z"/>`],

    "🎂": [`.flame{transform-origin:50% 100%;animation:fl .5s ease-in-out infinite alternate}@keyframes fl{from{transform:scale(1,1) rotate(-5deg)}to{transform:scale(.8,1.25) rotate(5deg)}}`,
      `${grad("a", "#ffd9e8", "#ff8fbb")}${grad("b", "#a86a45", "#5d3218")}`,
      `<ellipse cx="50" cy="88" rx="42" ry="7" fill="#cfd8ea"/><rect x="16" y="54" width="68" height="33" rx="8" fill="url(#b)"/><rect x="16" y="68" width="68" height="6" fill="#ffd166"/><path fill="url(#a)" d="M16 62v-8q0-10 12-10h44q12 0 12 10v8q-6 8-11 0-6 10-12 0-5 8-11 0-6 10-12 0-5 8-11 0-5 8-11 0z"/>${[32, 50, 68].map((x, i) => `<rect x="${x - 3}" y="27" width="6" height="18" rx="2" fill="${["#6fb4ff", "#ffd166", "#7dffc4"][i]}"/><path class="flame" style="animation-delay:-${i * 0.17}s" fill="#ffb020" d="M${x} 8q9 12 0 18-9-6 0-18z"/><circle cx="${x}" cy="21" r="2.5" fill="#fff6b0"/>`).join("")}`],

    "💐": [`.s1,.s2,.s3{transform-origin:50% 100%;animation:sway 2.2s ease-in-out infinite}.s2{animation-delay:-.7s}.s3{animation-delay:-1.4s}@keyframes sway{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}`,
      `${grad("a", "#f4d7a1", "#c9954f")}`,
      `${[["s1", 28, 32, "#ff5c8a"], ["s2", 50, 20, "#ffd23f"], ["s3", 72, 32, "#a97bff"]].map(([c, x, y, color]) => `<g class="${c}"><path d="M50 68L${x} ${y}" stroke="#22a455" stroke-width="4"/>${[0, 72, 144, 216, 288].map((r) => `<ellipse cx="${x}" cy="${y - 9}" rx="7" ry="10" fill="${color}" transform="rotate(${r} ${x} ${y})"/>`).join("")}<circle cx="${x}" cy="${y}" r="6" fill="#fff3b8"/></g>`).join("")}<path fill="url(#a)" d="M26 50l24 14 24-14-18 44H44z"/><path fill="#e0344e" d="M50 72l-14-7v14zM50 72l14-7v14z"/><circle cx="50" cy="72" r="4" fill="#ff6b7f"/>`],

    "🚀": [`.fire{transform-origin:50% 0;animation:fire .25s ease-in-out infinite alternate}@keyframes fire{to{transform:scale(.75,1.35)}}.fly{animation:fly 1.6s ease-in-out infinite}@keyframes fly{50%{transform:translate(3px,-6px)}}.star{animation:star 1s linear infinite}@keyframes star{from{opacity:1;transform:none}to{opacity:0;transform:translate(-18px,18px)}}`,
      `${grad("a", "#ffffff", "#b9c6e4")}${grad("b", "#ff6b7f", "#c4163c")}`,
      `<g class="fly"><g transform="rotate(45 50 50)"><path class="fire" fill="#ff9f1c" d="M40 70h20q-2 16-10 26-8-10-10-26z"/><path class="fire" style="animation-delay:-.1s" fill="#ffe66d" d="M45 70h10q-1 9-5 15-4-6-5-15z"/><path fill="url(#b)" d="M38 48L22 70l18-4zM62 48l16 22-18-4z"/><path fill="url(#a)" d="M50 4c16 14 20 40 12 66H38C30 44 34 18 50 4z"/><path fill="url(#b)" d="M50 4q10 9 13 20H37q3-11 13-20z"/><circle cx="50" cy="40" r="10" fill="#4aa8ff" stroke="#c4163c" stroke-width="4"/></g></g><g stroke="#9fd0ff" stroke-width="3" stroke-linecap="round"><path class="star" d="M24 62l-5 5"/><path class="star" style="animation-delay:-.4s" d="M38 80l-5 5"/><path class="star" style="animation-delay:-.7s" d="M80 76l-5 5"/></g>`],

    "🍾": [`.cork{animation:cork 2.2s ease-out infinite}@keyframes cork{0%,30%{transform:none;opacity:1}65%{transform:translate(16px,-20px) rotate(160deg);opacity:1}80%,100%{transform:translate(20px,-24px) rotate(220deg);opacity:0}}.bub{opacity:0;animation:bub 2.2s ease-out infinite}@keyframes bub{0%,30%{opacity:0;transform:none}45%{opacity:1}100%{opacity:0;transform:translate(14px,-18px) scale(1.6)}}`,
      `${grad("a", "#3fbf77", "#0d5c34")}${grad("b", "#ffe27a", "#d99a1c")}`,
      `<g transform="rotate(32 50 55)"><path fill="url(#a)" d="M42 16h16v14q0 6 7 13 5 5 5 14v34q0 6-6 6H36q-6 0-6-6V57q0-9 5-14 7-7 7-13z"/><rect x="30" y="60" width="40" height="22" fill="#fff4d6"/><circle cx="50" cy="71" r="7" fill="url(#b)"/><rect x="41" y="14" width="18" height="12" rx="2" fill="url(#b)"/><path d="M36 58v30" stroke="#fff" opacity=".35" stroke-width="3" stroke-linecap="round"/><g class="cork"><rect x="43" y="3" width="14" height="12" rx="3" fill="#c99a63"/></g></g>${[[70, 22, 4, 0], [78, 30, 3, .15], [66, 12, 2.5, .3], [84, 18, 3.5, .45]].map(([x, y, r, d]) => `<circle class="bub" style="animation-delay:${d}s" cx="${x}" cy="${y}" r="${r}" fill="#fff6c9"/>`).join("")}`],

    "🏆": [`.shine{animation:shine 2.2s ease-in-out infinite}@keyframes shine{0%,30%{transform:translateX(-60px) skewX(-20deg)}70%,100%{transform:translateX(70px) skewX(-20deg)}}`,
      `${grad("a", "#fff0a0", "#e79a10")}<clipPath id="c"><path d="M26 10h48v24q0 24-24 26-24-2-24-26z"/></clipPath>`,
      `<g class="float"><path fill="none" stroke="url(#a)" stroke-width="7" d="M28 18H13q0 25 22 27M72 18h15q0 25-22 27"/><path fill="url(#a)" d="M26 10h48v24q0 24-24 26-24-2-24-26zM44 58h12l3 18H41zM30 76h40v7H30zM24 83h52v10H24z"/><g clip-path="url(#c)"><rect class="shine" x="44" y="0" width="12" height="70" fill="#fff" opacity=".6"/></g><path fill="#fff7cf" d="M50 19l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z"/></g>${spark(84, 56, .3)}${spark(16, 60, 1.1)}${spark(78, 8, .7, 5)}`],

    "💍": [`.turn{animation:turn 2.8s ease-in-out infinite}@keyframes turn{50%{transform:rotate(10deg) scaleX(.86)}}`,
      `${grad("a", "#fff0a0", "#d98c0b")}${grad("b", "#ffffff", "#63c8ff")}`,
      `<g class="turn"><ellipse cx="50" cy="65" rx="29" ry="27" fill="none" stroke="url(#a)" stroke-width="10"/><path fill="url(#a)" d="M38 36h24l-4 10H42z"/><path fill="url(#b)" d="M38 12h24l10 12-22 22-22-22z"/><path fill="none" stroke="#2f8fd6" stroke-width="1.5" d="M28 24h44M38 12l4 12 8 22 8-22 4-12M42 24l8-12 8 12"/></g>${spark(72, 12, 0, 10)}${spark(22, 34, .9)}${spark(84, 58, 1.3, 5)}`],

    "💎": [`.hue{animation:hue 3s linear infinite}@keyframes hue{50%{filter:hue-rotate(80deg)}}`,
      `${grad("a", "#b8f4ff", "#2a8cff")}`,
      `<g class="float"><g class="hue"><path fill="url(#a)" d="M24 18h52l18 24-44 48L6 42z"/><path fill="#fff" opacity=".55" d="M24 18l12 24H6zM50 18l14 24H36z"/><path fill="#0b3f9e" opacity=".3" d="M64 42h30L50 90z"/><path fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" d="M6 42h88M24 18l12 24 14 48 14-48 12-24M36 42l14-24 14 24"/></g></g>${spark(20, 12, .2, 9)}${spark(88, 24, 1)}${spark(78, 76, .6, 5)}`],
  };

  // редкие подарки: [цвета градиента, рисунок]
  const G = "url(#b)";
  const gold = grad("b", "#fff0a0", "#e0960f");
  const make = (c1, c2, body, x = 82, y = 18) => ["", grad("a", c1, c2) + gold, body + spark(x, y, .3) + spark(16, 74, 1.1, 5)];
  const eyes = (x1, x2, y, r = 5) => `<g class="blink"><circle cx="${x1}" cy="${y}" r="${r}" fill="#141418"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#141418"/><circle cx="${x1 + 2}" cy="${y - 2}" r="${r / 3}" fill="#fff"/><circle cx="${x2 + 2}" cy="${y - 2}" r="${r / 3}" fill="#fff"/></g>`;
  const petals = (n, x, y, rx, ry, color) => Array.from({ length: n }, (_, i) => `<ellipse cx="${x}" cy="${y - ry}" rx="${rx}" ry="${ry}" fill="${color}" transform="rotate(${(360 / n) * i} ${x} ${y})"/>`).join("");

  Object.assign(art, {
    "🍬": make("#ff7ab6", "#7a5cff", `<g class="swing"><path d="M52 56l22 36" stroke="#f2e3c6" stroke-width="7" stroke-linecap="round"/><circle cx="44" cy="40" r="31" fill="url(#a)"/><g class="twist"><path fill="none" stroke="#ffe66d" stroke-width="6" stroke-linecap="round" d="M44 40c6-6 14 2 8 9-9 10-25 1-21-12 4-15 27-19 35-2"/><circle cx="44" cy="40" r="31" fill="none"/></g></g>`),
    "🍀": make("#8dffb0", "#12a150", `<g class="float"><path d="M22 84l52-52" stroke="url(#b)" stroke-width="8" stroke-linecap="round"/><g class="pulse">${[0, 90, 180, 270].map((r) => `<path fill="url(#a)" stroke="#0c7a3b" stroke-width="1.5" d="M50 46C30 36 32 16 43 16q6 0 7 7 1-7 7-7c11 0 13 20-7 30z" transform="rotate(${r} 50 46)"/>`).join("")}<circle cx="50" cy="46" r="6" fill="url(#b)"/></g></g>`),
    "🏮": make("#ff8a5c", "#c4162b", `<g class="swing"><path d="M50 2v14" stroke="url(#b)" stroke-width="3"/><rect x="34" y="14" width="32" height="10" rx="3" fill="url(#b)"/><ellipse class="pulse" cx="50" cy="48" rx="32" ry="27" fill="url(#a)"/><ellipse cx="50" cy="48" rx="12" ry="20" fill="#ffe27a" opacity=".75"/><path fill="none" stroke="#8f0d1f" stroke-width="2" d="M50 21q-44 27 0 54 44-27 0-54"/><rect x="34" y="73" width="32" height="9" rx="3" fill="url(#b)"/><path stroke="url(#b)" stroke-width="3" d="M44 82v14M50 82v16M56 82v14"/></g>`),
    "🎒": make("#5ec8ff", "#2753c9", `<g class="bounce"><path fill="none" stroke="#1b3a8f" stroke-width="7" d="M36 24q0-18 14-18t14 18"/><rect x="18" y="20" width="64" height="72" rx="24" fill="url(#a)"/><rect x="28" y="54" width="44" height="30" rx="10" fill="#1f46ad"/><path stroke="url(#b)" stroke-width="4" stroke-linecap="round" d="M32 64h36"/><circle cx="68" cy="68" r="4" fill="url(#b)"/><path fill="#fff" opacity=".3" d="M27 44q2-17 21-19-14 7-15 22z"/></g>`),
    "📅": make("#ff7a7a", "#d2203c", `<g class="float"><rect x="14" y="18" width="72" height="72" rx="12" fill="#f5f7ff"/><path fill="url(#a)" d="M14 40V30q0-12 12-12h48q12 0 12 12v10z"/><path stroke="url(#b)" stroke-width="6" stroke-linecap="round" d="M32 10v16M68 10v16"/><path class="pulse" fill="url(#a)" d="M50 46l6 13 14 1-11 10 4 14-13-8-13 8 4-14-11-10 14-1z"/></g>`),
    "🧙": make("#a97bff", "#3b1c8c", `<g class="bounce"><ellipse cx="50" cy="78" rx="44" ry="13" fill="url(#a)"/><path fill="url(#a)" d="M24 76Q38 46 44 22q4-16 30-12-14 4-10 18l14 48q-28 12-54 0z"/><path fill="#ff9f1c" d="M28 66q22 9 46 0l3 10q-26 11-52 0z"/><rect x="43" y="66" width="16" height="14" rx="2" fill="none" stroke="url(#b)" stroke-width="4"/></g>`),
    "🎅": make("#ff5c6c", "#b00f28", `<g class="bounce"><path fill="url(#a)" d="M16 74Q24 18 60 14q26-1 26 44l-14-4q-4-16-10-14l10 34z"/><rect x="10" y="68" width="68" height="20" rx="10" fill="#fff"/><g class="swing"><circle cx="85" cy="62" r="12" fill="#fff"/></g></g>`, 30, 20),
    "🔔": make("#ffe27a", "#d98c0b", `<g class="swing"><path fill="#2fbf6b" d="M50 24Q30 0 12 14q14 20 38 10zM50 24q20-24 38-10-14 20-38 10z"/>${[[32, 54], [66, 58]].map(([x, y]) => `<path fill="url(#a)" d="M${x - 24} ${y + 24}q10-4 10-20 0-22 14-22t14 22q0 16 10 20z"/><circle cx="${x}" cy="${y + 29}" r="7" fill="#c97a08"/>`).join("")}<path fill="#e0243f" d="M50 24l-18-10v20zM50 24l18-10v20z"/><circle cx="50" cy="24" r="6" fill="#ff5c6c"/></g>`),
    "🧿": make("#4f8dff", "#0b2a8c", `<g class="pulse"><circle cx="50" cy="52" r="40" fill="url(#a)"/><circle cx="50" cy="52" r="27" fill="#fff"/><circle cx="50" cy="52" r="18" fill="#46d3ff"/><g class="blink"><circle cx="50" cy="52" r="9" fill="#08080c"/><circle cx="54" cy="48" r="3" fill="#fff"/></g></g>`),
    "🎩": make("#4a4d63", "#0d0e16", `<g class="bounce"><ellipse cx="50" cy="80" rx="44" ry="12" fill="url(#a)" stroke="#7f87b0" stroke-width="2"/><path fill="url(#a)" stroke="#7f87b0" stroke-width="2" d="M25 22h50l-4 56q-21 8-42 0z"/><ellipse cx="50" cy="22" rx="25" ry="7" fill="#2c2f42" stroke="#7f87b0" stroke-width="2"/><path fill="#e0243f" d="M28 62q22 8 44 0l-1 12q-21 8-42 0z"/></g>`),
    "🌸": make("#ffd3e6", "#ff6fa8", `<g class="float"><g class="twist">${petals(5, 50, 50, 16, 21, "url(#a)")}<circle cx="50" cy="50" r="42" fill="none"/></g><circle class="pulse" cx="50" cy="50" r="11" fill="url(#b)"/></g>`),
    "🔮": make("#e3b8ff", "#5a2bd6", `<circle class="pulse" cx="50" cy="44" r="36" fill="url(#a)"/><g class="twist"><path fill="none" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round" d="M32 46q4-20 24-16M66 40q-2 22-24 20"/><circle cx="50" cy="44" r="28" fill="none"/></g><ellipse cx="36" cy="30" rx="8" ry="12" transform="rotate(35 36 30)" fill="#fff" opacity=".5"/><path fill="url(#b)" d="M28 74h44l10 20H18z"/>`),
    "🧪": make("#ff8ad8", "#d11d7a", `<g class="shake"><path fill="#cfe9ff" opacity=".35" stroke="#dff1ff" stroke-width="3" d="M40 12h20v24l22 40q6 16-10 16H28q-16 0-10-16l22-40z"/><path fill="url(#a)" d="M31 54h38l12 24q4 11-9 11H28q-13 0-9-11z"/><rect x="36" y="6" width="28" height="10" rx="4" fill="url(#b)"/><path fill="#fff" d="M50 80q-22-13-9-20 6-2 9 4 3-6 9-4 13 7-9 20z"/></g><circle class="float" cx="72" cy="30" r="6" fill="#ff8ad8"/>`),
    "💘": make("#ff7aa8", "#d60f55", `<path class="pulse" fill="url(#a)" d="M50 86C24 68 12 54 12 38q0-22 20-22 13 0 18 14 5-14 18-14 20 0 20 22c0 16-12 30-38 48z"/><g class="float"><path stroke="url(#b)" stroke-width="5" stroke-linecap="round" d="M8 80l78-60"/><path fill="url(#b)" d="M94 12l-6 22-14-18zM4 70l16 2-4 12zM14 88l4-16 10 8z"/></g>`, 30, 12),
    "🥀": make("#ff4d6d", "#8c0a28", `<path fill="#bfe8ff" opacity=".22" stroke="#dff4ff" stroke-width="2.5" d="M20 84V42q0-34 30-34t30 34v42z"/><g class="swing"><path fill="none" stroke="#2f9d5b" stroke-width="4" d="M50 80q8-20 0-38"/><path fill="#2f9d5b" d="M52 66q18 0 18-14-16-2-18 14z"/><circle cx="50" cy="36" r="17" fill="url(#a)"/><path fill="none" stroke="#ff9fb0" stroke-width="2.5" d="M42 34q8-10 16 0-6 8-11 2 2-5 6-1"/></g><rect x="12" y="82" width="76" height="12" rx="6" fill="url(#b)"/>`),
    "💀": make("#e8f0ff", "#8fa0d0", `<g class="shake"><path fill="url(#a)" d="M16 46q0-36 34-36t34 36q0 16-12 22v20H28V68q-12-6-12-22z"/><g class="pulse"><circle cx="36" cy="48" r="10" fill="#0b1030"/><circle cx="64" cy="48" r="10" fill="#0b1030"/><circle cx="36" cy="48" r="5" fill="#36e6ff"/><circle cx="64" cy="48" r="5" fill="#36e6ff"/></g><path fill="#0b1030" d="M50 58l6 10H44zM38 76h4v12h-4zM48 76h4v12h-4zM58 76h4v12h-4z"/></g><path class="pulse" fill="url(#b)" d="M88 8L72 34h10l-6 22 20-30H85l7-18zM14 4l-6 24h8l-4 18 16-26h-9l5-16z"/>`),
    "💠": make("#9fe8ff", "#2463e8", `<g class="float"><ellipse cx="50" cy="66" rx="30" ry="26" fill="none" stroke="url(#b)" stroke-width="12"/><g class="pulse"><path fill="url(#a)" stroke="#fff" stroke-width="2" d="M50 6l28 28-28 28-28-28z"/><path fill="#fff" opacity=".6" d="M50 16l18 18-18 6-18-6z"/></g></g>`),
    "🧞": make("#fff0a0", "#d98c0b", `<g class="float"><path fill="#7fd8ff" opacity=".85" d="M84 40q-20-4-12-16t-6-18q26 4 18 18-6 9 0 16z"/></g><g class="bounce"><path fill="url(#a)" d="M14 62q24-14 48-4 12-2 24-20 4 2 2 8-8 28-30 34H38q-18-4-24-18z"/><path fill="none" stroke="url(#a)" stroke-width="7" d="M20 66q-20-6-12-18t18 6"/><path fill="url(#a)" d="M30 76h38l8 14H22z"/><path fill="#c97a08" d="M32 56q6-18 16-6z"/><circle cx="42" cy="68" r="6" fill="#36c5ff"/></g>`),
    "⌚": make("#eef3ff", "#8b98bd", `<g class="float"><rect x="34" y="2" width="32" height="96" rx="8" fill="#22263a"/><circle cx="50" cy="50" r="32" fill="url(#b)"/><circle cx="50" cy="50" r="25" fill="url(#a)"/><path stroke="#1a2038" stroke-width="3" d="M50 28v6M50 66v6M28 50h6M66 50h6"/><g class="twist" style="animation-duration:3s"><path stroke="#e0243f" stroke-width="2.5" stroke-linecap="round" d="M50 50V30"/><circle cx="50" cy="50" r="21" fill="none"/></g><path stroke="#1a2038" stroke-width="4" stroke-linecap="round" d="M50 50l12 8"/><circle cx="50" cy="50" r="4" fill="#1a2038"/><rect x="81" y="45" width="7" height="10" rx="2" fill="url(#b)"/></g>`),
    "💋": make("#9bf06a", "#2a9d3f", `<g class="bounce"><ellipse cx="50" cy="66" rx="38" ry="27" fill="url(#a)"/><circle cx="30" cy="36" r="16" fill="url(#a)"/><circle cx="70" cy="36" r="16" fill="url(#a)"/><circle cx="30" cy="35" r="10" fill="#fff"/><circle cx="70" cy="35" r="10" fill="#fff"/>${eyes(30, 70, 36, 6)}<path fill="#e8325a" d="M28 66q12-10 22-2 10-8 22 2-10 18-22 18T28 66z"/><path stroke="#8c0d2c" stroke-width="2.5" fill="none" d="M28 66q22 8 44 0"/></g>`),
    "👜": make("#c98d52", "#6b3d18", `<g class="shake"><path fill="url(#a)" d="M38 32Q10 56 14 76q4 18 36 18t36-18q4-20-24-44z"/><path fill="url(#a)" d="M36 16q14 8 28 0l-4 18H40z"/><path stroke="url(#b)" stroke-width="6" stroke-linecap="round" d="M37 33h26"/><circle cx="50" cy="66" r="15" fill="url(#b)"/><path fill="#8a5a08" d="M50 55l3 8h8l-6 5 2 8-7-5-7 5 2-8-6-5h8z"/></g><circle class="float" cx="82" cy="84" r="8" fill="url(#b)"/>`),
    "🐈‍⬛": make("#4b4f68", "#12131d", `<g class="bounce"><g class="swing"><path fill="none" stroke="url(#a)" stroke-width="9" stroke-linecap="round" d="M70 82q26-4 16-34"/></g><ellipse cx="50" cy="74" rx="26" ry="20" fill="url(#a)"/><path fill="url(#a)" stroke="#7f87b0" stroke-width="1.5" d="M22 42L20 8l20 14h20L80 8l-2 34q0 24-28 24T22 42z"/><g class="blink"><ellipse cx="38" cy="40" rx="8" ry="9" fill="#7dffb0"/><ellipse cx="62" cy="40" rx="8" ry="9" fill="#7dffb0"/><path stroke="#08080c" stroke-width="4" d="M38 33v14M62 33v14"/></g><path fill="#ff7a9c" d="M45 50h10l-5 6z"/><path stroke="#cfd6f5" stroke-width="1.5" d="M30 52L10 48M30 56l-18 4M70 52l20-4M70 56l18 4"/></g>`),
    "🍑": make("#ffc08a", "#ff4f6d", `<g class="pulse"><path fill="url(#a)" d="M50 30q38-18 38 24 0 30-38 40-38-10-38-40 0-42 38-24z"/><path fill="none" stroke="#d92d52" stroke-width="3" d="M50 30q-14 30 0 62"/><ellipse cx="30" cy="46" rx="7" ry="12" transform="rotate(30 30 46)" fill="#fff" opacity=".4"/></g><g class="swing"><path stroke="#7a4a1e" stroke-width="5" d="M50 30V12"/><path fill="#35b866" d="M52 20q12-18 32-8-12 18-32 8z"/></g>`),
    "🧢": make("#5aa9ff", "#15307d", `<g class="bounce"><path fill="url(#a)" d="M16 64q0-44 36-44t34 44z"/><path fill="#0f2460" d="M12 62q40-10 78 2 10 14-4 18-34-14-70 0-14-4-4-20z"/><circle cx="52" cy="20" r="5" fill="url(#b)"/><path fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" d="M34 48q8-10 16 0t16 0"/></g>`),
    "🐕": make("#e9b06a", "#9b5f24", `<g class="bounce"><circle cx="50" cy="52" r="32" fill="url(#a)"/><g class="swing"><path fill="#7a4618" d="M24 28Q2 34 8 66q16 4 24-30zM76 28q22 6 16 38-16 4-24-30z"/></g><ellipse cx="50" cy="66" rx="20" ry="16" fill="#ffe6c4"/>${eyes(38, 62, 46)}<ellipse cx="50" cy="60" rx="8" ry="6" fill="#26150a"/><path fill="#ff6b7f" d="M43 72h14q0 16-7 16t-7-16z"/><path stroke="#e0243f" stroke-width="7" fill="none" d="M27 76q23 18 46 0"/><circle cx="50" cy="90" r="6" fill="url(#b)"/></g>`),
    "💖": make("#ff9ad1", "#e01a7c", `<g class="swing"><path fill="none" stroke="url(#b)" stroke-width="3.5" d="M16 4q6 30 34 34 28-4 34-34"/><circle cx="50" cy="38" r="6" fill="none" stroke="url(#b)" stroke-width="3.5"/><g class="pulse"><path fill="url(#a)" stroke="url(#b)" stroke-width="4" d="M50 94C28 80 18 68 18 57q0-15 16-15 12 0 16 10 4-10 16-10 16 0 16 15c0 11-10 23-32 37z"/><path fill="#fff" opacity=".55" d="M28 56q2-9 11-8-7 4-7 12z"/></g></g>`),
    "🐸": make("#7fe05a", "#1f7f34", `<g class="bounce"><path fill="#3f6fd8" d="M16 96q2-24 34-24t34 24z"/><ellipse cx="50" cy="54" rx="40" ry="30" fill="url(#a)"/><circle cx="32" cy="28" r="17" fill="url(#a)"/><circle cx="68" cy="28" r="17" fill="url(#a)"/><ellipse cx="32" cy="30" rx="11" ry="9" fill="#fff"/><ellipse cx="68" cy="30" rx="11" ry="9" fill="#fff"/>${eyes(34, 70, 31)}<path fill="none" stroke="#a5462f" stroke-width="6" stroke-linecap="round" d="M26 64q24 12 48 0"/></g>`),
  });

  Object.assign(art, window.OCEAN_ART({ grad, spark, make, eyes, petals }));

  // главный объект на обложке каждого кейса (ключ = data-art карточки)
  const hero = {
    pearl: make("#ffd9f0", "#a770ff", `<g class="float"><path fill="#ff6f91" d="M14 66q-12-20 0-34 2 12 8 14-2-16 8-20-4 18 2 40zM86 66q12-20 0-34-2 12-8 14 2-16-8-20 4 18-2 40z"/><path fill="url(#a)" d="M10 46q4-34 40-36 36 2 40 36-20 14-40 14T10 46z"/><path fill="none" stroke="#fff" stroke-width="2" opacity=".6" d="M50 12v46M30 16l12 42M70 16L58 58M16 32l22 24M84 32L62 56"/><path fill="url(#a)" d="M10 62q40 16 80 0-6 28-40 30-34-2-40-30z"/><circle class="pulse" cx="50" cy="62" r="15" fill="#fff"/><circle cx="45" cy="57" r="4" fill="#bfe8ff"/></g>`),
    gift: make("#4fd48a", "#0f6b45", `<g class="float"><rect x="43" y="80" width="14" height="14" fill="#7a4a1e"/><path fill="url(#a)" d="M50 14l24 28H62l22 24H68l20 20H12l20-20H16l22-24H26z"/><path fill="none" stroke="url(#b)" stroke-width="3" d="M36 36q14 10 28 2M28 58q24 14 46-2M22 78q30 14 56-2"/>${[[42, 46, "#ff5c6c"], [62, 52, "#5ad1ff"], [34, 68, "#ffd23f"], [56, 70, "#ff8ad8"], [70, 76, "#ff5c6c"], [44, 28, "#5ad1ff"]].map(([x, y, c], i) => `<circle class="pulse" style="animation-delay:-${i * .23}s" cx="${x}" cy="${y}" r="4.5" fill="${c}"/>`).join("")}<path class="pulse" fill="url(#b)" d="M50 2l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z"/></g>`),
    dolphin: make("#7fd0ff", "#1c4fc4", `<g class="float"><path fill="url(#a)" d="M8 66Q14 24 52 22q4-14 18-16-6 10-2 20 20 10 22 34l8 4-8 4q-2 10-10 18l-2-14q-10-2-16-12-12-18-34-4-6 8-20 10z"/><path fill="#d8f2ff" d="M14 64q14-22 36-20 12 2 22 18-14-10-30-6t-28 8z"/><path fill="#1c4fc4" d="M46 48q-2 18-18 24 4-14 4-24z"/><circle cx="34" cy="40" r="3.5" fill="#06102a"/></g><g class="bounce"><circle cx="24" cy="86" r="7" fill="#fff" opacity=".7"/><circle cx="72" cy="90" r="5" fill="#fff" opacity=".6"/></g>`),
    anchor: make("#e8f0ff", "#6f86c4", `<g class="swing"><g fill="none" stroke="url(#a)" stroke-width="9" stroke-linecap="round"><circle cx="50" cy="17" r="10"/><path d="M50 28v60M30 40h40M14 60q4 30 36 30t36-30"/></g><path fill="url(#a)" d="M4 66l12-18 10 18zM96 66L84 48 74 66z"/><path fill="none" stroke="url(#b)" stroke-width="5" d="M64 8Q30 34 62 50t-22 30"/></g>`),
    crown: make("#b9783a", "#5d3310", `<g class="float"><path fill="url(#b)" stroke="#a86a08" stroke-width="2" d="M26 46L20 12l18 16 12-24 12 24 18-16-6 34z"/><circle cx="50" cy="30" r="5" fill="#e0243f"/><circle cx="33" cy="36" r="3.5" fill="#36c5ff"/><circle cx="67" cy="36" r="3.5" fill="#36c5ff"/></g>${[[24, 52], [40, 46], [58, 48], [74, 53], [33, 55], [66, 56], [50, 54]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="url(#b)" stroke="#a86a08"/>`).join("")}<rect x="12" y="56" width="76" height="38" rx="7" fill="url(#a)"/><path stroke="url(#b)" stroke-width="6" fill="none" d="M12 60h76M26 56v38M74 56v38"/><rect x="41" y="62" width="18" height="18" rx="4" fill="url(#b)"/><circle cx="50" cy="71" r="3.5" fill="#5d3310"/>`),
  };

  const source = ([css, defs, body], moving) => "data:image/svg+xml," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><style>${moving ? BASE + css : ".spark,.bub{opacity:0}"}</style><defs>${defs}</defs>${body}</svg>`);
  const images = {};
  for (const [emoji, parts] of Object.entries(art)) images[emoji] = { live: source(parts, true), still: source(parts, false) };

  // картинки из img/gifts заменяют рисунки для этих подарков
  const PHOTOS = { "💝": "heart", "🎁": "present", "🌹": "rose", "🎂": "cake", "💐": "bouquet", "🚀": "rocket",
    "🍾": "champagne", "🏆": "cup", "💍": "ring", "💎": "diamond", "🍀": "clover", "🎀": "bowtie", "🕯": "candle",
    "🐈‍⬛": "cat", "🐸": "pepe", "💖": "locket", "🎅": "hat", "👜": "bag", "📅": "calendar", "📿": "nail", "🏅": "oscar", "🍡": "cane", "🏄": "surf", "🍦": "icecream", "🦩": "flamingo", "🧢": "cap", "⛑": "helmet", "🍑": "peach" };
  for (const [emoji, name] of Object.entries(PHOTOS)) {
    const path = `img/gifts/${name}.webp?v=2`;
    images[emoji] = { live: path, still: path };
  }

  // анимируем только то, что сейчас на экране: иначе телефон тормозит
  const watcher = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    const src = isIntersecting && !document.documentElement.classList.contains("no-anim") ? target.live : target.still;
    if (target.getAttribute("src") !== src) target.src = src;
  }), { rootMargin: "60px" });
  const picture = (set, className, still) => {
    const image = document.createElement("img");
    image.className = className;
    image.alt = "";
    image.live = set.live;
    image.still = set.still;
    image.src = set.still;
    if (!still) watcher.observe(image);
    return image;
  };
  const setOf = (parts) => ({ live: source(parts, true), still: source(parts, false) });

  // обложка кейса: лучи, главный объект и четыре приза из него
  function cover(card) {
    const main = images[card.dataset.main] || images[card.dataset.art];
    if (!main || card.querySelector(".cover")) return;
    const box = document.createElement("div");
    box.className = "cover";
    const around = (card.dataset.side || "").split(",").filter((emoji) => images[emoji]);
    box.append(...around.map((emoji, i) => picture(images[emoji], "c-side s" + i, true)), picture(main, "c-hero", true));
    const top = Number(card.dataset.top);
    if (top) {
      const badge = document.createElement("i");
      badge.textContent = "до ⭐ " + (top >= 10000 ? Math.round(top / 1000) + "K" : top);
      box.append(badge);
    }
    card.prepend(box);
  }

  const PLACES = ".strip > span, .drop > .icon, .slot > .icon, .winIcon, .lane-prize, .cell > .icon, .stat-gift";
  function dress(element) {
    // в длинной ленте картинки стоят на месте, чтобы телефон не тормозил
    // двигаются только выигрыш, центр ленты и слоты апгрейда: так не лагает
    const still = !element.matches(".winIcon, .strip > span.center, .slot > .icon");
    const emoji = element.textContent.trim();
    if (!images[emoji]) return;
    const image = picture(images[emoji], "gift-art", still);
    image.dataset.gift = emoji;
    element.replaceChildren(image);
  }
  const CARDS = "#chestList > .banner, .chestArt, .admin-preview, .banner.game[data-main]";
  const scan = (node) => {
    if (node.nodeType !== 1) return;
    if (node.matches(PLACES)) dress(node);
    if (node.matches(CARDS)) cover(node);
    node.querySelectorAll(PLACES).forEach(dress);
    node.querySelectorAll(CARDS).forEach(cover);
  };
  new MutationObserver((changes) => changes.forEach((change) => {
    if (change.type === "childList") return change.addedNodes.forEach(scan);
    // карточка встала по центру ленты: оживляем
    const item = change.target.matches(".strip > span.center") && change.target.firstElementChild;
    if (item?.live && !document.documentElement.classList.contains("no-anim")) item.src = item.live;
  })).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  scan(document.body);

  const style = document.createElement("style");
  style.textContent = `
.gift-art { width: 1.2em; height: 1.2em; vertical-align: middle; pointer-events: none; -webkit-user-drag: none; }

/* карточки кейсов с картинкой */
html body #chestList .banner { padding: 0 0 10px; gap: 0; }
html body #chestList .banner::before, html body .chestArt::before { display: none; }
html body #chestList .banner::after { z-index: 3; }
.cover { position: relative; isolation: isolate; width: 100%; aspect-ratio: 1; overflow: hidden; flex: none; pointer-events: none; }
html body .cover, html body #chestList .banner .cover { background: radial-gradient(circle at 50% 42%, #ffffff38, transparent 46%), linear-gradient(165deg, var(--tone, #3b3a44), color-mix(in srgb, var(--tone, #3b3a44) 30%, #050403)) !important; }
/* кольца позади главного подарка, как на подложке коллекционных подарков */
html body .cover::before { content: ""; display: block !important; position: absolute; inset: 0; z-index: -1;
  background: repeating-radial-gradient(circle at 50% 42%, transparent 0 17px, #ffffff14 17px 18px);
  -webkit-mask: radial-gradient(circle at 50% 42%, #000 20%, transparent 70%); mask: radial-gradient(circle at 50% 42%, #000 20%, transparent 70%); }
.cover img { position: absolute; }
.cover .c-hero { width: 68%; left: 16%; top: 14%; z-index: 2; }
.cover .c-side { width: 31%; z-index: 1; }
.cover .s0 { left: 1%; bottom: 9%; transform: rotate(-16deg); z-index: 3; }
.cover .s1 { right: 1%; bottom: 9%; transform: rotate(14deg); z-index: 3; }
.cover .s2 { right: 4%; top: 13%; transform: rotate(18deg); width: 24%; opacity: .85; }
.cover i { position: absolute; top: 7px; left: 7px; z-index: 4; padding: 3px 8px; border-radius: 99px; background: #000000a6; color: #fff; font: 800 11px system-ui, sans-serif; }
.cover::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 2px; z-index: 4; }
html:not(.no-anim) .cover .c-hero { animation: cover-float 3.6s ease-in-out infinite; }
@keyframes cover-float { 50% { transform: translateY(-5px) rotate(-3deg); } }
#chestList > .banner { content-visibility: auto; contain-intrinsic-size: auto 275px; }
html body #chestList .banner > span:last-child { align-items: stretch; padding: 8px 10px 0; gap: 2px; text-align: left; }
html body #chestList .banner small, html body #chestList .banner b { text-align: left; }
html body #chestList .banner b { font-size: 12px; min-height: 2.5em; }
html body #chestList .banner em { align-self: flex-end; margin-top: 6px; padding: 7px 16px; font-size: 14px; font-weight: 800; }

/* карточки игр */
html body .gameMenu .banner.game { padding: 0 0 12px; gap: 0; aspect-ratio: auto; }
html body .gameMenu .banner.game::before { display: none; }
html body .gameMenu .banner.game > span:last-child { padding: 8px 8px 0; }

/* последняя карточка на всю ширину: обложка пониже */
html body #chestList .banner:last-child:nth-child(odd) .cover { aspect-ratio: 2 / 1.15; }
html body #chestList .banner:last-child:nth-child(odd) .cover .c-hero { width: 36%; left: 32%; top: 10%; }
html body #chestList .banner:last-child:nth-child(odd) .c-hero { width: 40%; left: 30%; top: 14%; }
html body #chestList .banner:last-child:nth-child(odd) .c-side { width: 18%; }

/* шапка внутри кейса */
html body .chestArt { flex-direction: column; padding: 0 0 12px; gap: 6px; overflow: hidden; }
html body .chestArt .cover { aspect-ratio: 2 / 1.15; }
html body .chestArt .c-hero { width: 42%; left: 29%; top: 12%; }
html body .chestArt .c-side { width: 17%; }
html body .chestArt > span:last-child { align-items: center; text-align: center; }

/* коды и инструменты админа */
.redeem, .admin .tools { display: grid; gap: 8px; }
.redeem { margin-top: 12px; padding: 14px; border: 1px solid #ffffff1f; border-radius: 18px; }
.redeem input, .admin .tools input, .admin .tools textarea { width: 100%; min-width: 0; box-sizing: border-box; padding: 10px; border: 0; border-radius: 12px; background: #211c13; color: #ffffff; font: 16px system-ui; text-align: left; -webkit-user-select: text; user-select: text; }
.redeem p, .admin .tools p { margin: 0; font-size: 12px; }
.admin .tools label { display: flex; align-items: center; gap: 10px; }
.admin .tools label input { width: 60px; height: 34px; padding: 2px; }
.admin details { display: grid; gap: 8px; }
.admin details > * { margin-top: 8px; }
#promoList > div { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 6px 0; font-size: 13px; text-align: left; }
#promoList button { flex: none; padding: 6px 10px; border: 1px solid #ffffff33; border-radius: 10px; background: none; color: #fff; }`;
  document.head.append(style);
})();
