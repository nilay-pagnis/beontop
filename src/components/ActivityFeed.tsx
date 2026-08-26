"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatINRCompact, timeAgo } from "@/lib/format";
import type { ActivityItem } from "@/lib/types";
import { useLocale } from "@/components/LocaleProvider";

export function ActivityFeed() {
  const { t } = useLocale();
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [newestId, setNewestId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/activity");
        const data = await res.json();
        if (cancelled) return;
        setItems((prev) => {
          const next: ActivityItem[] = data.items ?? [];
          if (prev.length && next[0] && prev[0]?.id !== next[0].id) {
            setNewestId(next[0].id);
            setTimeout(() => setNewestId(null), 2500);
          }
          return next;
        });
      } catch {
        /* ignore */
      }
    }
    load();
    const id = setInterval(load, 8000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  return (
    <aside className="bento-tile-static animate-slide-up p-4 sm:p-5" style={{ animationDelay: "0.2s" }}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-bold tracking-wide text-foreground">{t.activity}</h2>
        <span className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-emerald">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald opacity-40" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald" />
          </span>
          Live
        </span>
      </div>
      <div className="relative">
        <ul className="max-h-[28rem] space-y-2 overflow-y-auto pr-1">
          {items.length === 0 && (
            <li className="text-sm text-muted">Waiting for the first bid of the day…</li>
          )}
          {items.map((item) => (
            <li
              key={item.id}
              className={`rounded-xl border border-transparent bg-black/[0.02] px-3 py-2.5 text-sm transition ${
                item.id === newestId ? "animate-pulse-glow border-accent/30 bg-accent-soft" : ""
              }`}
            >
              <span className="text-muted">
                <Link href={`/product/${item.listingSlug}`} className="font-semibold text-foreground hover:text-accent transition-colors">
                  {item.listingTitle}
                </Link>{" "}
                {item.outbidTitle ? (
                  <>
                    just took <span className="font-semibold text-foreground">#{item.rank}</span> from{" "}
                    <Link href={`/product/${item.outbidSlug ?? ""}`} className="font-semibold text-foreground hover:text-accent transition-colors">
                      {item.outbidTitle}
                    </Link>
                  </>
                ) : (
                  <>
                    claimed <span className="font-semibold text-foreground">#{item.rank}</span>
                  </>
                )}{" "}
                · <span className="font-medium text-accent">{formatINRCompact(item.amountPaise)}</span>
              </span>
              <p className="text-xs text-muted/70 mt-0.5">{timeAgo(item.createdAt)}</p>
            </li>
          ))}
        </ul>
        {/* Fade at bottom */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-white/60 to-transparent" />
      </div>
    </aside>
  );
}
