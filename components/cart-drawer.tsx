"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useEffect } from "react";
import { Art } from "./art";
import { useCart } from "./cart";
import { FREE_SHIPPING_FROM, money } from "@/lib/checkout";
import { useCatalog } from "./catalog";

export function FreeShippingBar({ subtotal }: { subtotal: number }) {
  const left = FREE_SHIPPING_FROM - subtotal;
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_FROM) * 100);
  return (
    <div className="rounded-2xl bg-cream/70 p-3.5">
      <p className="flex items-center gap-2 text-sm font-medium text-navy">
        <Truck className="h-4 w-4 text-blue" />
        {left > 0 ? (
          <>
            Do darmowej dostawy brakuje <strong>{money(left)}</strong>
          </>
        ) : (
          <strong>Masz darmową dostawę!</strong>
        )}
      </p>
      <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white">
        <motion.div className="h-full rounded-full bg-gradient-to-r from-blue to-navy" initial={false} animate={{ width: pct + "%" }} transition={{ type: "spring", bounce: 0, duration: 0.7 }} />
      </div>
    </div>
  );
}

export function Qty({ sku, qty }: { sku: string; qty: number }) {
  const cart = useCart();
  return (
    <div className="inline-flex w-fit items-center rounded-full bg-white ring-1 ring-navy/10">
      <button onClick={() => cart.set(sku, qty - 1)} className="grid h-9 w-9 place-items-center rounded-full text-navy hover:bg-cream" aria-label="Mniej">
        <Minus className="h-4 w-4" />
      </button>
      <span className="w-7 text-center text-sm font-bold tabular-nums">{qty}</span>
      <button onClick={() => cart.set(sku, qty + 1)} className="grid h-9 w-9 place-items-center rounded-full text-navy hover:bg-cream" aria-label="Więcej">
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

export function CartDrawer() {
  const cart = useCart();
  const { bySku } = useCatalog();
  useEffect(() => {
    if (!cart.open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && cart.setOpen(false);
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, [cart]);

  return (
    <AnimatePresence>
      {cart.open && (
        <>
          <motion.div className="fixed inset-0 z-50 bg-navy/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => cart.setOpen(false)} />
          <motion.aside
            role="dialog"
            aria-label="Koszyk"
            className="fixed top-0 right-0 bottom-0 z-50 flex w-full max-w-md flex-col bg-cream-50 shadow-2xl sm:top-3 sm:right-3 sm:bottom-3 sm:rounded-[2rem]"
            initial={{ x: "105%" }}
            animate={{ x: 0 }}
            exit={{ x: "105%" }}
            transition={{ type: "spring", bounce: 0.12, duration: 0.55 }}
          >
            <div className="flex items-center justify-between px-6 pt-6 pb-4">
              <h2 className="font-display text-2xl font-bold text-navy">Twój koszyk</h2>
              <button onClick={() => cart.setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full bg-white ring-1 ring-navy/10" aria-label="Zamknij koszyk">
                <X className="h-5 w-5" />
              </button>
            </div>
            {cart.lines.length === 0 ? (
              <div className="grid flex-1 place-items-center px-6 text-center">
                <div>
                  <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-cream">
                    <ShoppingBag className="h-9 w-9 text-blue" />
                  </div>
                  <p className="mt-4 font-display text-xl font-bold text-navy">Koszyk jest pusty</p>
                  <p className="mt-1 text-muted">Zajrzyj do sklepu – na pewno coś się znajdzie.</p>
                  <button onClick={() => cart.setOpen(false)} className="btn-primary mt-6">
                    Wróć do zakupów
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="px-6">
                  <FreeShippingBar subtotal={cart.subtotal} />
                </div>
                <ul className="mt-4 flex-1 space-y-3 overflow-y-auto px-6 pb-4">
                  <AnimatePresence initial={false}>
                    {cart.lines.map((l) => {
                      const p = bySku(l.sku);
                      if (!p) return null;
                      return (
                        <motion.li key={l.sku} layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30, height: 0 }} className="card flex gap-3 p-2.5">
                          <Art category={p.category} image={p.image} alt={p.name} className="h-20 w-20 shrink-0 rounded-2xl" />
                          <div className="flex min-w-0 flex-1 flex-col">
                            <Link href={`/produkt/${p.slug}`} onClick={() => cart.setOpen(false)} className="truncate font-semibold text-navy hover:underline">
                              {p.name}
                            </Link>
                            <span className="text-sm text-muted">{money(p.price)} / {p.unit}</span>
                            <div className="mt-auto flex items-center justify-between">
                              <Qty sku={l.sku} qty={l.qty} />
                              <button onClick={() => cart.remove(l.sku)} className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-white hover:text-navy" aria-label={`Usuń ${p.name}`}>
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
                <div className="border-t border-navy/10 px-6 pt-4 pb-6">
                  <div className="flex items-baseline justify-between">
                    <span className="text-muted">Razem (brutto)</span>
                    <span className="font-display text-2xl font-bold text-navy">{money(cart.subtotal)}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted">Koszt dostawy wybierzesz w następnym kroku.</p>
                  <Link href="/zamowienie" onClick={() => cart.setOpen(false)} className="btn-primary mt-4 w-full">
                    Przejdź do zamówienia
                  </Link>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
