
# Skiftkompis – superenkel Telegram-bot (for ikke-tekniske)

Dette er en **starterpakke** for å få en Telegram-bot live uten koding.

## Hva du gjør (kort)
1. Lag en bot i Telegram (`@BotFather`) og kopier token.
2. Last opp dette prosjektet til GitHub (via nettleseren).
3. Deploy til Render (velg repo'et).
4. Trykk på `https://.../setwebhook` for å aktivere boten.
5. Skriv `/start` og `/whoami` til boten – kopier CHAT ID inn i Render.
6. Test `.../cron/morning?secret=<din-secret>` i nettleseren (sender melding).
7. Bruk `cron-job.org` for å kalle `.../cron/morning`, `.../cron/afterwork`, `.../cron/evening` på tider du vil.

## Detaljer (steg for steg)

### 1) Telegram-bot
- Åpne Telegram-appen og søk `@BotFather`.
- Skriv `/newbot` → velg navn og brukernavn.
- Kopier `HTTP API token` (ser slik ut: `123456:ABC-...`).

### 2) GitHub
- Lag en konto på GitHub.
- Opprett nytt repo: `skiftkompis-simple`.
- Klikk **Add file → Upload files** og last opp innholdet i denne mappen (ikke zip'en – filene inni).

### 3) Render (hosting)
- Lag konto på Render.
- **New + → Web Service** → velg GitHub-repoet.
- Environment: Node 18+. Build command: `npm install`. Start command: `node index.js`.
- Legg inn **Environment variables**:
  - `TELEGRAM_BOT_TOKEN` = token fra BotFather
  - `CRON_SECRET` = f.eks. `abc123` (kan være tom for første test)
  - `PORT` = `10000` (Render bruker denne)
  - `USER_CHAT_ID` = (legg inn senere)
- Når deploy er ferdig, noter app-URL'en, f.eks. `https://skiftkompis.onrender.com`.

### 4) Sett webhook
- Åpne i nettleseren: `https://din-app-url/setwebhook` (eks `https://skiftkompis.onrender.com/setwebhook`).
- Du skal få **✅ Webhook satt**.

### 5) Snakk med boten
- Finn din bot i Telegram (brukernavnet du valgte), trykk **Start**.
- Skriv `/whoami` → du får en **CHAT ID** (et tall).

### 6) Legg inn CHAT ID
- Gå tilbake til Render → Environment → legg til `USER_CHAT_ID` = tallet fra forrige steg.
- Save & redeploy.

### 7) Test check-in manuelt
- Åpne: `https://din-app-url/cron/morning?secret=abc123`
- Du skal nå få en morgen-melding i Telegram.

### 8) Automatisk utsending (cron)
- Gå til `cron-job.org` (gratis). Lag tre jobber som **GET**:
  - `https://din-app-url/cron/morning?secret=abc123` (06:30)
  - `https://din-app-url/cron/afterwork?secret=abc123` (15:30)
  - `https://din-app-url/cron/evening?secret=abc123` (20:30)

Ferdig! Du har en enkel bot som sender 3 daglige check-ins.
