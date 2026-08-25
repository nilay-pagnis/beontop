"use client";

import Link from "next/link";
import { formatINRCompact, timeAgo } from "@/lib/format";
import type { LeaderboardItem } from "@/lib/types";
import { useLocale } from "@/components/LocaleProvider";

const MEDAL: Record<number, { label: string; glow: string; badgeBg: string; accentColor: string }> = {
  1: {
    label: "Gold",
    glow: "bento-glow-gold",
    badgeBg: "bg-gold text-white",
    accentColor: "from-gold/10 via-amber-50/30 to-transparent",
  },
  2: {
    label: "Silver",
    glow: "bento-glow-silver",
    badgeBg: "bg-silver text-white",
    accentColor: "from-silver/8 via-slate-50/20 to-transparent",
  },
  3: {
    label: "Bronze",
    glow: "bento-glow-bronze",
    badgeBg: "bg-bronze text-white",
    accentColor: "from-bronze/8 via-amber-50/20 to-transparent",
  },
};

export function PodiumCard({
  item,
  onClaim,
}: {
  item: LeaderboardItem;
  onClaim: (item: LeaderboardItem) => void;
}) {
  const { t } = useLocale();
  const medal = MEDAL[item.rank] ?? MEDAL[3];
  const isFirst = item.rank === 1;

  return (
    <article
      className={`bento-tile ${medal.glow} animate-slide-up relative overflow-hidden p-5 sm:p-6 ${
        isFirst ? "sm:col-span-2 sm:p-7" : ""
      }`}
    >
      {/* Medal gradient overlay */}
      <div className={`absolute inset-0 bg-gradient-to-br ${medal.accentColor} pointer-events-none`} />

      <div className="relative z-10 flex items-start gap-4">
        <div className="relative">
          <img
            src={item.favicon || "/favicon.ico"}
            alt=""
            width={isFirst ? 64 : 48}
            height={isFirst ? 64 : 48}
            className={`rounded-xl bg-white/80 object-contain shadow-sm ${isFirst ? "h-16 w-16" : "h-12 w-12"}`}
          />
          <span
            className={`absolute -left-2 -top-2 rounded-full px-2 py-0.5 text-[10px] font-bold shadow-sm ${medal.badgeBg}`}
          >
            #{item.rank}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <Link
            href={`/product/${item.slug}`}
            className={`font-extrabold tracking-tight text-foreground hover:text-accent transition-colors ${isFirst ? "text-2xl" : "text-lg"}`}
          >
            {item.title}
          </Link>
          <p className={`mt-1 text-muted ${isFirst ? "text-base" : "text-sm"} line-clamp-2`}>
            {item.description}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="rounded-full bg-accent-soft px-2 py-0.5 font-medium text-accent">
              {item.categoryName}
            </span>
            <span>posted {timeAgo(item.createdAt)}</span>
            <span className="opacity-40">·</span>
            <span>{item.clickCount.toLocaleString("en-IN")} clicks</span>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className={`font-black tabular-nums text-foreground ${isFirst ? "text-3xl" : "text-2xl"}`}>
            {formatINRCompact(item.currentBidPaise)}
          </p>
          <p className="text-[10px] uppercase tracking-wide text-muted">{medal.label} slot</p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => onClaim(item)}
        className="btn-accent relative z-10 mt-4 w-full py-3 text-sm"
      >
        {t.claim} {formatINRCompact(item.claimPricePaise)}
      </button>
    </article>
  );
}
