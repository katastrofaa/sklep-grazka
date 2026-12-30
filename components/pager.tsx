import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Numery stron: 1 … 4 5 [6] 7 8 … 40 */
function numbers(page: number, pages: number) {
  const out: (number | "…")[] = [];
  for (let n = 1; n <= pages; n++) {
    if (n === 1 || n === pages || Math.abs(n - page) <= 2) out.push(n);
    else if (out[out.length - 1] !== "…") out.push("…");
  }
  return out;
}

/**
 * Przelacznik stron. Na serwerze z `href` (zwykle linki - Google widzi kolejne strony),
 * w sklepie w przegladarce z `onPage` (przyciski, bez przeladowania).
 */
export function Pager({ page, pages, href, onPage }: { page: number; pages: number; href?: (n: number) => string; onPage?: (n: number) => void }) {
  if (pages <= 1) return null;
  const base = "grid h-11 min-w-11 place-items-center rounded-full px-3 text-sm font-semibold transition";
  const item = (n: number, label: React.ReactNode, aria: string, current = false, disabled = false) => {
    const cls = `${base} ${current ? "bg-navy text-cream-50" : "bg-white/70 text-navy ring-1 ring-navy/10 hover:bg-white"} ${disabled ? "pointer-events-none opacity-40" : ""}`;
    if (href && !disabled && !current)
      return (
        <Link key={aria} href={href(n)} className={cls} aria-label={aria} scroll>
          {label}
        </Link>
      );
    // na serwerze bez przyciskow z onClick (biezaca i nieaktywna strona to zwykly tekst)
    if (href)
      return (
        <span key={aria} className={cls} aria-label={aria} aria-current={current ? "page" : undefined} aria-disabled={disabled || undefined}>
          {label}
        </span>
      );
    return (
      <button key={aria} type="button" className={cls} aria-label={aria} aria-current={current ? "page" : undefined} disabled={disabled || current} onClick={() => onPage?.(n)}>
        {label}
      </button>
    );
  };
  return (
    <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="Strony">
      {item(page - 1, <ChevronLeft className="h-4 w-4" />, "Poprzednia strona", false, page <= 1)}
      {numbers(page, pages).map((n, i) =>
        n === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-muted">
            …
          </span>
        ) : (
          item(n, n, `Strona ${n}`, n === page)
        ),
      )}
      {item(page + 1, <ChevronRight className="h-4 w-4" />, "Następna strona", false, page >= pages)}
    </nav>
  );
}
