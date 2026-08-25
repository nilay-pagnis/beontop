import Link from "next/link";
import { SiteChrome } from "@/components/SiteChrome";
import { CATEGORIES } from "@/lib/categories";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function CategoriesPage() {
  const counts = db.categoryCounts();

  return (
    <SiteChrome>
      <div className="py-10">
        <h1 className="text-3xl font-black tracking-tight text-foreground">Categories</h1>
        <p className="mt-2 text-muted">Browse the leaderboard by Indian market vertical.</p>
        <div className="mt-8 grid gap-[var(--bento-gap)] sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              className="bento-tile p-5"
            >
              <p className="text-2xl">{c.icon}</p>
              <p className="mt-2 font-bold text-foreground">{c.name}</p>
              <p className="text-sm text-muted">{counts[c.id] ?? 0} listings</p>
            </Link>
          ))}
        </div>
      </div>
    </SiteChrome>
  );
}
