export type BidStatus = "created" | "captured" | "failed";

export interface Category {
  id: string;
  slug: string;
  name: string;
  icon: string;
}

export interface Listing {
  id: string;
  slug: string;
  url: string;
  handle: string | null;
  title: string;
  description: string;
  categoryId: string;
  currentBidPaise: number;
  clickCount: number;
  ownerPhone: string;
  ownerEmail: string | null;
  gstin: string | null;
  createdAt: string;
  lastBidAt: string;
  hidden: boolean;
  favicon: string | null;
}

export interface Bid {
  id: string;
  listingId: string;
  amountPaise: number;
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  status: BidStatus;
  bidderName: string | null;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  authorName: string;
  authorHandle: string;
  content: string;
  sourceUrl: string | null;
  isPublished: boolean;
  sortOrder: number;
}

export interface PageView {
  id: string;
  sessionId: string;
  createdAt: string;
}

export interface PendingOrder {
  orderId: string;
  amountPaise: number;
  listingId: string | null;
  url: string;
  handle: string | null;
  title: string;
  description: string;
  categoryId: string;
  ownerPhone: string;
  ownerEmail: string | null;
  gstin: string | null;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  listingTitle: string;
  listingSlug: string;
  rank: number;
  amountPaise: number;
  createdAt: string;
  /** Title of the listing that was bumped from this rank (if any). */
  outbidTitle?: string;
  outbidSlug?: string;
}

export interface LeaderboardItem extends Listing {
  rank: number;
  categorySlug: string;
  categoryName: string;
  claimPricePaise: number;
}

export type Period = "all" | "today";
