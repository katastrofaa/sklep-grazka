"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useCatalog } from "./catalog";
import type { Line } from "@/lib/checkout";

type Cart = {
  lines: Line[];
  count: number;
  subtotal: number;
  add: (sku: string, qty?: number) => void;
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
  const { bySku } = useCatalog();
  const [lines, setLines] = useState<Line[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [bump, setBump] = useState(0);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]") as Line[];
      // eslint-disable-next-line react-hooks/set-state-in-effect -- jednorazowe wczytanie koszyka z pamieci przegladarki
      setLines(saved.filter((l) => bySku(l.sku)));
    } catch {}
    setLoaded(true);
  }, [bySku]);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines, loaded]);

  const set = useCallback((sku: string, qty: number) => {
    const p = bySku(sku);
    if (!p) return;
    const q = Math.max(0, Math.min(qty, p.stock, 99));
    setLines((ls) => (q === 0 ? ls.filter((l) => l.sku !== sku) : ls.some((l) => l.sku === sku) ? ls.map((l) => (l.sku === sku ? { ...l, qty: q } : l)) : [...ls, { sku, qty: q }]));
  }, [bySku]);

  const add = useCallback(
    (sku: string, qty = 1) => {
      const cur = lines.find((l) => l.sku === sku)?.qty ?? 0;
      set(sku, cur + qty);
      setBump((b) => b + 1);
    },
    [lines, set],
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
