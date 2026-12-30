"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Loader2, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CategoryIcon } from "./art";
import { Pager } from "./pager";
import { ProductCard } from "./product-card";
import { Select } from "./select";
import { categories } from "@/lib/categories";
import type { Product } from "@/lib/products";

type Sort = "polecane" | "tanio" | "drogo" | "nazwa";
type Page = { items: Product[]; total: number; page: number; pages: number };

const plural = (n: number) => (n === 1 ? "produkt" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "produkty" : "produktów");

/** Sklep na stronie glownej: produkty po 24 na strone z /api/produkty (filtry w adresie: ?kategoria=&q=&strona=). */
export function Shop() {
  const [cat, setCat] = useState<string>("wszystko");
  const [q, setQ] = useState("");
  const [query, setQuery] = useState(""); // q po krotkiej przerwie w pisaniu
  const [sort, setSort] = useState<Sort>("polecane");
  const [page, setPage] = useState(1);
  const [all, setAll] = useState(false);
  const [data, setData] = useState<Page | null>(null);
  const [busy, setBusy] = useState(true);
  const [ready, setReady] = useState(false);
  const top = useRef<HTMLElement>(null);

  // stan z linku (?kategoria=chemia&q=...&strona=2) - np. ze stopki albo podstrony oferty
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const k = sp.get("kategoria");
    /* eslint-disable react-hooks/set-state-in-effect -- jednorazowo z adresu strony */
    if (k && categories.some((c) => c.slug === k)) setCat(k);
    const qq = sp.get("q") ?? "";
    setQ(qq);
    setQuery(qq);
    setPage(Math.max(1, Number(sp.get("strona")) || 1));
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      if (q.trim() !== query) {
        setQuery(q.trim());
        setPage(1);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [q, query]);

  useEffect(() => {
    if (!ready) return;
    const url = new URL(window.location.href);
    const put = (k: string, v: string | null) => (v ? url.searchParams.set(k, v) : url.searchParams.delete(k));
    put("kategoria", cat === "wszystko" ? null : cat);
    put("q", query || null);
    put("strona", page > 1 ? String(page) : null);
    window.history.replaceState(null, "", url);

    const ctrl = new AbortController();
    const sp = new URLSearchParams({ sort, strona: String(page) });
    if (cat !== "wszystko") sp.set("kategoria", cat);
    if (query) sp.set("q", query);
    if (all) sp.set("wszystkie", "1");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- wskaznik ladowania przy kazdym nowym zapytaniu
    setBusy(true);
    fetch("/api/produkty?" + sp, { signal: ctrl.signal })
      .then((r) => (r.ok ? (r.json() as Promise<Page>) : Promise.reject()))
      .then((d) => {
        setData(d);
        setBusy(false);
      })
      .catch((e) => {
        if (e?.name !== "AbortError") setBusy(false);
      });
    return () => ctrl.abort();
  }, [ready, cat, query, sort, page, all]);

  const pick = (c: string) => {
    setCat(c);
    setPage(1);
  };
  const go = (n: number) => {
    setPage(n);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const list = data?.items ?? [];

  return (
    <section ref={top} id="sklep" className="container-x scroll-mt-28 pt-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="eyebrow">Sklep internetowy</span>
          <h2 className="h-display mt-3 text-4xl text-navy sm:text-5xl">Zrób zakupy bez wychodzenia z domu</h2>
          <p className="mt-3 max-w-xl text-lg text-muted">Odbierz w sklepie przy Prądzyńskiego albo zamów z dostawą do Paczkomatu lub kurierem.</p>
        </div>
        <div className="flex flex-col gap-2 min-[480px]:flex-row">
          <label className="relative flex-1 lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Szukaj produktu…" className="field rounded-full pl-11" aria-label="Szukaj produktu" type="search" />
          </label>
          <Select
            value={sort}
            onChange={(v) => {
              setSort(v);
              setPage(1);
            }}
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

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
          <span className="flex items-center gap-2" aria-live="polite">
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            {data ? `${data.total.toLocaleString("pl-PL")} ${plural(data.total)}${data.pages > 1 ? ` · strona ${data.page} z ${data.pages}` : ""}` : "Wczytywanie produktów…"}
          </span>
          <label className="flex cursor-pointer items-center gap-2 font-medium text-navy">
            <input
              type="checkbox"
              checked={all}
              onChange={(e) => {
                setAll(e.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 accent-[#252959]"
            />
            Pokaż też chwilowo niedostępne
          </label>
        </div>

        <motion.div layout className={`mt-4 grid grid-cols-1 gap-4 transition-opacity min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${busy && data ? "opacity-60" : ""}`}>
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <ProductCard key={p.sku} p={p} i={i} />
            ))}
          </AnimatePresence>
        </motion.div>
      </LayoutGroup>
      {!data && busy && (
        <div className="mt-4 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-hidden>
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="card aspect-[4/5] animate-pulse bg-white/50" />
          ))}
        </div>
      )}
      {data && <Pager page={data.page} pages={data.pages} onPage={go} />}
      {data && list.length === 0 && !busy && (
        <div className="card mt-6 p-10 text-center">
          <p className="font-display text-xl font-bold text-navy">Nic nie znaleźliśmy</p>
          <p className="mt-1 text-muted">{all ? "Nie ma tego w sklepie online? Zadzwoń – może mamy to na półce w sklepie." : "Spróbuj zaznaczyć „Pokaż też chwilowo niedostępne” albo zadzwoń – może mamy to na półce w sklepie."}</p>
        </div>
      )}
    </section>
  );
}
