# BidRank India

Public pay-to-rank leaderboard for Indian builders. Rank = money paid. Payments via Razorpay (UPI / cards / netbanking).

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Without Razorpay env vars the app runs in **demo mode** — bids complete instantly so you can ship UI today.

## Go live (Razorpay)

1. Create a Razorpay account and get Key ID + Key Secret.
2. Copy `.env.example` → `.env.local` and fill:

```
RAZORPAY_KEY_ID=rzp_live_...
RAZORPAY_KEY_SECRET=...
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_...
RAZORPAY_WEBHOOK_SECRET=...
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

3. Point Razorpay webhook to `https://your-domain.com/api/razorpay/webhook` for `payment.captured` and `payment.failed`.
4. Deploy to Vercel.

## Scripts

- `npm run dev` — local server
- `npm run build` — production build
- `npm run test` — ranking logic unit tests

## Stack

Next.js · TypeScript · Tailwind · Razorpay · in-memory store (seeded) for MVP launch
