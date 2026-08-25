import { Footer } from "@/components/Footer";
import { SiteChrome } from "@/components/SiteChrome";
import { db } from "@/lib/db";
import { formatINRCompact } from "@/lib/format";

export const dynamic = "force-dynamic";

export default function AboutPage() {
  const stats = db.getStats();
  return (
    <SiteChrome>
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 sm:px-6">
        <article className="prose-like space-y-6">
          <h1 className="text-4xl font-black tracking-tight">About BidRank India</h1>
          <p className="text-lg leading-relaxed text-muted">
            BidRank India is a public pay-to-rank leaderboard. Anyone can list a product, URL, or
            social profile and pay in ₹ to hold a rank. Higher payment = higher position. Anyone can
            outbid. No subscriptions, no ads, no algorithmic feed.
          </p>
          <div className="grid grid-cols-3 gap-3 py-4">
            <div className="rounded-2xl bg-white p-4 text-center shadow-[var(--shadow)]">
              <p className="text-2xl font-black tabular-nums">
                {stats.totalVisitors.toLocaleString("en-IN")}
              </p>
              <p className="text-xs text-muted">visitors</p>
            </div>
            <div className="rounded-2xl bg-white p-4 text-center shadow-[var(--shadow)]">
              <p className="text-2xl font-black tabular-nums">
                {formatINRCompact(stats.totalRaisedPaise)}
              </p>
              <p className="text-xs text-muted">raised</p>
            </div>
            <div className="rounded-2xl bg-white p-4 text-center shadow-[var(--shadow)]">
              <p className="text-2xl font-black tabular-nums">{stats.listingCount}</p>
              <p className="text-xs text-muted">listings</p>
            </div>
          </div>
          <p className="leading-relaxed text-muted">
            Built for Indian founders — UPI-first payments via Razorpay, INR everywhere, and
            categories that match the local startup ecosystem. Data is designed for India-region
            hosting (ap-south-1 / Mumbai).
          </p>
        </article>
      </main>
      <Footer />
    </SiteChrome>
  );
}
