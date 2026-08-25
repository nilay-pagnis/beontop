"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BidModal } from "@/components/BidModal";
import { SiteChrome } from "@/components/SiteChrome";
import { formatINRCompact, timeAgo } from "@/lib/format";
import type { Bid, LeaderboardItem } from "@/lib/types";

export function ProductView({
  listing,
  bids,
}: {
  listing: LeaderboardItem;
  bids: Bid[];
}) {
  const [open, setOpen] = useState(false);
  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/product/${listing.slug}`;
  }, [listing.slug]);

  return (
    <SiteChrome>
      <div className="mx-auto w-full max-w-3xl py-10">
        <div className="bento-tile p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <img
              src={listing.favicon || "/favicon.ico"}
              alt=""
              className="h-16 w-16 rounded-xl bg-white shadow-sm object-contain"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-accent">#{listing.rank} on BidRank</p>
              <h1 className="text-3xl font-black tracking-tight text-foreground">{listing.title}</h1>
              <p className="mt-2 text-muted">{listing.description}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted">
                <span className="rounded-full bg-accent-soft px-2 py-0.5 font-medium text-accent">
                  {listing.categoryName}
                </span>
                <span>posted {timeAgo(listing.createdAt)}</span>
                <span className="opacity-40">·</span>
                <span>{listing.clickCount.toLocaleString("en-IN")} clicks</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-black tabular-nums text-foreground">
                {formatINRCompact(listing.currentBidPaise)}
              </p>
              <p className="text-xs text-muted">current bid</p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="btn-accent flex-1 py-3"
            >
              Claim this rank for {formatINRCompact(listing.claimPricePaise)}
            </button>
            <a
              href={`/go/${listing.slug}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-black/[0.06] bg-white px-4 py-3 text-center font-semibold text-foreground shadow-sm hover:border-accent/30 transition"
            >
              Visit site
            </a>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                `Check out #${listing.rank} on BidRank India: ${listing.title}`,
              )}&url=${encodeURIComponent(shareUrl || `https://bidrank.in/product/${listing.slug}`)}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-black/[0.06] bg-white px-4 py-3 text-center font-semibold text-foreground shadow-sm hover:border-accent/30 transition"
            >
              Share
            </a>
          </div>
        </div>

        <section className="mt-8">
          <h2 className="mb-3 text-lg font-extrabold text-foreground">Bid history</h2>
          <div className="bento-tile-static overflow-hidden">
            {bids.length === 0 ? (
              <p className="p-4 text-sm text-muted">No bids yet.</p>
            ) : (
              <ul>
                {bids.map((b) => (
                  <li
                    key={b.id}
                    className="flex items-center justify-between border-b border-black/[0.04] px-4 py-3 text-sm last:border-0"
                  >
                    <span className="text-muted">{timeAgo(b.createdAt)}</span>
                    <span className="font-bold tabular-nums text-foreground">
                      {formatINRCompact(b.amountPaise)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="mt-4 text-sm">
            <Link href="/" className="text-accent hover:underline">
              ← Back to leaderboard
            </Link>
          </p>
        </section>
      </div>
      <BidModal
        open={open}
        onClose={() => setOpen(false)}
        prefill={{
          urlOrHandle: listing.handle || listing.url,
          title: listing.title,
          description: listing.description,
          categoryId: listing.categoryId,
          amountRupees: Math.ceil(listing.claimPricePaise / 100),
          listing,
        }}
      />
    </SiteChrome>
  );
}
