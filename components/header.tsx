"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Clock, Mail, Menu, Phone, ShoppingBag, UserRound, X } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { useCart } from "./cart";
import { site, tel } from "@/lib/site";

const nav = [
  { href: "/", label: "Sklep" },
  { href: "/oferta", label: "Oferta" },
  { href: "/o-nas", label: "O nas" },
  { href: "/dostawa-i-platnosci", label: "Dostawa" },
  { href: "/kontakt", label: "Kontakt" },
];

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className={`grid h-10 w-10 place-items-center rounded-2xl font-display text-xl font-black ${light ? "bg-cream text-navy" : "bg-navy text-cream"}`}>G</span>
      <span className="leading-none">
        <span className={`block font-display text-xl font-extrabold tracking-tight ${light ? "text-cream-50" : "text-navy"}`}>Grażka</span>
        <span className={`block text-[11px] font-medium tracking-[0.18em] uppercase ${light ? "text-cream/70" : "text-blue"}`}>Sklep wielobranżowy</span>
      </span>
    </span>
  );
}

/** Odczyt adresu wydzielony i owiniety w Suspense - nie blokuje stron z dynamicznym numerem (np. zamowienia). */
function CloseOnRoute({ close }: { close: () => void }) {
  const path = usePathname();
  useEffect(close, [path, close]);
  return null;
}

function NavLinks({ pathless }: { pathless?: boolean }) {
  return pathless ? <Links path="" /> : <LinksWithPath />;
}
function LinksWithPath() {
  return <Links path={usePathname()} />;
}
function Links({ path }: { path: string }) {
  return nav.map((n) => {
    const on = n.href === "/" ? path === "/" : !!path && path.startsWith(n.href);
    return (
      <Link key={n.href} href={n.href} className={`relative rounded-full px-4 py-2 text-[15px] font-semibold transition ${on ? "text-navy" : "text-muted hover:text-navy"}`}>
        {on && <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-cream" transition={{ type: "spring", bounce: 0.25, duration: 0.5 }} />}
        {n.label}
      </Link>
    );
  });
}

const closeMenu = (set: (v: boolean) => void) => () => set(false);

export function Header() {
  const cart = useCart();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));
  const [close] = useState(() => closeMenu(setMenu));
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);

  return (
    <>
      <Suspense>
        <CloseOnRoute close={close} />
      </Suspense>
      <div className="hidden bg-navy text-[13px] text-cream/85 md:block">
        <div className="container-x flex h-9 items-center justify-between">
          <div className="flex items-center gap-6">
            {site.phones.map((p) => (
              <a key={p} href={tel(p)} className="flex items-center gap-1.5 transition hover:text-cream">
                <Phone className="h-3.5 w-3.5" /> {p}
              </a>
            ))}
            <a href={`mailto:${site.email}`} className="flex items-center gap-1.5 transition hover:text-cream">
              <Mail className="h-3.5 w-3.5" /> {site.email}
            </a>
          </div>
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> Pn–Pt 10–18 · So 9–14 · {site.address.street}, {site.address.city}
          </span>
        </div>
      </div>
      <AnimatePresence>
        {menu && (
          <motion.div
            key="menu-bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMenu(false)}
            className="fixed inset-0 z-30 bg-navy/25 backdrop-blur-[2px] lg:hidden"
            aria-hidden
          />
        )}
      </AnimatePresence>
      <header className={`sticky top-0 z-40 transition-all duration-500 ${scrolled ? "py-2" : "py-3 md:py-4"}`}>
        <div className="container-x relative">
          <div className={`flex items-center justify-between rounded-full border px-3 py-2 transition-all duration-500 sm:px-4 ${scrolled || menu ? "border-navy/10 bg-cream-50/80 shadow-[0_12px_40px_-20px_rgb(37_41_89/0.45)] backdrop-blur-xl" : "border-transparent bg-transparent"}`}>
            <Link href="/" aria-label="Grażka – strona główna">
              <Logo />
            </Link>
            <nav className="hidden items-center gap-1 lg:flex" aria-label="Menu główne">
              <Suspense fallback={<NavLinks pathless />}>
                <NavLinks />
              </Suspense>
            </nav>
            <div className="flex items-center gap-2">
              <Link href="/konto" className="grid h-11 w-11 place-items-center rounded-full bg-white/70 text-navy ring-1 ring-navy/10 transition hover:bg-white hover:text-blue" aria-label="Moje konto" title="Moje konto">
                <UserRound className="h-5 w-5" />
              </Link>
              <motion.button
                key={cart.bump}
                initial={cart.bump ? { scale: 0.8 } : false}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 14 }}
                onClick={() => cart.setOpen(true)}
                className="relative flex h-11 items-center gap-2 rounded-full bg-navy pr-4 pl-3.5 text-sm font-semibold text-cream-50 transition hover:bg-blue"
                aria-label={`Koszyk, produktów: ${cart.count}`}
              >
                <ShoppingBag className="h-5 w-5" />
                <span className="hidden sm:inline">Koszyk</span>
                <AnimatePresence>
                  {cart.ready && cart.count > 0 && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="grid h-6 min-w-6 place-items-center rounded-full bg-cream px-1.5 text-xs font-bold text-navy">
                      {cart.count}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
              <button onClick={() => setMenu((m) => !m)} className="grid h-11 w-11 place-items-center rounded-full bg-white/70 text-navy ring-1 ring-navy/10 lg:hidden" aria-label="Otwórz menu" aria-expanded={menu}>
                {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
          <AnimatePresence>
            {menu && (
              <motion.nav
                initial={{ opacity: 0, y: -12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.98 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-x-5 top-full mt-2 grid origin-top gap-1 rounded-(--radius-card) border border-navy/10 bg-cream-50 p-3 shadow-[0_30px_60px_-25px_rgb(37_41_89/0.5)] sm:inset-x-8 lg:hidden"
                aria-label="Menu"
              >
                {nav.map((n, i) => (
                  <motion.div key={n.href} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                    <Link href={n.href} className="block rounded-2xl px-4 py-3 text-lg font-semibold text-navy hover:bg-cream">
                      {n.label}
                    </Link>
                  </motion.div>
                ))}
                <div className="mt-2 grid gap-2 border-t border-navy/10 px-4 pt-3 text-sm text-muted">
                  {site.phones.map((p) => (
                    <a key={p} href={tel(p)} className="flex items-center gap-2">
                      <Phone className="h-4 w-4" /> {p}
                    </a>
                  ))}
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </header>
    </>
  );
}
