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

const SEED_LISTINGS: Omit<Listing, "id" | "slug" | "favicon" | "hidden">[] = [
  {
    url: "https://dub.co",
    handle: null,
    title: "Dub — Link Attribution for Bharat Startups",
    description: "Short links, UTM magic, and click analytics built for growth teams.",
    categoryId: "cat-marketing",
    currentBidPaise: 2_50_000_00,
    clickCount: 12840,
    ownerPhone: "+919876543210",
    ownerEmail: null,
    gstin: null,
    createdAt: daysAgo(12),
    lastBidAt: hoursAgo(2),
  },
  {
    url: "https://razorpay.com",
    handle: null,
    title: "PayKit India",
    description: "Drop-in UPI + cards checkout for indie SaaS founders.",
    categoryId: "cat-fintech",
    currentBidPaise: 1_80_000_00,
    clickCount: 9201,
    ownerPhone: "+919811122233",
    ownerEmail: null,
    gstin: null,
    createdAt: daysAgo(10),
    lastBidAt: hoursAgo(5),
  },
  {
    url: "https://cursor.com",
    handle: null,
    title: "CodeMate AI",
    description: "AI pair programmer tuned for Indian eng teams and Hindi comments.",
    categoryId: "cat-devtools",
    currentBidPaise: 1_20_000_00,
    clickCount: 15402,
    ownerPhone: "+919700011122",
    ownerEmail: null,
    gstin: null,
    createdAt: daysAgo(8),
    lastBidAt: hoursAgo(8),
  },
  {
    url: "https://example.com/upi-settle",
    handle: null,
    title: "SettleUPI",
    description: "Instant settlement dashboard for D2C brands on UPI Autopay.",
    categoryId: "cat-fintech",
    currentBidPaise: 85_000_00,
    clickCount: 4102,
    ownerPhone: "+919812345678",
    ownerEmail: null,
    gstin: null,
    createdAt: daysAgo(7),
    lastBidAt: hoursAgo(12),
  },
  {
    url: "https://example.com/bhasha",
    handle: null,
    title: "BhashaBot",
    description: "Regional-language AI agents for Hindi, Tamil, and Marathi support.",
    categoryId: "cat-regional",
    currentBidPaise: 72_000_00,
    clickCount: 3301,
    ownerPhone: "+919900011122",
    ownerEmail: null,
    gstin: null,
    createdAt: daysAgo(6),
    lastBidAt: hoursAgo(14),
  },
  {
    url: "https://example.com/hirefast",
    handle: null,
    title: "HireFast",
    description: "AI screening for campus + lateral hiring across India.",
    categoryId: "cat-hiring",
    currentBidPaise: 55_000_00,
    clickCount: 2100,
    ownerPhone: "+919811100001",
    ownerEmail: null,
    gstin: null,
    createdAt: daysAgo(5),
    lastBidAt: hoursAgo(20),
  },
  {
    url: "https://example.com/d2cstack",
    handle: null,
    title: "D2C Stack",
    description: "Shopify alternative with GST invoices and India logistics baked in.",
    categoryId: "cat-d2c",
    currentBidPaise: 48_000_00,
    clickCount: 1804,
    ownerPhone: "+919822200002",
    ownerEmail: null,
    gstin: null,
    createdAt: daysAgo(5),
    lastBidAt: hoursAgo(22),
  },
  {
    url: "https://example.com/edumate",
    handle: null,
    title: "EduMate",
    description: "Exam prep copilots for JEE, NEET, and UPSC aspirants.",
    categoryId: "cat-edtech",
    currentBidPaise: 41_000_00,
    clickCount: 5600,
    ownerPhone: "+919833300003",
    ownerEmail: null,
    gstin: null,
    createdAt: daysAgo(4),
    lastBidAt: hoursAgo(26),
  },
  {
    url: "https://example.com/agentops",
    handle: null,
    title: "AgentOps.in",
    description: "Observability for production AI agents — traces, cost, evals.",
    categoryId: "cat-agents",
    currentBidPaise: 36_000_00,
    clickCount: 990,
    ownerPhone: "+919844400004",
    ownerEmail: null,
    gstin: null,
    createdAt: daysAgo(4),
    lastBidAt: hoursAgo(30),
  },
  {
    url: "https://example.com/seovisible",
    handle: null,
    title: "VisibleAI",
    description: "Track ChatGPT / Perplexity citations for Indian brands.",
    categoryId: "cat-seo",
    currentBidPaise: 29_000_00,
    clickCount: 2401,
    ownerPhone: "+919855500005",
    ownerEmail: null,
    gstin: null,
    createdAt: daysAgo(3),
    lastBidAt: hoursAgo(36),
  },
  {
    url: "https://example.com/focusdesk",
    handle: null,
    title: "FocusDesk",
    description: "Pomodoro + deep work rooms for remote Indian teams.",
    categoryId: "cat-productivity",
    currentBidPaise: 22_000_00,
    clickCount: 870,
    ownerPhone: "+919866600006",
    ownerEmail: null,
    gstin: null,
    createdAt: daysAgo(3),
    lastBidAt: hoursAgo(40),
  },
  {
    url: "https://example.com/wellnest",
    handle: null,
    title: "WellNest",
    description: "Ayurveda-aware wellness coaching with UPI subscriptions.",
    categoryId: "cat-health",
    currentBidPaise: 18_500_00,
    clickCount: 650,
    ownerPhone: "+919877700007",
    ownerEmail: null,
    gstin: null,
    createdAt: daysAgo(2),
    lastBidAt: hoursAgo(44),
  },
  {
    url: "https://x.com/buildinpublic",
    handle: "@buildinpublic",
    title: "Build in Public India",
    description: "Community account for Indian indie hackers shipping in public.",
    categoryId: "cat-other",
    currentBidPaise: 12_000_00,
    clickCount: 3200,
    ownerPhone: "+919888800008",
    ownerEmail: null,
    gstin: null,
    createdAt: daysAgo(2),
    lastBidAt: hoursAgo(50),
  },
  {
    url: "https://example.com/propverify",
    handle: null,
    title: "PropVerify",
    description: "RERA + title checks for residential buyers in Tier-1 cities.",
    categoryId: "cat-re",
    currentBidPaise: 9_500_00,
    clickCount: 420,
    ownerPhone: "+919899900009",
    ownerEmail: null,
    gstin: null,
    createdAt: daysAgo(1),
    lastBidAt: hoursAgo(10),
  },
  {
    url: "https://example.com/securestack",
    handle: null,
    title: "SecureStack",
    description: "SOC2-lite compliance kits for Indian SaaS startups.",
    categoryId: "cat-security",
    currentBidPaise: 7_200_00,
    clickCount: 310,
    ownerPhone: "+919900000010",
    ownerEmail: null,
    gstin: null,
    createdAt: daysAgo(1),
    lastBidAt: hoursAgo(6),
  },
  {
    url: "https://example.com/newsbrief",
    handle: null,
    title: "Brief.in",
    description: "Morning startup news brief in English + Hindi.",
    categoryId: "cat-news",
    currentBidPaise: 5_100_00,
    clickCount: 1100,
    ownerPhone: "+919911100011",
    ownerEmail: null,
    gstin: null,
    createdAt: hoursAgo(20),
    lastBidAt: hoursAgo(4),
  },
  {
    url: "https://example.com/agencyos",
    handle: null,
    title: "AgencyOS",
    description: "Ops OS for performance marketing agencies across India.",
    categoryId: "cat-agencies",
    currentBidPaise: 3_800_00,
    clickCount: 280,
    ownerPhone: "+919922200012",
    ownerEmail: null,
    gstin: null,
    createdAt: hoursAgo(18),
    lastBidAt: hoursAgo(3),
  },
  {
    url: "https://example.com/dirindia",
    handle: null,
    title: "StartupDir",
    description: "Curated directory of India-first SaaS and tools.",
    categoryId: "cat-directories",
    currentBidPaise: 2_400_00,
    clickCount: 190,
    ownerPhone: "+919933300013",
    ownerEmail: null,
    gstin: null,
    createdAt: hoursAgo(12),
    lastBidAt: hoursAgo(2),
  },
  {
    url: "https://example.com/web3rupee",
    handle: null,
    title: "RupeeChain Tools",
    description: "INR on-ramps and analytics for Indian Web3 builders.",
    categoryId: "cat-crypto",
    currentBidPaise: 1_600_00,
    clickCount: 140,
    ownerPhone: "+919944400014",
    ownerEmail: null,
    gstin: null,
    createdAt: hoursAgo(8),
    lastBidAt: hoursAgo(1),
  },
  {
    url: "https://example.com/launchpad",
    handle: null,
    title: "LaunchPad Mini",
    description: "Ship landing pages with GST-ready pricing tables in minutes.",
    categoryId: "cat-devtools",
    currentBidPaise: 800_00,
    clickCount: 95,
    ownerPhone: "+919955500015",
    ownerEmail: null,
    gstin: null,
    createdAt: hoursAgo(3),
    lastBidAt: hoursAgo(1),
  },
];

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
