"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "@/components/LocaleProvider";

export function Header({ onListClick }: { onListClick: () => void }) {
  const pathname = usePathname();
  const { t, locale, setLocale } = useLocale();

  const linkClass = (href: string) =>
    `text-sm transition-colors ${
      pathname === href ? "text-foreground font-semibold" : "text-muted hover:text-foreground"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.04] bg-[#faf7f5]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-lg font-extrabold tracking-tight text-foreground">
            Bid<span className="bg-gradient-to-r from-accent to-violet bg-clip-text text-transparent">Rank</span>
            <span className="ml-1 text-xs font-semibold text-muted">India</span>
          </Link>
          <nav className="hidden items-center gap-4 sm:flex">
            <Link href="/" className={linkClass("/")}>
              {t.nav.leaderboard}
            </Link>
            <Link href="/categories" className={linkClass("/categories")}>
              {t.nav.categories}
            </Link>
            <Link href="/about" className={linkClass("/about")}>
              {t.nav.about}
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div
            className="inline-flex rounded-full border border-black/[0.06] bg-white/70 p-0.5 text-xs font-medium"
            role="group"
            aria-label="Language"
          >
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`rounded-full px-2.5 py-1 transition ${locale === "en" ? "bg-accent text-white shadow-sm" : "text-muted hover:text-foreground"}`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale("hi")}
              className={`rounded-full px-2.5 py-1 transition ${locale === "hi" ? "bg-accent text-white shadow-sm" : "text-muted hover:text-foreground"}`}
            >
              HI
            </button>
          </div>
          <button
            type="button"
            onClick={onListClick}
            className="btn-accent px-3 py-2 text-sm sm:px-4"
          >
            {t.nav.listCta}
          </button>
        </div>
      </div>
    </header>
  );
}
