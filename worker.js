// Сервер StarTON для Cloudflare Workers: проверка заданий и лента LIVE.
// В настройках воркера задай: BOT_TOKEN (тип Secret) и CHANNEL (юзернейм канала без @).
// Для ленты нужна база D1, подключённая под именем DB (таблица создастся сама).
// Необязательно: POST_FROM, с какой цены подарка постить в канал (по умолчанию 500).
// Токен в этот файл НЕ вписывай.
const SITE = "https://stroggoose.github.io";
// подарки и цены: чужой текст в ленту и канал попасть не может
const GIFTS = {"💝 Love Heart": 15, "🧸 Teddy Bear": 15, "🎁 Gift Box": 25, "🌹 Red Rose": 25, "🎂 Birthday Cake": 50, "💐 Bouquet of Flowers": 50, "🚀 Rocket": 50, "🍾 Champagne Bottle": 50, "🏆 Trophy": 100, "💍 Ring": 100, "💎 Gem": 100, "🍬 Lol Pop": 340, "🍀 Clover Pin": 340, "🏮 Lantern": 360, "🎒 Swag Bag": 380, "📅 Desk Calendar": 380, "🧙 Witch Hat": 420, "🎅 Santa Hat": 480, "🔔 Jingle Bells": 620, "🧿 Evil Eye": 650, "🎩 Top Hat": 720, "🌸 Sakura Flower": 730, "🔮 Crystal Ball": 860, "🧪 Love Potion": 1100, "💘 Cupid Charm": 1660, "🥀 Eternal Rose": 2130, "💀 Electric Skull": 2050, "💠 Signet Ring": 2500, "🧞 Genie Lamp": 2570, "⌚ Swiss Watch": 3790, "💋 Kissed Frog": 4010, "👜 Loot Bag": 8590, "🐈‍⬛ Scared Cat": 15460, "🍑 Precious Peach": 16600, "🧢 Durov's Cap": 24430, "🐕 Resistance Dog": 26440, "💖 Heart Locket": 78860, "🐸 Plush Pepe": 391630, "🧁 Whip Cupcake": 340, "🍭 Hypno Lollipop": 340, "🎃 Mad Pumpkin": 890, "🐻‍❄️ Toy Bear": 2210, "🎮 Tama Gadget": 340, "🗝 Input Key": 430, "🍓 Berry Box": 670, "🐰 Jelly Bunny": 600, "🕯 B-Day Candle": 340, "🧨 Big Year": 340, "💞 Bonded Ring": 2980, "🎀 Bow Tie": 360, "🍡 Candy Cane": 340, "🔥 Chill Flame": 290, "🍪 Cookie Heart": 340, "💒 Diamond Ring": 2400, "🥚 Easter Egg": 340, "🧹 Flying Broom": 890, "🧦 Fresh Socks": 340, "🍦 Ice Cream": 340, "🍜 Instant Ramen": 340, "🔷 Ion Gem": 4900, "🃏 Jester Hat": 340, "💗 Love Candle": 860, "🚗 Low Rider": 5040, "⚗ Magic Potion": 4000, "🏅 Mini Oscar": 4660, "🌙 Moon Pendant": 480, "📿 Nail Bracelet": 8330, "😺 Neko Helmet": 2540, "🧴 Perfume Bottle": 5040, "🦩 Pool Float": 340, "📻 Record Player": 960, "🐍 Snake Box": 340, "🔵 Snow Globe": 480, "🧤 Snow Mittens": 550, "🍷 Spiced Wine": 340, "📓 Star Notepad": 340, "🏄 Surge Board": 500, "🎄 Winter Wreath": 340, "🧱 Artisan Brick": 4650, "🌠 Astral Shard": 8030, "⛑ Heroic Helmet": 11020, "🕶 Durov's Glasses": 11400, "👠 Sky Stilettos": 1300, "🍄 Spy Agaric": 480, "🥇 Victory Medal": 340, "🫀 Trapped Heart": 1200, "🪆 Voodoo Doll": 3030, "🧺 Xmas Stocking": 340};

