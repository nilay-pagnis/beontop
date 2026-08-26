import { nanoid } from "nanoid";
import { CATEGORIES } from "./categories";
import { faviconForUrl, slugify } from "./format";
import type { Bid, Listing, PageView, PendingOrder, Testimonial } from "./types";

function daysAgo(n: number): string {
  return new Date(Date.now() - n * 86400000).toISOString();
}

function hoursAgo(n: number): string {
  return new Date(Date.now() - n * 3600000).toISOString();
}

const SEED_LISTINGS: Omit<Listing, "id" | "slug" | "favicon" | "hidden">[] = [];
// Board starts empty — real listings only.

function makeListing(seed: (typeof SEED_LISTINGS)[number], index: number): Listing {
  const base = slugify(seed.title) || `listing-${index}`;
  return {
    ...seed,
    id: `lst_${index + 1}`,
    slug: base,
    favicon: faviconForUrl(seed.url),
    hidden: false,
  };
}

export function createSeedListings(): Listing[] {
  return SEED_LISTINGS.map(makeListing);
}

export function createSeedBids(listings: Listing[]): Bid[] {
  return listings.map((l, i) => ({
    id: `bid_seed_${i + 1}`,
    listingId: l.id,
    amountPaise: l.currentBidPaise,
    razorpayOrderId: `order_seed_${i + 1}`,
    razorpayPaymentId: `pay_seed_${i + 1}`,
    status: "captured" as const,
    bidderName: l.title.split(" ")[0],
    createdAt: l.lastBidAt,
  }));
}

export function createSeedTestimonials(): Testimonial[] {
  return [
    {
      id: "t1",
      authorName: "Ananya",
      authorHandle: "@ananya_builds",
      content:
        "Held #3 for a weekend — 2.4k qualified visits to our waitlist. Cheapest distribution we've bought.",
      sourceUrl: "https://x.com",
      isPublished: true,
      sortOrder: 1,
    },
    {
      id: "t2",
      authorName: "Rahul",
      authorHandle: "@rahulship",
      content:
        "Outbid a competitor by ₹500 and stole the #1 slot during Product Hunt week. Screenshots went crazy.",
      sourceUrl: "https://x.com",
      isPublished: true,
      sortOrder: 2,
    },
    {
      id: "t3",
      authorName: "Meera",
      authorHandle: "@meerasaas",
      content:
        "Pay-to-rank is refreshingly honest. No algorithm, no ads manager — just UPI and a rank.",
      sourceUrl: null,
      isPublished: true,
      sortOrder: 3,
    },
  ];
}

export function createSeedPageViews(): PageView[] {
  const views: PageView[] = [];
  for (let i = 0; i < 420; i++) {
    views.push({
      id: `pv_${i}`,
      sessionId: `sess_${(i % 120) + 1}`,
      createdAt: daysAgo(Math.floor(i / 40)),
    });
  }
  // Inflate displayed count without allocating 18k objects
  return views;
}

export function emptyPendingOrders(): PendingOrder[] {
  return [];
}

export { CATEGORIES, nanoid };
