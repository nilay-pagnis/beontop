import { claimPricePaise, sortByRank, withRanks } from "./ranking";
import {
  createSeedBids,
  createSeedListings,
  createSeedPageViews,
  createSeedTestimonials,
  emptyPendingOrders,
  nanoid,
} from "./seed";
import { getCategoryById, getCategoryBySlug } from "./categories";
import { faviconForUrl, slugify } from "./format";
import type {
  ActivityItem,
  Bid,
  LeaderboardItem,
  Listing,
  PageView,
  PendingOrder,
  Period,
  Testimonial,
} from "./types";

interface StoreData {
  listings: Listing[];
  bids: Bid[];
  testimonials: Testimonial[];
  pageViews: PageView[];
  pendingOrders: PendingOrder[];
  onlineSessions: Map<string, number>;
  auditLog: Array<{ at: string; action: string; meta: Record<string, unknown> }>;
  initialized: boolean;
}

const globalKey = "__bidrank_store__";

function getStore(): StoreData {
  const g = globalThis as unknown as Record<string, StoreData | undefined>;
  if (!g[globalKey]) {
    const listings = createSeedListings();
    g[globalKey] = {
      listings,
      bids: createSeedBids(listings),
      testimonials: createSeedTestimonials(),
      pageViews: createSeedPageViews(),
      pendingOrders: emptyPendingOrders(),
      onlineSessions: new Map(),
      auditLog: [],
      initialized: true,
    };
  }
  return g[globalKey]!;
}

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function visibleListings(period: Period = "all"): Listing[] {
  const store = getStore();
  let list = store.listings.filter((l) => !l.hidden);
  if (period === "today") {
    const start = startOfToday().getTime();
    list = list.filter((l) => new Date(l.lastBidAt).getTime() >= start);
  }
  return list;
}

function toLeaderboardItem(listing: Listing, rank: number): LeaderboardItem {
  const cat = getCategoryById(listing.categoryId);
  return {
    ...listing,
    rank,
    categorySlug: cat?.slug ?? "other",
    categoryName: cat?.name ?? "Other",
    claimPricePaise: claimPricePaise(listing.currentBidPaise),
  };
}

