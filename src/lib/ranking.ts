import type { Listing } from "./types";

/** Minimum bid to create a brand-new listing (₹150). */
export const MIN_FRESH_BID_PAISE = 15_000;

/** Minimum increment (paise) to outbid, by current rank tier. */
export function getMinIncrementPaise(rank: number): number {
  if (rank <= 3) return 5_000; // ₹50
  if (rank <= 10) return 2_500; // ₹25
  if (rank <= 50) return 1_000; // ₹10
  return 500; // ₹5
}

/** Price required to claim a given listing's current rank. */
export function claimPricePaise(currentBidPaise: number, rank: number): number {
  return currentBidPaise + getMinIncrementPaise(rank);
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
    top1: claimPricePaise(bidAt(1), 1),
    top10: claimPricePaise(bidAt(10) || bidAt(ranked.length) || 0, Math.min(10, ranked.length || 1)),
    top50: claimPricePaise(bidAt(50) || bidAt(ranked.length) || 0, Math.min(50, ranked.length || 1)),
  };
}

export function validateBidAmount(params: {
  amountPaise: number;
  existing?: Pick<Listing, "currentBidPaise"> | null;
  existingRank?: number;
  boardSize: number;
  fiftiethBidPaise?: number;
}): { ok: true } | { ok: false; error: string } {
  const { amountPaise, existing, existingRank, boardSize, fiftiethBidPaise = 0 } = params;

  if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
    return { ok: false, error: "Bid must be a whole-rupee amount." };
  }

  if (existing) {
    const min = claimPricePaise(existing.currentBidPaise, existingRank ?? 999);
    if (amountPaise < min) {
      return {
        ok: false,
        error: `Minimum to outbid is ₹${Math.floor(min / 100).toLocaleString("en-IN")}.`,
      };
    }
    return { ok: true };
  }

  if (amountPaise < MIN_FRESH_BID_PAISE) {
    return { ok: false, error: "Minimum bid for a new listing is ₹150." };
  }

  if (boardSize >= 50 && amountPaise <= fiftiethBidPaise) {
    return {
      ok: false,
      error: `Top 50 requires more than ₹${Math.floor(fiftiethBidPaise / 100).toLocaleString("en-IN")}.`,
    };
  }

  return { ok: true };
}
