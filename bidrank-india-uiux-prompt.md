# UI/UX Prompt: "BidRank India" — Visual & Interaction Design Spec

> Paste this into Claude Code / Claude Design (or hand to a designer) alongside the build prompt. This covers layout, visual style, components, states, and interaction details — it does not repeat backend/payment logic.

---

## 1. Design Direction

**Vibe**: Minimal, fast, slightly cheeky/meme-y — this is a leaderboard people screenshot and brag about, not a polished SaaS dashboard. Think "internet-native side project," not "enterprise fintech."

- Clean single-column-feeling layout, generous whitespace, no clutter
- One accent color doing all the work (pick a bold color — saffron/orange works well for the India angle without being kitschy — e.g. `#FF6B35` or similar) against a neutral warm-white/off-white background
- Rounded corners (12–16px) on cards, soft shadows, no hard borders everywhere
- Typography: one strong sans-serif (e.g. Inter, Geist, or similar) — big confident numbers for bid amounts, smaller muted text for metadata
- Micro-animations on rank changes (a card sliding up/down when outbid happens) — this is the single most important delight moment in the product
- Dark mode optional but not required for MVP

---

## 2. Global Layout

### Header (sticky, minimal)
- Logo/wordmark (left)
- Nav: Leaderboard · Categories · About (center or left-aligned next to logo)
- Language toggle (EN/HI) — small, top-right
- "List your product" primary CTA button — top-right, accent color, always visible

### Footer
- Built-by credit, links (Rules · Terms · Privacy · Live stats)
- Small "Made with [your tool]" badge if applicable

---

## 3. Homepage (Leaderboard) — Primary Screen

### 3.1 Hero/stats bar (top, below header)
- One horizontal strip: "🟢 N online now · N visitors since launch · ₹N raised · see stats →"
- Small, muted, single line — not a big dashboard widget. Ambient credibility, not the focus.

### 3.2 Toggle row
- "All-time" / "Today" pill toggle (segmented control style)
- Category filter dropdown/chips row — horizontally scrollable chips on mobile, wraps on desktop

### 3.3 The Bid/Submit box
- A prominent, boxed input area near the top: URL/handle input + short helper text ("Already on the list? Enter the same URL to raise your bid.") + a bid amount field (₹) + submit CTA
- Second most important element on the page after rank #1 itself — visually distinct (bordered card, slightly elevated) without being a blocking modal

### 3.4 Rank #1–3 "podium" cards
- Visually distinct from the rest: larger, with a subtle gold/silver/bronze accent border or badge
- Larger logo/favicon, larger bid amount in ₹, prominent "Claim this rank for ₹Y" button
- #1 should feel like a billboard — the "hero ad slot"

### 3.5 Standard leaderboard rows (rank 4+)
Each row, left to right:
1. Rank number (monospace or bold numeral, muted)
2. Favicon/logo (small square, rounded)
3. Title + one-line description (title bold, description muted, single line, ellipsis truncation)
4. Category tag (small pill)
5. Metadata: "posted X ago" · click count
6. Current bid in ₹ (bold, right-aligned)
7. "Claim this rank for ₹Y" (button/link, right-most)

- Alternate very subtle row shading OR hairline dividers — not both
- Every 10/20 rows: a thin "Top 10" / "Top 20" section marker

### 3.6 Live activity feed
- Sidebar on desktop, collapsible section on mobile
- Ticker-style list: "[Name] claimed #N for ₹Y · N min ago"
- New items animate in at the top (fade + slide down); subtle pulse/glow on the newest entry for 2–3 seconds

### 3.7 Social proof section
- Card grid or horizontal scroll of testimonial/result cards
- Placed after the main leaderboard, before footer

### 3.8 Pagination
- Simple numbered pagination at the bottom (1 2 3 4 … N), plus a "Refresh" button to re-fetch current state without a full page reload

---

## 4. Submission / Bid Flow (Modal — favor speed over a dedicated page)

### Step 1 — Listing details
- URL or handle input (single field, auto-detect type)
- Title (auto-fetched from URL metadata if possible, editable)
- Description (character-limited, live counter)
- Category (searchable dropdown)
- Phone number (OTP verification — India-first identity)

