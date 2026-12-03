<p align="center">
  <img src="assets/showcase/cover.png" alt="TradeVirtual: crypto paper trading with live prices, XP and a leaderboard" width="100%">
</p>

<h1 align="center">TradeVirtual</h1>

<p align="center">
  Practise crypto trading with simulated money: live prices for six markets, a real buy and sell flow, XP and levels, a global leaderboard, and Telegram sign-in.
</p>

<p align="center">
  <img alt="Next.js 14" src="https://img.shields.io/badge/Next.js_14-000000?logo=nextdotjs&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS_3-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="Prisma" src="https://img.shields.io/badge/Prisma_5-2D3748?logo=prisma&logoColor=white">
  <img alt="SQLite" src="https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white">
  <img alt="Binance API" src="https://img.shields.io/badge/Binance_API-F0B90B?logo=binance&logoColor=black">
  <img alt="Telegram Login" src="https://img.shields.io/badge/Telegram_Login-26A5E4?logo=telegram&logoColor=white">
</p>

---

## Overview

New traders want to know how crypto trading feels before they put real money in, and most paper-trading tools feel like spreadsheets. TradeVirtual is a trading simulator built like a product: every account starts with $10,000 of virtual money, prices come live from Binance every five seconds, and every trade earns XP towards levels and a place on the global leaderboard.

Sign-in uses Telegram's login widget, so there is no password to create. The server checks Telegram's signature, creates the account on first sign-in, and issues a JWT session cookie.

## Key features

- **Live markets**: BTC, ETH, BNB, SOL, ADA and DOGE against USDT, refreshed every 5 seconds from the Binance public API.
- **Trading**: pick a market, enter an amount, see the estimated total, buy or sell. Balance updates and the trade record are written in one database transaction.
- **Dashboard**: balance, XP, level, recent activity, and the XP exchange.
- **XP and levels**: XP for every trade (set by the admin), one level per 1,000 XP, with a progress bar in the header.
- **XP exchange**: convert XP into virtual balance at 10 XP = $1.
- **Leaderboard**: every trader ranked by XP, with level and balance, and your own row highlighted.
- **Profile**: total trades, buy and sell counts, trading volume, an activity timeline and level progress.
- **Admin settings**: XP per trade and initial balance.
- **Telegram authentication** with HMAC signature validation and a 7-day JWT cookie.

## Visual showcase

> The screens use mock data created through the app's own routes: 12 traders signed in through `/api/auth/telegram` (with payloads signed by a local test bot token) and placed 780 trades through `/api/trade/execute` at prices around the live Binance price, spread over the last 30 days. XP per trade was set to 25 through the admin settings. Market prices in the captures are live.

### Walkthrough videos

| Desktop (1280×800) | Mobile (390×844) |
| :---: | :---: |
| [▶ Desktop walkthrough (32s)](assets/showcase/demo-desktop.mp4) | [▶ Mobile walkthrough (28s)](assets/showcase/demo-mobile.mp4) |
| Dashboard → trading center → buy 0.75 ETH → leaderboard → profile → back to the dashboard with the new trade | Dashboard → trading center → buy ETH → leaderboard → profile |

### Screens

| Screen | Desktop (1440×900) | Mobile (390×844) |
| --- | :---: | :---: |
| **Sign in with Telegram** | <img src="assets/showcase/desktop-login.png" width="480"> | <img src="assets/showcase/mobile-login.png" width="180"> |
| **Dashboard** | <img src="assets/showcase/desktop-dashboard.png" width="480"> | <img src="assets/showcase/mobile-dashboard.png" width="180"> |
| **Trading center** | <img src="assets/showcase/desktop-trade.png" width="480"> | <img src="assets/showcase/mobile-trade.png" width="180"> |
| **Placing an order** | <img src="assets/showcase/desktop-trade-order.png" width="480"> | <img src="assets/showcase/mobile-trade-order.png" width="180"> |
| **Leaderboard** | <img src="assets/showcase/desktop-leaderboard.png" width="480"> | <img src="assets/showcase/mobile-leaderboard.png" width="180"> |
| **Profile** | <img src="assets/showcase/desktop-profile.png" width="480"> | <img src="assets/showcase/mobile-profile.png" width="180"> |
| **Admin settings** | <img src="assets/showcase/desktop-admin.png" width="480"> | <img src="assets/showcase/mobile-admin.png" width="180"> |

