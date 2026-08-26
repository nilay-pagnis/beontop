"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatINRCompact } from "@/lib/format";
import { useLocale } from "@/components/LocaleProvider";

interface Stats {
  onlineNow: number;
  totalVisitors: number;
  totalRaisedPaise: number;
}

function sessionId() {
  if (typeof window === "undefined") return "ssr";
  const key = "bidrank_sid";
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
  }
  return id;
}

export function StatsBar() {
  const { t } = useLocale();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function tick() {
      try {
        const res = await fetch("/api/stats", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: sessionId() }),
        });
        const data = await res.json();
        if (!cancelled) setStats(data);
      } catch {
        /* graceful */
      }
    }
    tick();
    const id = setInterval(tick, 10000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  return (
    <div className="border-b border-border/70 bg-white/40">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 overflow-x-auto px-4 py-2 text-xs text-muted sm:px-6 sm:text-sm">
        <p className="whitespace-nowrap">
          <span className="mr-1 inline-block h-2 w-2 rounded-full bg-success align-middle" />
          {stats ? (
            <>
              {stats.onlineNow} {t.stats.online}
              <span className="mx-2 opacity-40">·</span>
              {stats.totalVisitors.toLocaleString("en-IN")} {t.stats.visitors}
              <span className="mx-2 opacity-40">·</span>
              <span className="text-sm font-bold text-accent">{formatINRCompact(stats.totalRaisedPaise)}</span>
            </>
          ) : (
            <span className="opacity-60">Loading live stats…</span>
          )}
        </p>
        <Link href="/about" className="shrink-0 text-accent hover:underline">
          {t.stats.seeStats}
        </Link>
      </div>
    </div>
  );
}