### Step 2 — Bid amount
- Show current rank thresholds contextually: "₹X to enter Top 50 · ₹Y to enter Top 10 · ₹Z for #1"
- Let the user pick a target rank on a visual slider/list and auto-fill the required ₹ amount, OR let them type a custom amount and show which rank it would land at, live, as they type
- Big, clear total amount before payment

### Step 3 — Razorpay checkout
- Trigger native Razorpay Checkout modal (UPI/card/netbanking/wallet tabs — this is Razorpay's own UI, don't rebuild it)
- Lightweight branded loading state while it initializes

### Step 4 — Success state
- Confetti or a subtle celebratory animation (tasteful, not excessive)
- "You're now #N!" with a direct link to the live listing
- Shareable moment: "Share on X" button pre-filled with a bragging caption + listing URL — key viral loop, make it prominent
- GST invoice download link if applicable

### Failure/edge states
- Payment failed → clear retry CTA, form stays filled
- Someone else outbid the target rank while checkout was open → show updated pricing before charging, never silently charge the stale amount
- Below-minimum bid → inline validation before payment even initiates

---

## 5. Listing Detail Page (`/product/[slug]`)

- Large header: logo, title, description, category, current bid, "posted X ago"
- "Claim this rank" CTA repeated here
- Mini bid history for this listing (chronological, small table or timeline)
- Click count + "visit site" outbound link (via `/go/[slug]` tracker)
- Share buttons

---

## 6. Categories Page

- Grid of category cards (icon + name + live count of listings in that category)
- Click through to filtered leaderboard

---

## 7. Static Pages (About / Rules / Terms / Privacy)

- Simple centered single-column article layout, generous line-height, same typography system
- About page includes "crazy stats" callouts (visitors, revenue, highest bid) as large numeral highlights

---

## 8. Component States to Design Explicitly

- **Loading skeletons** for leaderboard rows (not spinners) — this page gets hit hardest, so skeleton loading matters for perceived performance
- **Empty state** for a brand-new category with no listings yet
- **Rank-change animation**: when a bid updates the board (via polling/websocket), affected rows visibly slide/reflow rather than jump-cut
- **Error/toast states**: payment failed, network error, rate-limited ("Too many attempts, try again in a minute")
- **Mobile bottom sheet** version of the submission flow instead of a centered modal, for small screens

---

## 9. Indian-Market UI Details

- ₹ symbol, Indian digit grouping (e.g. ₹1,00,000 not ₹100,000) — use `Intl.NumberFormat('en-IN')` for all currency formatting
- Language toggle EN/HI in header (Hindi strings can be a stub for MVP, but wire the toggle UI now)
- Razorpay checkout natively shows UPI as the top payment tab for Indian users — no extra UI work needed beyond triggering it correctly
- Optional small "🇮🇳 Built for Indian builders" tagline near the hero if you want the India positioning explicit

---

## 10. Responsive Behavior

- **Desktop**: leaderboard + sidebar activity feed side-by-side (roughly 70/30 split)
- **Tablet**: activity feed collapses below leaderboard or into a toggleable drawer
- **Mobile**: single column, submission flow becomes a bottom sheet, category chips scroll horizontally, podium cards (#1–3) stack full-width and stay visually prominent

---

## 11. Accessibility

- All CTAs keyboard-navigable, visible focus states in the accent color
- Sufficient contrast on accent-on-white and white-on-accent text pairs (check WCAG AA)
- Screen-reader labels on icon-only buttons (share, refresh, category filter)
- Reduced-motion variant: if `prefers-reduced-motion` is set, disable rank-slide animations and confetti, use simple fades instead

---

## 12. Deliverable Format for the Build Agent

- Build with the existing supastarter UI kit/design tokens where possible — don't introduce a second design system
- Componentize: `LeaderboardRow`, `PodiumCard`, `ActivityFeedItem`, `BidModal`, `CategoryChip`, `StatsBar`, `SubmitForm` — each as an isolated, reusable component
- Provide a Storybook-style state showcase (or a `/dev/components` debug route) for key components in their loading/empty/error/success states, so states can be visually QA'd before wiring to real data
