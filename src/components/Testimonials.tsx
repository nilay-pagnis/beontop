"use client";

import type { Testimonial } from "@/lib/types";

export function Testimonials({ items }: { items: Testimonial[] }) {
  if (!items.length) return null;
  return (
    <section className="mt-12">
      <h2 className="mb-4 text-xl font-extrabold tracking-tight text-foreground">From people who held a top rank</h2>
      <div className="flex gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible">
        {items.map((t) => (
          <article
            key={t.id}
            className="bento-tile min-w-[260px] p-5 sm:min-w-0"
          >
            <p className="text-sm leading-relaxed text-fg-secondary">&ldquo;{t.content}&rdquo;</p>
            <p className="mt-4 text-sm font-semibold text-foreground">
              {t.authorName}{" "}
              <span className="font-normal text-muted">{t.authorHandle}</span>
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