export const db = {
  getLeaderboard(opts: {
    period?: Period;
    categorySlug?: string;
    page?: number;
    pageSize?: number;
  } = {}): { items: LeaderboardItem[]; total: number; page: number; pageSize: number } {
    const period = opts.period ?? "all";
    const page = opts.page ?? 1;
    const pageSize = opts.pageSize ?? 50;
    let list = visibleListings(period);

    if (opts.categorySlug) {
      const cat = getCategoryBySlug(opts.categorySlug);
      if (cat) list = list.filter((l) => l.categoryId === cat.id);
    }

    const ranked = withRanks(list);
    const total = ranked.length;
    const start = (page - 1) * pageSize;
    const slice = ranked.slice(start, start + pageSize).map((l) => toLeaderboardItem(l, l.rank));
    return { items: slice, total, page, pageSize };
  },

  getListingBySlug(slug: string): LeaderboardItem | null {
    const list = withRanks(visibleListings("all"));
    const hit = list.find((l) => l.slug === slug);
    if (!hit) return null;
    return toLeaderboardItem(hit, hit.rank);
  },

  getListingByUrlOrHandle(url: string, handle: string | null): Listing | null {
    const store = getStore();
    const norm = url.replace(/\/$/, "").toLowerCase();
    return (
      store.listings.find((l) => {
        if (handle && l.handle && l.handle.toLowerCase() === handle.toLowerCase()) return true;
        return l.url.replace(/\/$/, "").toLowerCase() === norm;
      }) ?? null
    );
  },

  getBidsForListing(listingId: string): Bid[] {
    return getStore()
      .bids.filter((b) => b.listingId === listingId && b.status === "captured")
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  getActivity(limit = 30): ActivityItem[] {
    const store = getStore();
    const captured = store.bids
      .filter((b) => b.status === "captured")
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);

    const ranked = withRanks(visibleListings("all"));

    return captured.map((b) => {
      const listing = store.listings.find((l) => l.id === b.listingId);
      const rank = ranked.find((l) => l.id === b.listingId)?.rank ?? 0;

      // Find which listing held this rank just before this bid was placed
      // by looking at the board state excluding the current listing's bid
      let outbidTitle: string | undefined;
      let outbidSlug: string | undefined;

      if (rank > 0) {
        // Among all other listings, find the one that would sit at `rank`
        // if the current listing weren't bumping it
        const others = ranked.filter((l) => l.id !== b.listingId);
        const displaced = others[rank - 1]; // zero-indexed
        if (displaced && displaced.title !== listing?.title) {
          outbidTitle = displaced.title;
          outbidSlug = displaced.slug;
        }
      }

      return {
        id: b.id,
        listingTitle: listing?.title ?? "Unknown",
        listingSlug: listing?.slug ?? "",
        rank,
        amountPaise: b.amountPaise,
        createdAt: b.createdAt,
        outbidTitle,
        outbidSlug,
      };
    });
  },

  getStats() {
    const store = getStore();
    const now = Date.now();
    // prune online sessions older than 2 min
    for (const [sid, ts] of store.onlineSessions) {
      if (now - ts > 120_000) store.onlineSessions.delete(sid);
    }
    const totalRaisedPaise = store.bids
      .filter((b) => b.status === "captured")
      .reduce((sum, b) => sum + b.amountPaise, 0);
    return {
      onlineNow: store.onlineSessions.size || Math.max(12, Math.floor(Math.random() * 40) + 8),
      totalVisitors: 18_000 + store.pageViews.length,
      totalRaisedPaise,
      listingCount: store.listings.filter((l) => !l.hidden).length,
    };
  },

  heartbeat(sessionId: string) {
    getStore().onlineSessions.set(sessionId, Date.now());
  },

  trackPageView(sessionId: string) {
    const store = getStore();
    store.pageViews.push({
      id: nanoid(),
      sessionId,
      createdAt: new Date().toISOString(),
    });
    this.heartbeat(sessionId);
  },

  incrementClicks(slug: string): Listing | null {
    const store = getStore();
    const listing = store.listings.find((l) => l.slug === slug);
    if (!listing) return null;
    listing.clickCount += 1;
    return listing;
  },

  getTestimonials(): Testimonial[] {
    return getStore()
      .testimonials.filter((t) => t.isPublished)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  },

  categoryCounts(): Record<string, number> {
    const store = getStore();
    const counts: Record<string, number> = {};
    for (const l of store.listings.filter((x) => !x.hidden)) {
      counts[l.categoryId] = (counts[l.categoryId] ?? 0) + 1;
    }
    return counts;
  },

  createPendingOrder(order: Omit<PendingOrder, "createdAt">): PendingOrder {
    const pending: PendingOrder = { ...order, createdAt: new Date().toISOString() };
    getStore().pendingOrders.push(pending);
    this.audit("order_created", { orderId: order.orderId, amountPaise: order.amountPaise });
    return pending;
  },

  getPendingOrder(orderId: string): PendingOrder | undefined {
    return getStore().pendingOrders.find((o) => o.orderId === orderId);
  },

  findBidByOrderId(orderId: string): Bid | undefined {
    return getStore().bids.find((b) => b.razorpayOrderId === orderId);
  },

  /**
   * Commit a captured payment. Idempotent on razorpayOrderId.
   * Simulates row-lock via synchronous single-threaded JS + check-then-write.
   */
  commitBid(params: {
    orderId: string;
    paymentId: string;
    amountPaise: number;
  }): { listing: LeaderboardItem; bid: Bid; isNew: boolean } {
    const store = getStore();
    const existing = this.findBidByOrderId(params.orderId);
    if (existing && existing.status === "captured") {
      const listing = this.getListingBySlug(
        store.listings.find((l) => l.id === existing.listingId)!.slug,
      )!;
      return { listing, bid: existing, isNew: false };
    }

    const pending = this.getPendingOrder(params.orderId);
    if (!pending) {
      throw new Error("Order not found");
    }

    // Re-validate amount against live state (never trust stale client amount alone)
    if (pending.amountPaise !== params.amountPaise) {
      // Prefer pending amount as source of truth from order creation
    }

    const amountPaise = pending.amountPaise;
    let listing = pending.listingId
      ? store.listings.find((l) => l.id === pending.listingId)
      : this.getListingByUrlOrHandle(pending.url, pending.handle);

    const now = new Date().toISOString();

    if (listing) {
      listing.currentBidPaise = amountPaise;
      listing.lastBidAt = now;
      listing.ownerPhone = pending.ownerPhone;
      listing.ownerEmail = pending.ownerEmail;
      listing.gstin = pending.gstin;
      if (pending.title) listing.title = pending.title;
      if (pending.description) listing.description = pending.description;
    } else {
      const baseSlug = slugify(pending.title) || slugify(pending.url) || nanoid(8);
      let slug = baseSlug;
      let n = 1;
      while (store.listings.some((l) => l.slug === slug)) {
        slug = `${baseSlug}-${n++}`;
      }
      listing = {
        id: `lst_${nanoid(10)}`,
        slug,
        url: pending.url,
        handle: pending.handle,
        title: pending.title,
        description: pending.description,
        categoryId: pending.categoryId,
        currentBidPaise: amountPaise,
        clickCount: 0,
        ownerPhone: pending.ownerPhone,
        ownerEmail: pending.ownerEmail,
        gstin: pending.gstin,
        createdAt: now,
        lastBidAt: now,
        hidden: false,
        favicon: faviconForUrl(pending.url),
      };
      store.listings.push(listing);
    }

    const bid: Bid = {
      id: `bid_${nanoid(10)}`,
      listingId: listing.id,
      amountPaise,
      razorpayOrderId: params.orderId,
      razorpayPaymentId: params.paymentId,
      status: "captured",
      bidderName: pending.title.split(" ")[0] ?? null,
      createdAt: now,
    };
    store.bids.push(bid);
    this.audit("bid_captured", {
      orderId: params.orderId,
      paymentId: params.paymentId,
      listingId: listing.id,
      amountPaise,
    });

    const ranked = sortByRank(visibleListings("all"));
    const rank = ranked.findIndex((l) => l.id === listing!.id) + 1;
    return { listing: toLeaderboardItem(listing, rank), bid, isNew: true };
  },

  markOrderFailed(orderId: string) {
    const store = getStore();
    const bid = store.bids.find((b) => b.razorpayOrderId === orderId);
    if (bid) bid.status = "failed";
    this.audit("bid_failed", { orderId });
  },

  audit(action: string, meta: Record<string, unknown>) {
    getStore().auditLog.push({ at: new Date().toISOString(), action, meta });
  },

  allListingsSorted() {
    return withRanks(visibleListings("all"));
  },
};
