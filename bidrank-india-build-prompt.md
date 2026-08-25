# Build Prompt: "BidRank India" — Pay-to-Rank Leaderboard (outbid.lol clone, India edition)

> Paste this entire prompt into Claude Code (or any AI coding agent) inside your supastarter ("beontop") project to scaffold the full application.

---

## 1. Product Summary

Build a **public pay-to-rank leaderboard** where anyone can list a product/URL/social profile and pay money to hold a rank. Higher payment = higher position. Anyone can "outbid" an existing rank by paying more than the current holder. No subscriptions, no ads, no algorithmic feed — rank is purely a function of total money paid.

This is an India-first version of outbid.lol, using **INR** as the base currency and **Razorpay** as the payment processor (Stripe/Polar are not used).

---

## 2. Core Features (must match original exactly)

### 2.1 Leaderboard (Home page)
- Paginated list, 50 listings per page, ordered strictly by `current_bid DESC`, then oldest entry wins ties.
- Toggle between **All-time** and **Today** views.
- Each listing card shows: rank number, favicon/logo, title, one-line description, current bid (₹), category tag, "posted X hours/days ago", click count, and a **"Claim this rank for ₹Y"** CTA (Y = current bid + minimum increment).
- Top 1–3 ranks get a visually distinct "hero" styling (bigger card, gold/silver/bronze accent).
- "Top 10" / "Top 20" divider markers as you scroll down the list.

### 2.2 Categories
- Fixed category taxonomy (translate/adapt to Indian market context), e.g.:
  SEO & AI Visibility, AI Agents & Infra, Marketing & Advertising, Developer Tools, Productivity, D2C & Ecommerce, Fintech & UPI Tools, EdTech, Health & Wellness, Real Estate, Hiring & Jobs, Regional Language Tools, Crypto & Web3, Directories, Agencies, Security & Compliance, News & Media, Other.
- `/categories` index page + `/category/[slug]` filtered leaderboard.

