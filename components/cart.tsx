"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useCatalog } from "./catalog";
import type { Line } from "@/lib/checkout";
import type { Product } from "@/lib/products";

type Cart = {
  lines: Line[];
  count: number;
  subtotal: number;
  add: (p: Product, qty?: number) => void;
  set: (sku: string, qty: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
  open: boolean;
  setOpen: (v: boolean) => void;
  /** Rosnie przy kazdym dodaniu - do animacji ikonki koszyka. */
  bump: number;
  ready: boolean;
};

const KEY = "grazka-cart-v1";
const Ctx = createContext<Cart | null>(null);

const subscribe = () => () => {};
const useHydrated = () => useSyncExternalStore(subscribe, () => true, () => false);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const ready = useHydrated();
  const { bySku, remember } = useCatalog();
  const [lines, setLines] = useState<Line[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [bump, setBump] = useState(0);

  // koszyk z pamieci przegladarki + aktualne ceny i stany tych towarow z serwera
  useEffect(() => {
    let saved: Line[] = [];
    try {
      saved = (JSON.parse(localStorage.getItem(KEY) ?? "[]") as Line[]).filter((l) => l && typeof l.sku === "string" && l.qty > 0);
    } catch {}
    if (saved.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- jednorazowe wczytanie koszyka
      setLoaded(true);
      return;
    }
    fetch("/api/produkty?sku=" + encodeURIComponent(saved.map((l) => l.sku).join(",")))
      .then((r) => (r.ok ? (r.json() as Promise<{ items: Product[] }>) : Promise.reject()))
      .then(({ items }) => {
        remember(items);
        const known = new Map(items.map((p) => [p.sku, p]));
        // towary wycofane albo bez stanu znikaja z koszyka, ilosc nie wieksza niz stan
        setLines(saved.flatMap((l) => {
          const p = known.get(l.sku);
          const qty = p ? Math.min(l.qty, p.stock, 99) : 0;
          return qty > 0 ? [{ ...l, qty }] : [];
        }));
      })
      .catch(() => setLines(saved))
      .finally(() => setLoaded(true));
  }, [remember]);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines, loaded]);

  const set = useCallback((sku: string, qty: number, known?: Product) => {
    const p = known ?? bySku(sku);
    if (!p) return;
    const q = Math.max(0, Math.min(qty, p.stock, 99));
    setLines((ls) => (q === 0 ? ls.filter((l) => l.sku !== sku) : ls.some((l) => l.sku === sku) ? ls.map((l) => (l.sku === sku ? { ...l, qty: q } : l)) : [...ls, { sku, qty: q }]));
  }, [bySku]);

  const add = useCallback(
    (p: Product, qty = 1) => {
      remember([p]);
      const cur = lines.find((l) => l.sku === p.sku)?.qty ?? 0;
      set(p.sku, cur + qty, p);
      setBump((b) => b + 1);
    },
    [lines, set, remember],
  );

  const value = useMemo<Cart>(() => {
    const count = lines.reduce((s, l) => s + l.qty, 0);
    const subtotal = lines.reduce((s, l) => s + (bySku(l.sku)?.price ?? 0) * l.qty, 0);
    return { lines, count, subtotal, add, set, remove: (sku) => set(sku, 0), clear: () => setLines([]), open, setOpen, bump, ready: ready && loaded };
  }, [lines, add, set, open, bump, ready, loaded, bySku]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart poza CartProvider");
  return c;
}
