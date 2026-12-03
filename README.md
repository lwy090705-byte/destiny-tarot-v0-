# v0-tarot-app-deployment

This is a [Next.js](https://nextjs.org) project bootstrapped with [v0](https://v0.app).

## Built with v0

This repository is linked to a [v0](https://v0.app) project. You can continue developing by visiting the link below -- start new chats to make changes, and v0 will push commits directly to this repo. Every merge to `main` will automatically deploy.

[Continue working on v0 →](https://v0.app/chat/projects/prj_0hbCs4HzVsUiVIpwnpwLR3FuOE5w)

## Pi Payments (Testnet / Sandbox)

Pi payments are wired for premium subscriptions, points packages, the
"not enough points" top-up and the support (donation) screen.

Flow: `Pi.createPayment` (client) → `POST /api/pi/approve` → user pays in the Pi
Wallet → `POST /api/pi/complete` → the server completes the payment with Pi and
delivers the product with the Supabase service role.

Server routes (`app/api/pi/`):

| Route | Purpose |
| --- | --- |
| `POST /api/pi/approve` | Verifies the payment from `GET /v2/payments/{id}` (owner, product, price, network) and calls `/approve` |
| `POST /api/pi/complete` | Re-verifies, checks the txid against Pi, calls `/complete`, then grants premium/points |
| `POST /api/pi/cancel` | Cancels an incomplete payment that was never submitted on-chain |

Product catalog: `lib/pi-products.ts` (premium plans, points packages,
donation / custom top-up rate). Prices are always resolved on the server.

Environment:

- `PI_API_KEY` — Server API Key of the app (required; payments fail closed with
  503 without it).
- `NEXT_PUBLIC_PI_SANDBOX=true` — for the Testnet app (also switch
  `PI_PAYMENT_NETWORK` if needed; it defaults to `Pi Testnet` when sandbox is on).
- `SUPABASE_SERVICE_ROLE_KEY` and `PI_SESSION_SECRET` — required in production.
- Run `supabase/pi_payments.sql` once for the payment receipt table (the routes
  work without it, but then rely on Pi's own completion flag for idempotency).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Learn More

To learn more, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
- [v0 Documentation](https://v0.app/docs) - learn about v0 and how to use it.

<a href="https://v0.app/chat/api/kiro/clone/lwy090705-byte/v0-tarot-app-deployment" alt="Open in Kiro"><img src="https://pdgvvgmkdvyeydso.public.blob.vercel-storage.com/open%20in%20kiro.svg?sanitize=true" /></a>
