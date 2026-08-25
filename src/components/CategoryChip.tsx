"use client";

import { CATEGORIES } from "@/lib/categories";
import { useLocale } from "@/components/LocaleProvider";

export function CategoryChip({
  active,
  onSelect,
}: {
  active?: string;
  onSelect: (slug: string | undefined) => void;
}) {
  const { t } = useLocale();
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <button
        type="button"
        onClick={() => onSelect(undefined)}
        className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition border shadow-sm ${
          !active
            ? "bg-gradient-to-r from-accent to-rose text-white border-transparent shadow-[0_3px_10px_rgba(255,107,53,0.2)]"
            : "bg-white text-muted border-black/[0.06] hover:border-accent/30 hover:text-foreground"
        }`}
      >
        All
      </button>
      {CATEGORIES.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => onSelect(c.slug)}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition border shadow-sm ${
            active === c.slug
              ? "bg-gradient-to-r from-accent to-rose text-white border-transparent shadow-[0_3px_10px_rgba(255,107,53,0.2)]"
              : "bg-white text-muted border-black/[0.06] hover:border-accent/30 hover:text-foreground"
          }`}
        >
          {c.icon} {c.name}
        </button>
      ))}
      <span className="sr-only">{t.toggle.allTime}</span>
    </div>
  );
}
