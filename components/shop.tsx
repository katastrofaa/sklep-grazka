"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CategoryIcon } from "./art";
import { ProductCard } from "./product-card";
import { Select } from "./select";
import { categories } from "@/lib/categories";
import { useCatalog } from "./catalog";

type Sort = "polecane" | "tanio" | "drogo" | "nazwa";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l");

export function Shop() {
  const { products } = useCatalog();
  const [cat, setCat] = useState<string>("wszystko");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("polecane");

  // kategoria z linku (?kategoria=chemia) - np. ze stopki albo podstrony oferty
  useEffect(() => {
    const k = new URLSearchParams(window.location.search).get("kategoria");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- jednorazowo z adresu strony
    if (k && categories.some((c) => c.slug === k)) setCat(k);
  }, []);

  const pick = (c: string) => {
    setCat(c);
    const url = new URL(window.location.href);
    if (c === "wszystko") url.searchParams.delete("kategoria");
    else url.searchParams.set("kategoria", c);
    window.history.replaceState(null, "", url);
  };

  const list = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    const rank = { Bestseller: 0, Promocja: 1, Nowość: 2 } as const;
    const out = products.filter((p) => (cat === "wszystko" || p.category === cat) && words.every((w) => norm(p.name + " " + p.short + " " + p.description).includes(w)));
    return out.sort((a, b) =>
      sort === "tanio" ? a.price - b.price : sort === "drogo" ? b.price - a.price : sort === "nazwa" ? a.name.localeCompare(b.name, "pl") : (a.badge ? rank[a.badge] : 9) - (b.badge ? rank[b.badge] : 9),
    );
  }, [products, cat, q, sort]);

  return (
    <section id="sklep" className="container-x scroll-mt-28 pt-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="eyebrow">Sklep internetowy</span>
          <h2 className="h-display mt-3 text-4xl text-navy sm:text-5xl">Zrób zakupy bez wychodzenia z domu</h2>
          <p className="mt-3 max-w-xl text-lg text-muted">Odbierz w sklepie przy Prądzyńskiego albo zamów z dostawą do Paczkomatu lub kurierem.</p>
        </div>
        <div className="flex flex-col gap-2 min-[480px]:flex-row">
          <label className="relative flex-1 lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Szukaj produktu…" className="field rounded-full pl-11" aria-label="Szukaj produktu" />
          </label>
          <Select
            value={sort}
            onChange={setSort}
            label="Sortuj"
            icon={<SlidersHorizontal className="h-4 w-4" />}
            className="min-[480px]:w-56"
            options={[
              { value: "polecane", label: "Polecane" },
              { value: "tanio", label: "Od najtańszych" },
              { value: "drogo", label: "Od najdroższych" },
              { value: "nazwa", label: "Nazwa A–Z" },
            ]}
          />
        </div>
      </div>

      <LayoutGroup>
        <div className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Kategorie">
          {[{ slug: "wszystko", name: "Wszystko", icon: null }, ...categories].map((c) => {
            const on = cat === c.slug;
            return (
              <button
                key={c.slug}
                role="tab"
                aria-selected={on}
                onClick={() => pick(c.slug)}
                className={`relative flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${on ? "text-cream-50" : "bg-white/70 text-navy ring-1 ring-navy/10 hover:bg-white"}`}
              >
                {on && <motion.span layoutId="cat-pill" className="absolute inset-0 -z-10 rounded-full bg-navy" transition={{ type: "spring", bounce: 0.2, duration: 0.5 }} />}
                {"icon" in c && c.icon && <CategoryIcon icon={c.icon} className="h-4 w-4" />}
                {c.name}
              </button>
            );
          })}
        </div>

        <motion.div layout className="mt-6 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <ProductCard key={p.sku} p={p} i={i} />
            ))}
          </AnimatePresence>
        </motion.div>
      </LayoutGroup>
      {list.length === 0 && (
        <div className="card mt-6 p-10 text-center">
          <p className="font-display text-xl font-bold text-navy">Nic nie znaleźliśmy</p>
          <p className="mt-1 text-muted">Nie ma tego w sklepie online? Zadzwoń – może mamy to na półce w sklepie.</p>
        </div>
      )}
    </section>
  );
}