The Telegram button in the sign-in captures is empty because Telegram's widget only renders for a real bot on its registered domain.

<details>
<summary><b>Full-page captures (desktop)</b></summary>

[Dashboard](assets/showcase/desktop-dashboard-full.png) ·
[Trading center](assets/showcase/desktop-trade-full.png) ·
[Leaderboard](assets/showcase/desktop-leaderboard-full.png) ·
[Profile](assets/showcase/desktop-profile-full.png) ·
[Admin settings](assets/showcase/desktop-admin-full.png)

</details>

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 14 (App Router), React 18, TypeScript |
| Styling | Tailwind CSS 3, Lucide icons |
| Data | Prisma 5 on SQLite (`prisma/schema.prisma`) |
| Auth | Telegram Login Widget, HMAC-SHA256 check of the payload, JWT in an httpOnly cookie (`jsonwebtoken` on the server, `jose` in the Edge middleware) |
| Prices | Binance public REST API, polled from the browser every 5 seconds |

## Getting started

Requires **Node.js 18+** and a Telegram bot from [@BotFather](https://t.me/botfather).

```bash
git clone https://github.com/tellihatem/Kristel.git
cd Kristel
npm install
cp .env.example .env
```

Edit `.env`:

- `TELEGRAM_BOT_TOKEN`: your bot's token from BotFather
- `JWT_SECRET`: a long random string used to sign sessions

The database is the SQLite file `prisma/dev.db` (the URL in `schema.prisma`; `DATABASE_URL` in `.env.example` is not used). Create its tables:

```bash
npx prisma db push
```

Then connect the login widget to your bot:

1. In BotFather, run `/setdomain` for your bot and enter the domain you'll serve from (Telegram requires a public domain; for local testing, expose the dev server through a tunnel).
2. Replace `botName="TradeVirtualBot"` in [`src/app/login/page.tsx`](src/app/login/page.tsx) with your bot's username.

Run it:

```bash
npm run dev      # http://localhost:3000
```

Or a production build:

```bash
npm run build
npm run start
```

Without Node installed, the same steps run in a container:

```bash
docker run --rm -it -p 3000:3000 -v "$PWD":/app -w /app --env-file .env node:20 \
  bash -c "npm install && npx prisma db push && npm run build && npm run start"
```

## Project status

TradeVirtual is a working simulator, but it is not hardened, and these gaps should be closed before it has real users:

- **The server trusts the client's price.** `/api/trade/execute` takes `price` from the request body instead of fetching it, so a crafted request can buy at any price.
- **Selling doesn't check holdings.** Any amount of any coin can be sold, which adds balance from nothing.
- **Admin settings are open to every signed-in user.** `/api/admin/config` and `/admin` have no admin check.
- **Telegram sign-ins can be replayed.** `auth_date` isn't checked, so a captured login payload stays valid forever.
- **A fallback JWT secret** (`fallback_secret`) is used when `JWT_SECRET` is missing; the app should refuse to start instead.
- The **initial balance** admin setting isn't used: new accounts always start with $10,000.
- The dashboard's **Active Trades** count is a placeholder (always 0), the market chart and advanced charting panels are placeholders, and the **Settings** link has no page yet.

## Project structure

```text
src/
├── app/
│   ├── page.tsx              # Dashboard
│   ├── trade/                # Trading center
│   ├── leaderboard/          # Global ranking
│   ├── profile/              # Stats and activity timeline
│   ├── admin/                # XP per trade, initial balance
│   ├── login/                # Telegram sign-in
│   └── api/
│       ├── auth/telegram/    # Verify the Telegram payload, set the session cookie
│       ├── trade/execute/    # Buy or sell in one transaction, award XP and levels
│       ├── xp-exchange/      # XP → balance
│       ├── leaderboard/
│       └── admin/config/
├── components/               # Layout (navbar, sidebar, mobile tab bar), XP exchange, Telegram button
├── lib/                      # Prisma client, session, Telegram signature check, utils
└── middleware.ts             # Redirects to /login without a valid session
prisma/schema.prisma          # User, Trade, SystemConfig
assets/showcase/              # Screenshots, videos and cover for this README
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint (Next.js asks to set up a config on first run) |

## License

Licensed for non-commercial use only. Commercial use is prohibited.

---

<p align="center">Built by <a href="https://thodz.com">THODZ SOLUTIONS</a> · case study: <a href="https://thodz.com/en/work/tradevirtual">thodz.com/en/work/tradevirtual</a></p>
