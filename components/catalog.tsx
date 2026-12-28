"use client";

import { createContext, useContext, useMemo } from "react";
import type { Product } from "@/lib/products";

type Catalog = { products: Product[]; bySku: (sku: string) => Product | undefined };
const Ctx = createContext<Catalog>({ products: [], bySku: () => undefined });

/** Katalog z serwera (lib/catalog.ts) dostepny dla koszyka, sklepu i zamowienia w przegladarce. */
export function CatalogProvider({ products, children }: { products: Product[]; children: React.ReactNode }) {
  const value = useMemo(() => {
    const map = new Map(products.map((p) => [p.sku, p]));
    return { products, bySku: (sku: string) => map.get(sku) };
  }, [products]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCatalog = () => useContext(Ctx);
