# Hyperliquid Airdrop Tracker

Dashboard to estimate the value of a Hyperliquid points airdrop across several wallets.

Paste one or more wallet addresses and the app pulls, for each one, straight from the public Hyperliquid API:

- all-time trading volume and PnL
- account balance and open positions (size, margin, leverage, entry and liquidation price, unrealized PnL)
- an **airdrop estimate**, either from volume (`price × points per $1M of volume`) or from the points you enter by hand
- the **net value** of the farm: estimated airdrop + PnL
- global protocol stats (total users, total deposits) and weekly volume

Addresses are stored only in the browser (`localStorage`); there is no backend database.

## Stack

- Next.js 14 (App Router, route handlers as a thin proxy to the Hyperliquid API)
- TypeScript, Tailwind CSS, shadcn/ui
- SWR, React Hook Form + Zod

## Structure

```
src/
  app/
    api/
      balance/[address]/  # per-wallet summary, addresses concatenated in the path
      stats/              # total users / deposits (stats-api.hyperliquid.xyz)
      volume/             # protocol volume grouped by week
    page.tsx              # dashboard
  lib/hyperliquid.ts      # Hyperliquid info API client (clearinghouseState, portfolio)
  components/             # address form, volume table, shadcn/ui primitives
```

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 and add a wallet address.
