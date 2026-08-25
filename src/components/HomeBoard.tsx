"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ActivityFeed } from "@/components/ActivityFeed";
import { BentoHero } from "@/components/BentoHero";
import { BidModal } from "@/components/BidModal";
import { CategoryChip } from "@/components/CategoryChip";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LeaderboardRow, LeaderboardSkeleton } from "@/components/LeaderboardRow";
import { LocaleProvider, useLocale } from "@/components/LocaleProvider";
import { PodiumCard } from "@/components/PodiumCard";
import { Testimonials } from "@/components/Testimonials";
import type { LeaderboardItem, Testimonial } from "@/lib/types";

interface HomeBoardProps {
  initialPeriod?: "all" | "today";
  initialCategory?: string;
  testimonials: Testimonial[];
}

function HomeBoardInner({
  initialPeriod = "all",
  initialCategory,
  testimonials,
}: HomeBoardProps) {
  const { t } = useLocale();
  const [period, setPeriod] = useState<"all" | "today">(initialPeriod);
  const [category, setCategory] = useState<string | undefined>(initialCategory);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<LeaderboardItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [prefill, setPrefill] = useState<
    | {
        urlOrHandle?: string;
        title?: string;
        description?: string;
        categoryId?: string;
        amountRupees?: number;
        listing?: LeaderboardItem;
      }
    | undefined
  >();
  const [quickUrl, setQuickUrl] = useState("");
  const [quickBid, setQuickBid] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      period,
      page: String(page),
      pageSize: "50",
    });
    if (category) params.set("category", category);
    const res = await fetch(`/api/leaderboard?${params}`);
    const data = await res.json();
    setItems(data.items ?? []);
    setTotal(data.total ?? 0);
    setLoading(false);
  }, [period, category, page]);

  useEffect(() => {
    load();
  }, [load]);

  const podium = useMemo(() => items.filter((i) => i.rank <= 3), [items]);
  const rest = useMemo(() => items.filter((i) => i.rank > 3), [items]);
  const pageCount = Math.max(1, Math.ceil(total / 50));

  function openClaim(item?: LeaderboardItem) {
    if (item) {
      setPrefill({
        urlOrHandle: item.handle || item.url,
        title: item.title,
        description: item.description,
        categoryId: item.categoryId,
        amountRupees: Math.ceil(item.claimPricePaise / 100),
        listing: item,
      });
    } else {
      setPrefill({
        urlOrHandle: quickUrl || undefined,
        amountRupees: quickBid ? Number(quickBid) : undefined,
      });
    }
    setModalOpen(true);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header onListClick={() => openClaim()} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {/* ── Bento Grid: Hero + Submit + Activity ── */}
        <div className="grid gap-[var(--bento-gap)] grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          {/* Hero tile — spans 3 cols on lg */}
          <BentoHero onListClick={() => openClaim()} />

          {/* Activity Feed — 1 col, tall tile */}
          <div className="sm:col-span-2 lg:col-span-1 lg:row-span-2">
            <ActivityFeed />
          </div>

          {/* Quick Submit tile */}
          <div className="bento-tile bento-glow-accent animate-slide-up p-5 sm:p-6 sm:col-span-1 lg:col-span-2" style={{ animationDelay: "0.1s" }}>
            <p className="mb-3 text-sm font-bold text-foreground">{t.submit.cta}</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                value={quickUrl}
                onChange={(e) => setQuickUrl(e.target.value)}
                placeholder={t.submit.placeholder}
                className="glass-input flex-1 px-3 py-2.5"
              />
              <input
                value={quickBid}
                onChange={(e) => setQuickBid(e.target.value)}
                placeholder={t.submit.bidPlaceholder}
                type="number"
                min={150}
                className="glass-input w-full px-3 py-2.5 sm:w-36"
              />
              <button
                type="button"
                onClick={() => openClaim()}
                className="btn-accent px-5 py-2.5"
              >
                Go
              </button>
            </div>
            <p className="mt-2 text-xs text-muted">{t.submit.helper}</p>
          </div>

          {/* Period toggle tile */}
          <div className="bento-tile-static animate-slide-up flex items-center justify-between p-4 sm:col-span-1 lg:col-span-1" style={{ animationDelay: "0.15s" }}>
            <div className="inline-flex rounded-full border border-black/[0.06] bg-white/70 p-1 w-full">
              <Link
                href="/"
                onClick={() => {
                  setPeriod("all");
                  setPage(1);
                }}
                className={`flex-1 rounded-full py-2 text-center text-sm font-semibold transition ${
                  period === "all" ? "bg-foreground text-white shadow-sm" : "text-muted hover:text-foreground"
                }`}
              >
                {t.toggle.allTime}
              </Link>
              <Link
                href="/today"
                onClick={() => {
                  setPeriod("today");
                  setPage(1);
                }}
                className={`flex-1 rounded-full py-2 text-center text-sm font-semibold transition ${
                  period === "today" ? "bg-foreground text-white shadow-sm" : "text-muted hover:text-foreground"
                }`}
              >
                {t.toggle.today}
              </Link>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="mb-5">
          <CategoryChip
            active={category}
            onSelect={(slug) => {
              setCategory(slug);
              setPage(1);
            }}
          />
        </div>

        {/* ── Podium + Leaderboard ── */}
        {loading ? (
          <div className="bento-tile-static overflow-hidden">
            <LeaderboardSkeleton />
          </div>
        ) : items.length === 0 ? (
          <div className="bento-tile-static p-10 text-center text-muted border border-dashed border-black/10">
            {t.empty}
          </div>
        ) : (
          <>
            {page === 1 && !category && podium.length > 0 && (
              <div className="mb-6 grid gap-[var(--bento-gap)] sm:grid-cols-2">
                {podium.map((item) => (
                  <PodiumCard key={item.id} item={item} onClaim={openClaim} />
                ))}
              </div>
            )}

            <div className="bento-tile-static overflow-hidden">
              {(page === 1 && !category ? rest : items).map((item) => (
                <div key={item.id}>
                  {(item.rank === 10 || item.rank === 20 || item.rank === 50) && (
                    <div className="bg-accent/[0.03] px-4 py-1.5 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                      Top {item.rank}
                    </div>
                  )}
                  <LeaderboardRow item={item} onClaim={openClaim} />
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1">
                {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPage(n)}
                    className={`h-9 w-9 rounded-lg text-sm font-semibold transition shadow-sm ${
                      page === n
                        ? "bg-foreground text-white"
                        : "bg-white text-muted border border-black/[0.06] hover:border-accent/30"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={load}
                aria-label="Refresh leaderboard"
                className="rounded-lg border border-black/[0.06] bg-white px-3 py-2 text-sm font-semibold text-muted shadow-sm hover:border-accent/30 hover:text-foreground transition"
              >
                Refresh
              </button>
            </div>
          </>
        )}

        <Testimonials items={testimonials} />
      </main>

      <Footer />
      <BidModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        prefill={prefill}
        onSuccess={load}
      />
    </div>
  );
}

export function HomeBoard(props: HomeBoardProps) {
  return (
    <LocaleProvider>
      <HomeBoardInner {...props} />
    </LocaleProvider>
  );
}
