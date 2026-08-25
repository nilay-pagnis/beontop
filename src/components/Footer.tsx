import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-black/[0.04]">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          <span className="font-semibold text-foreground">Bid<span className="text-accent">Rank</span> India</span>
          <span className="mx-2 opacity-40">·</span>
          Pay-to-rank. No ads. No algorithm.
        </p>
        <div className="flex flex-wrap gap-4">
          <Link href="/rules" className="hover:text-foreground transition-colors">
            Rules
          </Link>
          <Link href="/terms" className="hover:text-foreground transition-colors">
            Terms
          </Link>
          <Link href="/privacy" className="hover:text-foreground transition-colors">
            Privacy
          </Link>
          <Link href="/about" className="hover:text-foreground transition-colors">
            Live stats
          </Link>
        </div>
      </div>
    </footer>
  );
}
