import type { Metadata } from "next";
import { CreditCard, Package, Receipt, Store, Truck } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { FREE_SHIPPING_FROM, money, payments, shipping } from "@/lib/checkout";

export const metadata: Metadata = {
  title: "Dostawa i płatności",
  description: "Paczkomaty InPost, kurier albo odbiór osobisty we Wrocławiu. Pobranie u kuriera lub płatność w sklepie, wkrótce BLIK i karta. Paragon albo faktura VAT.",
  alternates: { canonical: "/dostawa-i-platnosci" },
};

const icons = { odbior: Store, paczkomat: Package, kurier: Truck } as const;

export default function DeliveryPage() {
  return (
    <>
      <PageHero title="Dostawa i płatności" lead={`Wysyłamy w 1–2 dni robocze. Od ${money(FREE_SHIPPING_FROM)} dostawa jest darmowa.`} crumbs={[{ href: "/dostawa-i-platnosci", label: "Dostawa i płatności" }]} />
      <section className="container-x grid gap-4 md:grid-cols-3">
        {shipping.map((s, i) => {
          const I = icons[s.id];
          return (
            <Reveal key={s.id} delay={i * 0.08}>
              <div className="card h-full p-6">
                <I className="h-7 w-7 text-blue" />
                <h2 className="mt-4 font-display text-xl font-bold text-navy">{s.name}</h2>
                <p className="mt-1 text-muted">{s.note}</p>
                <p className="mt-4 font-display text-2xl font-bold text-navy">{s.price ? money(s.price) : "0 zł"}</p>
                {s.price > 0 && <p className="text-sm text-muted">0 zł od {money(FREE_SHIPPING_FROM)}</p>}
              </div>
            </Reveal>
          );
        })}
      </section>
      <section className="container-x mt-12 grid gap-8 lg:grid-cols-2">
        <Reveal>
          <div className="card h-full p-6 sm:p-8">
            <CreditCard className="h-7 w-7 text-blue" />
            <h2 className="mt-4 font-display text-2xl font-bold text-navy">Płatności</h2>
            <ul className="mt-4 space-y-3">
              {payments.map((p) => (
                <li key={p.id} className="flex justify-between gap-4 border-b border-navy/8 pb-3 last:border-0">
                  <span>
                    <span className="block font-semibold text-navy">{p.name}</span>
                    <span className="text-sm text-muted">{p.note}</span>
                  </span>
                  <span className="text-sm font-semibold whitespace-nowrap text-navy">{p.fee ? "+" + money(p.fee) : "bez opłat"}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="card h-full p-6 sm:p-8">
            <Receipt className="h-7 w-7 text-blue" />
            <h2 className="mt-4 font-display text-2xl font-bold text-navy">Paragon i faktura VAT</h2>
            <div className="prose-g mt-3 text-base">
              <p>Do każdego zamówienia dołączamy paragon fiskalny. Fakturę VAT na firmę wystawimy po podaniu NIP w formularzu zamówienia.</p>
              <p>Faktury dla firm trafiają do Krajowego Systemu e-Faktur (KSeF) – znajdziesz je także w swoim KSeF. Kopię wyślemy e-mailem.</p>
              <p>Chcesz fakturę do paragonu? Napisz do nas – na paragonie musi być Twój NIP.</p>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
