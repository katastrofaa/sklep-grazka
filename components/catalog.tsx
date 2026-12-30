"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { Product } from "@/lib/products";

type Catalog = { bySku: (sku: string) => Product | undefined; remember: (list: Product[]) => void };
const Ctx = createContext<Catalog>({ bySku: () => undefined, remember: () => {} });

/**
 * Towary znane w przegladarce: te z koszyka (pobrane z /api/produkty?sku=...) i te, ktore klient dodal do koszyka.
 * Calego katalogu (kilkanascie tysiecy pozycji) nie wysylamy do przegladarki.
 */
export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [map, setMap] = useState(() => new Map<string, Product>());
  const remember = useCallback((list: Product[]) => {
    if (list.length === 0) return;
    setMap((m) => {
      const next = new Map(m);
      for (const p of list) next.set(p.sku, p);
      return next;
    });
  }, []);
  const value = useMemo(() => ({ bySku: (sku: string) => map.get(sku), remember }), [map, remember]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCatalog = () => useContext(Ctx);
