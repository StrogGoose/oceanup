const items = ["🐚 Ракушка", "🐠 Рыбка", "🐙 Осьминог", "🐬 Дельфин", "🦈 Акула"];
const button = document.getElementById("open");
const result = document.getElementById("result");
const collection = document.getElementById("collection");
const saved = JSON.parse(localStorage.getItem("oceanup") || "{}");

const random = () => items[Math.floor(Math.random() * items.length)];

function showCollection() {
  collection.innerHTML = Object.entries(saved)
    .map(([name, count]) => `${name} × ${count}`)
    .join("<br>") || "Пока пусто";
}

button.addEventListener("click", () => {
  button.disabled = true;
  let steps = 0;
  const spin = setInterval(() => {
    const item = random();
    result.textContent = item;
    if (++steps === 20) {
      clearInterval(spin);
      saved[item] = (saved[item] || 0) + 1;
      localStorage.setItem("oceanup", JSON.stringify(saved));
      showCollection();
      button.disabled = false;
    }
  }, 80);
});

showCollection();