### 2.3 Bidding flow
- Anyone can submit: URL **or** X/Instagram/LinkedIn handle, a title, a one-line description, a category, and a bid amount in ₹.
- Minimum bid: configurable (e.g. ₹150 minimum for a fresh listing at the bottom of the board; top-50 entry requires beating the current #50 bid).
- Minimum increment to outbid an existing rank: current bid + a small fixed amount (e.g. +₹5 to +₹50 depending on rank tier).
- "Already listed? Enter the same URL/handle to raise your own bid" — re-submitting the same URL increases that listing's bid rather than creating a duplicate.
- On successful payment, the listing is instantly re-sorted into its new position.

### 2.4 Listing detail page
- `/product/[slug]` — shows full listing info, bid history (mini version of activity feed for that listing), and its own "outbid me" CTA.

### 2.5 Live activity feed
- Real-time (or near-real-time, 5–10s poll) ticker on the homepage: "X just claimed rank #N for ₹Y — N minutes ago."
- Pulls from an append-only `bids` table.

### 2.6 Live stats widget
- "N online now · N total visitors since launch · ₹N total raised" — update this in near-real-time.
- Build this yourself (don't depend on a third-party embed) using a lightweight pageview/session counter table + Redis for the "online now" count (see Section 6).

### 2.7 Social proof section
- Manually curatable list of embedded X/social posts or written testimonials from people who've held a top rank and shared results. Make this an admin-editable content block, not hardcoded.

### 2.8 Static pages
`/about`, `/rules`, `/terms`, `/privacy` — simple content pages, editable via CMS/markdown, not hardcoded JSX.

---

## 3. India-Specific Adaptations

1. **Currency**: All amounts in ₹ (INR), whole rupees only (no paise displayed in UI, but store as integer paise internally to avoid float rounding bugs).
2. **Payments**: Razorpay only (see Section 4) — supports UPI, cards, netbanking, wallets — which covers Indian buyer preferences far better than Stripe/Polar.
3. **GST**: Generate a GST-compliant invoice/receipt per successful bid if the platform is GST-registered. Capture optional GSTIN field at checkout for business buyers who need it on their invoice.
4. **KYC / Razorpay Route** (optional, if you ever split payouts to multiple parties): plan for Razorpay Route + linked account KYC later — not needed for MVP since you're the sole recipient.
5. **Localization**: Add an English/Hindi toggle for UI strings (use `next-intl` or supastarter's existing i18n setup) — even if only English ships at MVP, wire the i18n keys now.
6. **Phone-first identity**: Since you'll add a scanner/verification later, use **phone number (OTP)** as the primary identity field for listing owners instead of email-first, since that's the norm for Indian users. Keep email as a secondary optional field for invoices.
7. **Category set**: Include categories relevant to the Indian startup ecosystem (Fintech/UPI tools, EdTech, D2C, Regional Language AI tools) as shown above.
8. **Legal pages**: Terms/Privacy should reference Indian consumer protection and IT Act compliance (data stored in India-region DB if possible — e.g. Supabase Mumbai region / AWS ap-south-1).

---

## 4. Razorpay Integration (replaces Stripe/Polar entirely)

### Flow
1. User fills out the bid form → frontend calls `POST /api/bids/create-order`.
2. Backend validates the bid amount against current rank rules, then creates a Razorpay Order via `razorpay.orders.create({ amount, currency: 'INR', receipt, notes })`.
3. Frontend opens **Razorpay Checkout** (`razorpay-checkout` JS SDK) with the order ID.
4. On success, Razorpay returns `razorpay_payment_id`, `razorpay_order_id`, `razorpay_signature` to the frontend.
5. Frontend sends these to `POST /api/bids/verify` — backend **must** re-verify the HMAC signature server-side using your Razorpay key secret before trusting the payment.
6. Only after signature verification succeeds: insert into `bids` table, update `listings.current_bid`, re-sort leaderboard, push an activity feed event.
7. **Also** set up a Razorpay **webhook** (`payment.captured`, `payment.failed`) as the source of truth in case the client-side callback never fires (browser closed, network drop). Webhook handler must verify the `x-razorpay-signature` header against the raw request body.
8. Idempotency: use the Razorpay `order_id` as a unique constraint so a webhook + client callback for the same payment never double-counts the bid.

### Required env vars
```
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
```

### Never do
- Never trust the amount/rank from client input alone at final commit time — recompute and re-validate server-side against the live DB state right before writing the bid, inside a DB transaction with a row lock on the listing to prevent race conditions when two people bid on the same rank simultaneously.

---

## 5. Data Model

```
listings
  id (uuid, pk)
  slug (unique)
  url
  handle (nullable — for X/IG/LinkedIn-only listings)
  title
  description
  category_id (fk)
  current_bid_paise (bigint)
  click_count (int, default 0)
  owner_phone (string, indexed)
  owner_email (nullable)
  gstin (nullable)
  created_at
  last_bid_at

bids
  id (uuid, pk)
  listing_id (fk)
  amount_paise (bigint)
  razorpay_order_id (unique)
  razorpay_payment_id (unique, nullable until captured)
  status (enum: created, captured, failed)
  created_at

categories
  id (uuid, pk)
  slug (unique)
  name

page_views (for stats widget)
  id
  session_id
  created_at

testimonials (admin-editable social proof)
  id
  author_name
  author_handle
  content
  source_url
  is_published (bool)
  sort_order
```

---

## 6. Security Requirements (non-negotiable)

1. **Payment integrity**: Always verify Razorpay signatures server-side (checkout callback AND webhook). Never update a bid/rank from unverified client data.
2. **Row-level locking**: Wrap rank updates in a DB transaction with `SELECT ... FOR UPDATE` on the target listing to prevent race conditions from concurrent bids.
3. **Input validation**: Strict server-side validation (zod/yup) on all form inputs — URL format, handle format, description length caps, category enum, bid amount bounds. Sanitize/escape all user-submitted text before rendering (prevent XSS).
4. **Rate limiting**: Per-IP and per-phone rate limits on `create-order` and `verify` endpoints (e.g. via Upstash Redis + `@upstash/ratelimit`) to prevent bid-spam and checkout abuse.
5. **CSRF protection**: Use framework-native CSRF tokens or same-site cookies for all state-changing requests.
6. **Webhook hardening**: Verify Razorpay webhook signature against the raw body (not parsed JSON) using `crypto.createHmac`. Reject anything that fails.
7. **Secrets management**: All Razorpay keys, DB creds, and session secrets in environment variables / a secrets manager — never in client bundles. Confirm no `NEXT_PUBLIC_` prefix is ever used for secret keys.
8. **HTTPS-only**: Enforce HSTS, redirect all HTTP → HTTPS.
9. **Security headers**: CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy — set via `next.config.js` headers or middleware.
10. **SQL injection**: Use parameterized queries / ORM (Drizzle/Prisma, whichever supastarter uses) exclusively — no raw string-interpolated SQL.
11. **Auth for admin actions** (editing testimonials, static pages, moderating listings): protect behind supastarter's existing auth + an explicit admin role check, not just "logged in."
12. **Abuse/moderation**: Basic profanity/spam filter on title & description at submission time, plus an admin "hide listing" action for flagged content.
13. **Audit logging**: Log every bid attempt (success/fail) with IP, timestamp, and outcome for fraud review.

---

## 7. Traffic Management / Load Balancing / Scaling

Given this product's core risk profile (viral spike scenarios, like the original outbid.lol hitting 1M+ visitors in days and crashing its analytics provider), plan explicitly for burst traffic:

1. **CDN + edge layer**: Put **Cloudflare** in front of the domain (even on top of Vercel) for:
   - DDoS protection
   - Edge caching of the leaderboard HTML/JSON for anonymous GET requests (short TTL, e.g. 5–10s, since ranks change frequently)
   - Bot/challenge protection on the bid-submission endpoints
2. **App hosting**: Deploy on **Vercel** (matches original stack, matches supastarter's Next.js base) — Vercel's serverless functions auto-scale horizontally per-request, which acts as your primary "load balancer" for compute. No manual server pool to manage.
3. **Database**: Use a managed Postgres (Supabase, in `ap-south-1`/Mumbai region for latency + data residency) with:
   - Connection pooling via **PgBouncer** or Supabase's built-in pooler (serverless functions open/close connections rapidly — pooling is mandatory, not optional, to avoid exhausting DB connections under load).
   - Read replicas for the public leaderboard GET traffic if/when you outgrow a single primary.
4. **Caching layer**: **Redis (Upstash)** for:
   - Rate limiting counters
   - "Online now" visitor count
   - Cached leaderboard page 1 (highest-traffic page) with a short TTL, invalidated on every successful bid write
5. **Static asset offload**: Serve favicons/logos/OG images via Vercel's image optimization + Cloudflare CDN caching.
6. **Queue for non-critical writes**: Push click-tracking and activity-feed writes through a lightweight queue (e.g. Upstash QStash or a simple buffered batch insert) so a traffic spike on `/go/[slug]` redirects doesn't hammer the DB with synchronous writes on the hot path.
7. **Graceful degradation**: If Redis/queue is briefly unavailable, click tracking should fail silently (log and continue) rather than blocking the redirect — never let a non-critical subsystem break the core user-facing redirect or leaderboard read.
8. **Monitoring**: Set up uptime + error-rate alerting (e.g. Better Uptime, or Vercel's built-in observability) and a status page, since a payment-integrated product going down mid-bid is a trust/financial issue, not just a UX issue.

---

## 8. Pages & Routes

```
/                          leaderboard (all-time)
/today                     leaderboard (today)
/categories                category index
/category/[slug]           filtered leaderboard
/product/[slug]             listing detail + bid history
/about, /rules, /terms, /privacy   static content pages
/go/[slug]                  click-tracked redirect → target URL

API:
POST /api/bids/create-order    → creates Razorpay order, returns order_id
POST /api/bids/verify          → verifies signature, commits bid + rank update
POST /api/razorpay/webhook     → webhook handler (payment.captured/failed)
GET  /api/leaderboard          → paginated leaderboard JSON (cached)
GET  /api/activity             → recent activity feed JSON
GET  /api/stats                → live visitor/revenue stats JSON
```

---

## 9. Tech Stack (final)

- **Framework**: Next.js (supastarter base — reuse existing auth, DB client, UI components)
- **DB**: Postgres via Supabase (Mumbai region), Drizzle/Prisma ORM (whichever supastarter already uses)
- **Payments**: Razorpay (Orders API + Checkout + Webhooks)
- **Cache/rate-limit**: Upstash Redis
- **CDN/DDoS**: Cloudflare in front of Vercel
- **Hosting**: Vercel
- **i18n**: English + Hindi toggle wired via existing supastarter i18n
- **Auth**: Phone/OTP as primary identity for listing owners (extend supastarter's auth provider config); existing email/social auth retained for admin users

---

## 10. Explicit Notes for the Build Agent

- Reuse supastarter's existing project structure, auth, and UI kit ("beontop" account) — do not scaffold a fresh app from zero.
- Leave a clearly marked integration point/component stub for the **scanner feature to be added later** (e.g. a `<ScannerSlot />` placeholder near the listing submission form) — don't build it now, just don't architect anything that would block adding it later.
- Build the leaderboard sort/rank logic as a pure, testable function separate from the API route, since correctness here (money-based ranking with race conditions) is the single most important piece of business logic in the app.
- Write integration tests for: concurrent-bid race condition, webhook idempotency, signature verification failure paths.