export default {
  async fetch(request, env, ctx) {
    const headers = { "Access-Control-Allow-Origin": SITE, "Content-Type": "application/json" };
    const reply = (data, status = 200) => new Response(JSON.stringify(data), { status, headers });
    const path = new URL(request.url).pathname.replace(/\/+$/, "");
    if (path === "/live") return env.DB ? reply(await latest(env)) : reply({ error: "no DB binding" }, 500);
    if (request.method !== "POST") return reply({ error: "only POST" }, 405);
    if (path === "/drop") return drop(request, env, ctx, reply);

    // кто спрашивает: проверяем подпись Telegram, чтобы нельзя было назваться чужим ID
    const user = await checkUser(await request.text(), env.BOT_TOKEN);
    if (!user) return reply({ error: "bad signature" }, 401);

    const chat = "@" + String(env.CHANNEL).replace("@", "");
    const ask = async (method) => {
      const url = `https://api.telegram.org/bot${env.BOT_TOKEN}/${method}?chat_id=${encodeURIComponent(chat)}&user_id=${user.id}`;
      return (await fetch(url)).json();
    };
    const [member, boosts] = await Promise.all([ask("getChatMember"), ask("getUserChatBoosts")]);
    if (!member.ok || !boosts.ok) return reply({ error: "bot is not channel admin" }, 502);

    const info = member.result;
    return reply({
      subscribed: ["creator", "administrator", "member"].includes(info.status) || (info.status === "restricted" && info.is_member),
      boosts: boosts.result.boosts.map((b) => b.boost_id),
    });
  },
};

let ready = false;
async function table(env) {
  if (ready) return;
  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS drops (id INTEGER PRIMARY KEY AUTOINCREMENT, uid INTEGER, name TEXT, gift TEXT, at INTEGER, posted INTEGER)"
  ).run();
  ready = true;
}

async function latest(env) {
  await table(env);
  const { results } = await env.DB.prepare("SELECT id, name AS n, gift AS g FROM drops ORDER BY id DESC LIMIT 20").all();
  return results;
}

async function drop(request, env, ctx, reply) {
  if (!env.DB) return reply({ error: "no DB binding" }, 500);
  let body;
  try { body = await request.json(); } catch { return reply({ error: "bad body" }, 400); }
  const user = await checkUser(String(body.init), env.BOT_TOKEN);
  if (!user) return reply({ error: "bad signature" }, 401);
  const gifts = (Array.isArray(body.gifts) ? body.gifts : []).filter((g) => Object.hasOwn(GIFTS, g)).slice(0, 10);
  if (!gifts.length) return reply({ ok: true });

  await table(env);
  const now = Math.floor(Date.now() / 1000);
  // не больше 30 выпадений в минуту от одного игрока
  const mine = await env.DB.prepare("SELECT COUNT(*) AS c FROM drops WHERE uid = ? AND at > ?").bind(user.id, now - 60).first();
  if (mine.c + gifts.length > 30) return reply({ error: "slow down" }, 429);

  // имя без ссылок и @, чтобы через него нельзя было рекламироваться в канале
  const name = String(user.first_name || "").replace(/(https?:\/\/|t\.me|@|\S+\.\S+)\S*/gi, "").trim().slice(0, 24) || "Игрок";

  // в канал идут только крупные, и не чаще 15 постов в минуту
  const big = gifts.filter((g) => GIFTS[g] >= Number(env.POST_FROM || 500));
  const sent = await env.DB.prepare("SELECT COUNT(DISTINCT uid || '-' || at) AS c FROM drops WHERE posted = 1 AND at > ?").bind(now - 60).first();
  const post = big.length > 0 && sent.c < 15;

  await env.DB.batch(gifts.map((g) => env.DB.prepare("INSERT INTO drops (uid, name, gift, at, posted) VALUES (?, ?, ?, ?, ?)")
    .bind(user.id, name, g, now, post && big.includes(g) ? 1 : 0)));
  await env.DB.prepare("DELETE FROM drops WHERE id <= (SELECT MAX(id) FROM drops) - 200").run();

  if (post) {
    const lines = big.map((g) => `${g} · ${GIFTS[g].toLocaleString("ru-RU")} ⭐`).join("\n");
    ctx.waitUntil(fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: "@" + String(env.CHANNEL).replace("@", ""),
        text: `🔥 ${name} выбил:\n${lines}\n\nИгровой приз в StarTON`,
        disable_notification: true,
      }),
    }));
  }
  return reply({ ok: true });
}

async function checkUser(initData, token) {
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  params.delete("hash");
  const text = [...params].map(([k, v]) => `${k}=${v}`).sort().join("\n");
  const sign = async (key, message) => {
    const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    return new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(message)));
  };
  const secret = await sign(new TextEncoder().encode("WebAppData"), token);
  const real = [...await sign(secret, text)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const fresh = Date.now() / 1000 - Number(params.get("auth_date")) < 86400;
  if (real !== hash || !fresh) return null;
  try { return JSON.parse(params.get("user")); } catch { return null; }
}