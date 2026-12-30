"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useCart } from "./cart";
import type { Product } from "@/lib/products";

export function AddToCart({ product }: { product: Product }) {
  const stock = product.stock;
  const cart = useCart();
  const [qty, setQty] = useState(1);
  const [done, setDone] = useState(false);
  if (stock <= 0) return null;
  return (
    <div className="mt-8 flex flex-wrap gap-3">
      <div className="flex items-center rounded-full bg-white ring-1 ring-navy/10">
        <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-12 w-12 place-items-center rounded-full hover:bg-cream" aria-label="Mniej">
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-8 text-center font-bold tabular-nums">{qty}</span>
        <button onClick={() => setQty((q) => Math.min(stock, q + 1))} className="grid h-12 w-12 place-items-center rounded-full hover:bg-cream" aria-label="Więcej">
          <Plus className="h-4 w-4" />
        </button>
      </div>
      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={() => {
          cart.add(product, qty);
          setDone(true);
          setTimeout(() => {
            setDone(false);
            cart.setOpen(true);
          }, 650);
        }}
        className="btn-primary h-12 flex-1 sm:flex-none sm:px-10"
      >
        <AnimatePresence mode="wait" initial={false}>
          {done ? (
            <motion.span key="ok" className="flex items-center gap-2" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }}>
              <Check className="h-5 w-5" /> Dodano
            </motion.span>
          ) : (
            <motion.span key="add" className="flex items-center gap-2" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }}>
              <ShoppingBag className="h-5 w-5" /> Dodaj do koszyka
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
