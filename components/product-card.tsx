"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Check, Plus } from "lucide-react";
import { useState } from "react";
import { Art } from "./art";
import { useCart } from "./cart";
import { money } from "@/lib/checkout";
import type { Product } from "@/lib/products";

export function ProductCard({ p, i = 0 }: { p: Product; i?: number }) {
  const cart = useCart();
  const [added, setAdded] = useState(false);
  const out = p.stock <= 0;
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.5, delay: Math.min(i, 8) * 0.04, ease: [0.22, 1, 0.36, 1] }}
      className="group card relative flex flex-col overflow-hidden p-2"
    >
      <Link href={`/produkt/${p.slug}`} className="relative block overflow-hidden rounded-[1.1rem]" aria-label={p.name}>
        <Art category={p.category} image={p.image} alt={p.name} className="aspect-[4/3.4] transition duration-700 ease-(--ease-out-soft) group-hover:scale-[1.04]" />
        {p.badge && (
          <span className={`absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-bold ${p.badge === "Promocja" ? "bg-navy text-cream" : p.badge === "Nowość" ? "bg-blue text-white" : "bg-cream text-navy"}`}>
            {p.badge}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col px-3 pt-4 pb-3">
        <Link href={`/produkt/${p.slug}`} className="font-display text-[17px] leading-snug font-semibold text-navy decoration-blue/40 underline-offset-4 hover:underline">
          {p.name}
        </Link>
        {p.short && <p className="mt-1 text-sm text-muted">{p.short}</p>}
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            {p.oldPrice && <div className="text-sm text-muted line-through">{money(p.oldPrice)}</div>}
            <div className="font-display text-xl font-bold text-navy">{money(p.price)}</div>
          </div>
          <motion.button
            whileTap={{ scale: 0.9 }}
            disabled={out}
            onClick={() => {
              cart.add(p.sku);
              setAdded(true);
              setTimeout(() => setAdded(false), 1400);
            }}
            className={`grid h-11 min-w-11 place-items-center rounded-full px-3 text-sm font-semibold transition duration-300 ${added ? "bg-blue text-white" : "bg-navy text-cream-50 hover:bg-blue"} disabled:bg-navy/20`}
            aria-label={out ? "Chwilowo niedostępny" : `Dodaj do koszyka: ${p.name}`}
          >
            {out ? "Brak" : added ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
