# Pricing Prompt: BidRank India — Bid Tiers, Increments & Seed Pricing

> Paste this into Claude Code alongside the build/UI prompts. Defines the actual pricing logic and gives you a ready-to-use seeding price sheet for launch.

---

## 1. Pricing Logic (build this into the backend)

### Minimum entry bid (new listing, bottom of a category board)
- **₹30** minimum to appear at all in a category.

### Rank-based minimum thresholds (per category, computed dynamically — not hardcoded)
Rather than fixed price bands, compute thresholds live from the current board state:
- To claim any occupied rank: `current_bid_at_that_rank + increment`
- To claim an empty/new bottom rank: flat ₹30 minimum

### Increment rules (minimum amount you must beat the current bid by)
| Current bid range | Minimum increment to outbid |
|---|---|
| ₹30 – ₹99 | +₹5 |
| ₹100 – ₹499 | +₹10 |
| ₹500 – ₹1,999 | +₹25 |
| ₹2,000 – ₹9,999 | +₹100 |
| ₹10,000+ | +₹500 |

This keeps low ranks cheap to fight over (encourages activity/casual bidding) while making top-rank wars require real commitment (prevents someone endlessly nudging #1 by ₹1).

### Category-level pricing is NOT separately configured
Don't hardcode different minimums per category — let each category's pricing emerge naturally from actual demand (a competitive category will organically get expensive; a quiet one stays cheap). This is more honest and self-balancing than manually setting "Dev Tools costs more than Real Estate."

### Store and display
- Store all amounts in **paise** (integer) internally to avoid float rounding errors.
- Display in ₹ using `Intl.NumberFormat('en-IN')` (Indian digit grouping).
- Round all displayed/charged amounts to the nearest ₹1 (no paise-level bidding in the UI).

---

## 2. Launch Seed Pricing (for you to manually place, not code)

Use this to seed ~15–20 listings before public launch. Vary within *and* across categories — don't flatten everything to one number.

### Per category, aim for a ladder like this (adjust listing count per category based on how many real seed items you actually have):

| Position in category | Suggested seed bid |
|---|---|
| Top of category (1 listing) | ₹150 – 300 |
| Mid (2–3 listings) | ₹80 – 150 |
| Lower (rest) | ₹30 – 60 |

### Deliberate "snipeable" categories
Pick **2–3 categories** where you intentionally leave the top spot cheap (₹100–150) instead of following the ladder above — this is bait for the first real visitor to snipe #1 easily and post about it. Don't do this in every category, or the whole board looks underpriced and low-stakes.

### Total seed budget
For ~15–20 listings following the ladder above, expect to spend roughly **₹1,500 – ₹3,000 total**. Don't scale this up — it's seed capital to make the board look alive, not a marketing budget.

---

## 3. Guardrails

- Never let a bid succeed for less than `current_bid + minimum increment` — validate server-side, not just in the UI (client-side numbers are only a display aid).
- Lock the row (`SELECT ... FOR UPDATE`) during the bid transaction so two simultaneous bids on the same rank can't both succeed — the second one should get a fresh "someone just outbid you, new minimum is ₹X" response instead of a duplicate charge.
- No maximum bid cap — the whole point of #1 is that it's an open ceiling.
