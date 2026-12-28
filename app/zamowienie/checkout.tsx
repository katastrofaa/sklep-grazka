"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Building2, Check, Loader2, Lock } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { me as loadMe } from "@/app/konto/actions";
import { Art } from "@/components/art";
import { useCart } from "@/components/cart";
import { FreeShippingBar, Qty } from "@/components/cart-drawer";
import { firstPayment, payments, price, shipping, money, type PaymentId, type ShippingId } from "@/lib/checkout";
import { useCatalog } from "@/components/catalog";

function Choice({ on, onClick, title, note, extra, disabled }: { on: boolean; onClick: () => void; title: string; note: string; extra: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`relative flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition ${on ? "border-blue bg-blue-100/60 ring-4 ring-blue/10" : "border-navy/12 bg-white hover:border-navy/25"} disabled:cursor-not-allowed disabled:opacity-45`}
      aria-pressed={on}
    >
      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition ${on ? "border-blue bg-blue" : "border-navy/25"}`}>{on && <Check className="h-3.5 w-3.5 text-white" />}</span>
      <span className="flex-1">
        <span className="block font-semibold text-navy">{title}</span>
        <span className="block text-sm text-muted">{note}</span>
      </span>
      <span className="font-semibold whitespace-nowrap text-navy">{extra}</span>
    </button>
  );
}

export function Checkout() {
  const cart = useCart();
  const { bySku } = useCatalog();
  const router = useRouter();
  const [ship, setShip] = useState<ShippingId>("odbior");
  const [pay, setPay] = useState<PaymentId>(firstPayment("odbior")?.id ?? "gotowka");
  const [wantInvoice, setWantInvoice] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ msg: string; field?: string } | null>(null);
  // zalogowany klient: dane z konta uzupelniaja formularz
  const [me, setMe] = useState<Awaited<ReturnType<typeof loadMe>>>(null);
  useEffect(() => {
    loadMe().then(setMe, () => {});
  }, []);
  const a = me?.address ?? {};
  const sum = useMemo(() => price(cart.lines, ship, pay, bySku), [cart.lines, ship, pay, bySku]);

  const payOk = (id: PaymentId) => {
    const p = payments.find((x) => x.id === id)!;
    return !p.soon && (!p.only || p.only.includes(ship));
  };
  const chooseShip = (s: ShippingId) => {
    setShip(s);
    const p = payments.find((x) => x.id === pay)!;
    const next = firstPayment(s);
    if (next && (p.soon || (p.only && !p.only.includes(s)))) setPay(next.id);
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const body = {
      lines: cart.lines,
      customer: { name: v("name"), email: v("email"), phone: v("phone") },
      shipping: ship,
      payment: pay,
      address: ship === "kurier" ? { street: v("street"), postal: v("postal"), city: v("city") } : undefined,
      locker: ship === "paczkomat" ? v("locker") : undefined,
      invoice: wantInvoice ? { company: v("company"), nip: v("nip").replace(/[\s-]/g, ""), street: v("istreet"), postal: v("ipostal"), city: v("icity") } : undefined,
      note: v("note") || undefined,
      terms: f.get("terms") === "on",
    };
    setBusy(true);
    try {
      const res = await fetch("/api/orders", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) {
        setError({ msg: data.error ?? "Nie udało się złożyć zamówienia.", field: data.field });
        return;
      }
      cart.clear();
      router.push(`/zamowienie/dziekujemy?nr=${encodeURIComponent(data.number)}&sledz=${encodeURIComponent(data.track)}`);
    } catch {
      setError({ msg: "Brak połączenia – spróbuj ponownie." });
    } finally {
      setBusy(false);
    }
  }

  if (!cart.ready) return <div className="card h-96 animate-pulse" />;
  if (cart.lines.length === 0)
    return (
      <div className="card p-12 text-center">
        <p className="font-display text-2xl font-bold text-navy">Koszyk jest pusty</p>
        <Link href="/#sklep" className="btn-primary mt-6">
          Wróć do sklepu
        </Link>
      </div>
    );

  return (
    <form key={me ? "me" : "guest"} onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_400px]" noValidate>
      <div className="space-y-6">
        <section className="card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-navy">1. Twoje dane</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="sm:col-span-2">
              <span className="label">Imię i nazwisko *</span>
              <input name="name" defaultValue={me?.name} required autoComplete="name" className="field" />
            </label>
            <label>
              <span className="label">E-mail *</span>
              <input name="email" defaultValue={me?.email} type="email" required autoComplete="email" className="field" />
            </label>
            <label>
              <span className="label">Telefon *</span>
              <input name="phone" defaultValue={me?.phone} type="tel" required autoComplete="tel" placeholder="np. 600 100 200" className="field" />
            </label>
          </div>
        </section>

        <section className="card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-navy">2. Dostawa</h2>
          <div className="mt-5 grid gap-3">
            {shipping.map((s) => {
              const free = s.free && sum.subtotal >= 29900;
              const ok = !!firstPayment(s.id);
              return <Choice key={s.id} on={ship === s.id} disabled={!ok} onClick={() => chooseShip(s.id)} title={s.name} note={ok ? s.note : "Wkrótce – razem z płatnością online (BLIK / karta)"} extra={s.price === 0 || free ? "0,00 zł" : money(s.price)} />;
            })}
          </div>
          <AnimatePresence mode="wait">
            {ship === "paczkomat" && (
              <motion.label key="p" className="mt-4 block" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                <span className="label">Kod Paczkomatu *</span>
                <input name="locker" defaultValue={a.locker} placeholder="np. WRO123M" className="field uppercase" />
                <span className="mt-1.5 block text-xs text-muted">
                  Kod znajdziesz na{" "}
                  <a href="https://inpost.pl/znajdz-paczkomat" target="_blank" rel="noopener" className="text-blue underline">
                    mapie Paczkomatów InPost
                  </a>
                  . (Po podpięciu konta InPost w tym miejscu pojawi się mapa do wyboru.)
                </span>
              </motion.label>
            )}
            {ship === "kurier" && (
              <motion.div key="k" className="mt-4 grid gap-4 sm:grid-cols-[1fr_140px]" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                <label className="sm:col-span-2">
                  <span className="label">Ulica i numer *</span>
                  <input name="street" defaultValue={a.street} autoComplete="street-address" className="field" />
                </label>
                <label>
                  <span className="label">Miejscowość *</span>
                  <input name="city" defaultValue={a.city} autoComplete="address-level2" className="field" />
                </label>
                <label>
                  <span className="label">Kod pocztowy *</span>
                  <input name="postal" defaultValue={a.postal} autoComplete="postal-code" placeholder="00-000" className="field" />
                </label>
              </motion.div>
            )}
          </AnimatePresence>
          {sum.tooHeavy && <p className="mt-3 text-sm font-semibold text-navy">Paczka waży ok. {Math.round(sum.kg)} kg – za dużo dla tej dostawy. Wybierz kuriera albo odbiór osobisty.</p>}
        </section>

        <section className="card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-navy">3. Płatność</h2>
          <div className="mt-5 grid gap-3">
            {payments.map((p) => (
              <Choice key={p.id} on={pay === p.id} disabled={!payOk(p.id)} onClick={() => setPay(p.id)} title={p.name} note={p.only && !p.only.includes(ship) ? "Niedostępne przy tej dostawie" : p.note} extra={p.fee ? "+" + money(p.fee) : ""} />
            ))}
          </div>
        </section>

        <section className="card p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-bold text-navy">4. Faktura</h2>
            <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-navy">
              <input type="checkbox" checked={wantInvoice} onChange={(e) => setWantInvoice(e.target.checked)} className="peer sr-only" />
              <span className="relative h-7 w-12 rounded-full bg-navy/15 transition peer-checked:bg-blue after:absolute after:top-1 after:left-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
              Chcę fakturę na firmę
            </label>
          </div>
          <p className="mt-2 text-sm text-muted">Bez zaznaczenia dostaniesz paragon. Faktura na firmę trafia do KSeF.</p>
          <AnimatePresence>
            {wantInvoice && (
              <motion.div className="mt-5 grid gap-4 sm:grid-cols-[1fr_200px]" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                <label>
                  <span className="label">Nazwa firmy *</span>
                  <input name="company" defaultValue={a.company} autoComplete="organization" className="field" />
                </label>
                <label>
                  <span className="label">NIP *</span>
                  <input name="nip" defaultValue={a.nip} inputMode="numeric" placeholder="10 cyfr" className="field" />
                </label>
                <label className="sm:col-span-2">
                  <span className="label">Ulica i numer *</span>
                  <input name="istreet" className="field" />
                </label>
                <label>
                  <span className="label">Miejscowość *</span>
                  <input name="icity" className="field" />
                </label>
                <label>
                  <span className="label">Kod pocztowy *</span>
                  <input name="ipostal" placeholder="00-000" className="field" />
                </label>
              </motion.div>
            )}
          </AnimatePresence>
          <label className="mt-5 block">
            <span className="label">Uwagi do zamówienia</span>
            <textarea name="note" rows={3} maxLength={500} className="field max-h-48 min-h-20 resize-y" placeholder="Np. prośba o kontakt przed wysyłką" />
          </label>
        </section>
      </div>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="card p-6">
          <h2 className="font-display text-2xl font-bold text-navy">Podsumowanie</h2>
          <ul className="mt-4 space-y-3">
            {cart.lines.map((l) => {
              const p = bySku(l.sku);
              if (!p) return null;
              return (
                <li key={l.sku} className="flex items-center gap-3">
                  <Art category={p.category} image={p.image} alt={p.name} className="h-14 w-14 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-navy">{p.name}</p>
                    <Qty sku={l.sku} qty={l.qty} />
                  </div>
                  <span className="text-sm font-semibold whitespace-nowrap">{money(p.price * l.qty)}</span>
                </li>
              );
            })}
          </ul>
          <div className="mt-5">
            <FreeShippingBar subtotal={sum.subtotal} />
          </div>
          <dl className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Produkty</dt>
              <dd>{money(sum.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Dostawa</dt>
              <dd>{money(sum.delivery)}</dd>
            </div>
            {sum.fee > 0 && (
              <div className="flex justify-between">
                <dt className="text-muted">Pobranie</dt>
                <dd>{money(sum.fee)}</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between border-t border-navy/10 pt-3">
              <dt className="font-semibold text-navy">Do zapłaty</dt>
              <dd className="font-display text-2xl font-bold text-navy">{money(sum.total)}</dd>
            </div>
          </dl>
          <label className="mt-5 flex gap-3 text-sm text-muted">
            <input type="checkbox" name="terms" className="mt-0.5 h-5 w-5 shrink-0 accent-blue" required />
            <span>
              Akceptuję{" "}
              <Link href="/regulamin" target="_blank" className="text-blue underline">
                regulamin sklepu
              </Link>{" "}
              oraz{" "}
              <Link href="/polityka-prywatnosci" target="_blank" className="text-blue underline">
                politykę prywatności
              </Link>
              . *
            </span>
          </label>
          <AnimatePresence>
            {error && (
              <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 rounded-2xl bg-navy px-4 py-3 text-sm font-medium text-cream-50" role="alert">
                {error.msg}
              </motion.p>
            )}
          </AnimatePresence>
          <button type="submit" disabled={busy || sum.tooHeavy} className="btn-primary mt-5 h-13 w-full text-base">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Lock className="h-4 w-4" />}
            Zamawiam i płacę {money(sum.total)}
          </button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted">
            <Building2 className="h-3.5 w-3.5" /> Paragon lub faktura VAT do każdego zamówienia
          </p>
        </div>
      </aside>
    </form>
  );
}
