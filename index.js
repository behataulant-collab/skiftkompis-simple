
require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { Telegraf } = require('telegraf');

const app = express();
app.use(bodyParser.json());

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
if (!TOKEN) {
  console.error('Missing TELEGRAM_BOT_TOKEN in environment');
}
const bot = new Telegraf(TOKEN);

// --- Telegram commands ---
bot.start(async (ctx) => {
  await ctx.reply('Hei! Jeg er Skiftkompis 👋\nSkriv /whoami for å få din CHAT ID.\nKopiér tallet og legg det inn som USER_CHAT_ID i Render.');
});

bot.command('whoami', async (ctx) => {
  const id = ctx.chat?.id;
  await ctx.reply(`Din CHAT ID er: ${id}\n\nGjør dette:\n1) Gå til Render > Environment > legg til USER_CHAT_ID=${id}\n2) Trykk Save & redeploy\n3) Test: Åpne /cron/morning-url i nettleseren din.`);
});

bot.command('test', async (ctx) => {
  await ctx.reply('🛠 Testmelding: Dette er en eksempel check-in fra Skiftkompis.');
});

// --- Webhook endpoint (Telegram calls this) ---
app.post('/telegram/webhook', (req, res) => {
  bot.handleUpdate(req.body);
  res.sendStatus(200);
});

// --- Helper to set webhook from the browser ---
app.get('/setwebhook', async (req, res) => {
  try {
    const host = req.get('host');
    const schema = req.headers['x-forwarded-proto'] || req.protocol || 'https';
    const webhookUrl = `${schema}://${host}/telegram/webhook`;
    await bot.telegram.setWebhook(webhookUrl);
    res.send(`✅ Webhook satt til: ${webhookUrl}`);
  } catch (e) {
    console.error(e);
    res.status(500).send('Kunne ikke sette webhook. Sjekk TOKEN og forsøk igjen.');
  }
});

// --- Simple secret check ---
function checkSecret(req, res) {
  const s = process.env.CRON_SECRET || '';
  if (!s) return true; // allow if not set (for first run)
  if ((req.query.secret || '') !== s) {
    res.status(401).send('Ugyldig secret');
    return false;
  }
  return true;
}

// --- Cron endpoints ---
async function sendCheckin(kind) {
  const chatId = process.env.USER_CHAT_ID;
  if (!chatId) {
    throw new Error('USER_CHAT_ID mangler. Skriv /whoami i boten og legg det inn på Render.');
  }
  const texts = {
    morning: "☀️ God morgen! Hva er dagens viktigste fokus?",
    afterwork: "🔧 Hvordan gikk det i dag? Vil du sende en rask oppdatering til kunde?",
    evening: "🌙 Kveldssjekk: Hva fikk du gjort? Noe å huske til i morgen?"
  };
  const text = texts[kind] || "Check-in";
  await bot.telegram.sendMessage(chatId, text);
}

app.get('/cron/morning', async (req, res) => {
  if (!checkSecret(req, res)) return;
  try {
    await sendCheckin('morning');
    res.send('Sent morning check-in');
  } catch (e) {
    res.status(500).send(String(e));
  }
});

app.get('/cron/afterwork', async (req, res) => {
  if (!checkSecret(req, res)) return;
  try {
    await sendCheckin('afterwork');
    res.send('Sent after-work check-in');
  } catch (e) {
    res.status(500).send(String(e));
  }
});

app.get('/cron/evening', async (req, res) => {
  if (!checkSecret(req, res)) return;
  try {
    await sendCheckin('evening');
    res.send('Sent evening check-in');
  } catch (e) {
    res.status(500).send(String(e));
  }
});

app.get('/health', (req, res) => res.send('ok'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
