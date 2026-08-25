"use client";

import { useEffect, useState } from "react";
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

export function BentoHero({
  onListClick,
}: {
  onListClick: () => void;
}) {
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
    <div className="bento-tile bento-glow-accent animate-slide-up relative overflow-hidden p-6 sm:p-8 col-span-1 sm:col-span-2 lg:col-span-3">
      {/* Decorative gradient orbs */}
      <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-violet/10 blur-3xl pointer-events-none" />
      <div className="absolute -left-10 bottom-0 h-40 w-40 rounded-full bg-sky/10 blur-3xl pointer-events-none" />
      <div className="absolute right-1/4 bottom-0 h-32 w-32 rounded-full bg-accent/8 blur-2xl pointer-events-none" />

      {/* Floating decorative elements */}
      <div className="absolute right-8 top-8 hidden lg:block">
        <span className="animate-float inline-block text-4xl opacity-15" style={{ animationDelay: "0s" }}>₹</span>
      </div>
      <div className="absolute right-24 bottom-12 hidden lg:block">
        <span className="animate-float inline-block text-2xl opacity-15" style={{ animationDelay: "1s" }}>🏆</span>
      </div>

      <div className="relative z-10">
        <span className="inline-block rounded-full bg-gradient-to-r from-accent/15 to-violet/15 px-3 py-1 text-xs font-semibold text-accent mb-3">
          {t.tagline}
        </span>
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl leading-[1.1] text-foreground">
          Pay more.{" "}
          <span className="bg-gradient-to-r from-accent via-rose to-violet bg-clip-text text-transparent animate-gradient">
            Rank higher.
          </span>
        </h1>
        <p className="mt-3 max-w-lg text-base text-muted leading-relaxed">
          India&apos;s pay-to-rank leaderboard — UPI, cards, and bragging rights in ₹.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onListClick}
            className="btn-accent px-6 py-3 text-sm"
          >
            {t.nav.listCta}
          </button>

          {/* Live stats pills */}
          {stats && (
            <div className="flex flex-wrap items-center gap-2 animate-count-up">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-soft px-3 py-1.5 text-xs font-medium text-emerald">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald" />
                {stats.onlineNow} {t.stats.online}
              </span>
              <span className="rounded-full bg-sky-soft px-3 py-1.5 text-xs font-medium text-sky">
                {stats.totalVisitors.toLocaleString("en-IN")} {t.stats.visitors}
              </span>
              <span className="rounded-full bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent">
                {formatINRCompact(stats.totalRaisedPaise)} {t.stats.raised}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
