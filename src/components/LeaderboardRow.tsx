"use client";

import Link from "next/link";
import { formatINRCompact, timeAgo } from "@/lib/format";
import type { LeaderboardItem } from "@/lib/types";
import { useLocale } from "@/components/LocaleProvider";

export function LeaderboardRow({
  item,
  onClaim,
}: {
  item: LeaderboardItem;
  onClaim: (item: LeaderboardItem) => void;
}) {
  const { t } = useLocale();

  return (
    <div className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 border-b border-black/[0.04] px-3 py-3 transition hover:bg-accent/[0.02] sm:grid-cols-[3rem_2.5rem_1fr_auto_auto] sm:gap-4 sm:px-4">
      <span className="font-mono text-sm font-bold text-muted tabular-nums">#{item.rank}</span>
      <img
        src={item.favicon || "/favicon.ico"}
        alt=""
        width={36}
        height={36}
        className="hidden h-9 w-9 rounded-lg bg-white shadow-sm object-contain sm:block"
      />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/product/${item.slug}`}
            className="truncate font-semibold text-foreground hover:text-accent transition-colors"
          >
            {item.title}
          </Link>
          <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-medium text-accent">
            {item.categoryName}
          </span>
        </div>
        <p className="truncate text-sm text-muted">{item.description}</p>
        <p className="mt-0.5 text-xs text-muted/70">
          posted {timeAgo(item.createdAt)} · {item.clickCount.toLocaleString("en-IN")} clicks
        </p>
      </div>
      <div className="hidden text-right sm:block">
        <p className="text-lg font-extrabold tabular-nums text-foreground">
          {formatINRCompact(item.currentBidPaise)}
        </p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <p className="text-base font-extrabold tabular-nums sm:hidden">
          {formatINRCompact(item.currentBidPaise)}
        </p>
        <button
          type="button"
          onClick={() => onClaim(item)}
          className="rounded-lg border border-black/[0.06] bg-white px-2.5 py-1.5 text-xs font-semibold text-foreground shadow-sm transition hover:border-accent/40 hover:text-accent sm:text-sm"
        >
          {t.claim} {formatINRCompact(item.claimPricePaise)}
        </button>
      </div>
    </div>
  );
}

export function LeaderboardSkeleton() {
  return (
    <div className="space-y-0">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex animate-pulse items-center gap-4 border-b border-black/[0.04] px-4 py-4">
          <div className="h-4 w-8 rounded bg-black/[0.06]" />
          <div className="h-9 w-9 rounded-lg bg-black/[0.06]" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 rounded bg-black/[0.06]" />
            <div className="h-3 w-2/3 rounded bg-black/[0.04]" />
          </div>
          <div className="h-6 w-20 rounded bg-black/[0.06]" />
        </div>
      ))}
    </div>
  );
}
