import type { Listing } from "./types";

/** Minimum bid to create a brand-new listing (₹30). */
export const MIN_FRESH_BID_PAISE = 3_000; // ₹30 in paise

/**
 * Minimum increment (paise) to outbid, based on the *current bid amount*
 * at the listing being outbid — not the rank.
 *
 * | Current bid     | Min increment |
 * |-----------------|---------------|
 * | ₹30 – ₹99       | +₹5           |
 * | ₹100 – ₹499     | +₹10          |
 * | ₹500 – ₹1,999   | +₹25          |
 * | ₹2,000 – ₹9,999 | +₹100         |
 * | ₹10,000+        | +₹500         |
 */
export function getMinIncrementPaise(currentBidPaise: number): number {
  const rupees = Math.floor(currentBidPaise / 100);
  if (rupees < 100) return 500;      // +₹5
  if (rupees < 500) return 1_000;    // +₹10
  if (rupees < 2_000) return 2_500;  // +₹25
  if (rupees < 10_000) return 10_000; // +₹100
  return 50_000;                     // +₹500
}

/** Price required to claim a given listing's current bid. */
export function claimPricePaise(currentBidPaise: number): number {
  return currentBidPaise + getMinIncrementPaise(currentBidPaise);
}

/**
 * Sort: highest bid first; oldest entry wins ties.
 * Pure / testable — used by leaderboard reads and post-bid re-sort.
 */
export function sortByRank<T extends Pick<Listing, "currentBidPaise" | "createdAt">>(
  listings: T[],
): T[] {
  return [...listings].sort((a, b) => {
    if (b.currentBidPaise !== a.currentBidPaise) {
      return b.currentBidPaise - a.currentBidPaise;
    }
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });
}

export function withRanks<T extends Pick<Listing, "currentBidPaise" | "createdAt">>(
  listings: T[],
): Array<T & { rank: number }> {
  return sortByRank(listings).map((item, i) => ({ ...item, rank: i + 1 }));
}

export function rankForBid(
  listings: Pick<Listing, "id" | "currentBidPaise" | "createdAt">[],
  amountPaise: number,
  listingId?: string | null,
): number {
  const simulated = listings.map((l) =>
    l.id === listingId ? { ...l, currentBidPaise: amountPaise } : l,
  );
  if (!listingId) {
    simulated.push({
      id: "__new__",
      currentBidPaise: amountPaise,
      createdAt: new Date().toISOString(),
    });
  }
  const ranked = withRanks(simulated);
  const hit = ranked.find((l) => l.id === (listingId ?? "__new__"));
  return hit?.rank ?? ranked.length;
}

export function thresholds(
  listings: Pick<Listing, "currentBidPaise" | "createdAt">[],
): { top1: number; top10: number; top50: number } {
  const ranked = withRanks(listings);
  const bidAt = (n: number) => ranked[n - 1]?.currentBidPaise ?? 0;
  return {
    top1: claimPricePaise(bidAt(1)),
    top10: claimPricePaise(bidAt(10) || bidAt(ranked.length) || 0),
    top50: claimPricePaise(bidAt(50) || bidAt(ranked.length) || 0),
  };
}

export function validateBidAmount(params: {
  amountPaise: number;
  existing?: Pick<Listing, "currentBidPaise"> | null;
  existingRank?: number;
  boardSize: number;
  fiftiethBidPaise?: number;
}): { ok: true } | { ok: false; error: string } {
  const { amountPaise, existing, fiftiethBidPaise = 0 } = params;

  if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
    return { ok: false, error: "Bid must be a whole-rupee amount." };
  }

  if (existing) {
    const min = claimPricePaise(existing.currentBidPaise);
    if (amountPaise < min) {
      return {
        ok: false,
        error: `Minimum to outbid is ₹${Math.floor(min / 100).toLocaleString("en-IN")}.`,
      };
    }
    return { ok: true };
  }

  if (amountPaise < MIN_FRESH_BID_PAISE) {
    return { ok: false, error: "Minimum bid for a new listing is ₹30." };
  }

  if (params.boardSize >= 50 && amountPaise <= fiftiethBidPaise) {
    return {
      ok: false,
      error: `Top 50 requires more than ₹${Math.floor(fiftiethBidPaise / 100).toLocaleString("en-IN")}.`,
    };
  }

  return { ok: true };
}
