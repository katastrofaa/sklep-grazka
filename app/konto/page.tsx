import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, LogOut, Mail, Package, Settings, ShieldCheck } from "lucide-react";
import { ActionForm, Field } from "@/components/action-form";
import { StatusBadge } from "@/components/order-details";
import { PageHero } from "@/components/page-hero";
import { requireUser } from "@/lib/auth";
import { money } from "@/lib/checkout";
import { ordersOf } from "@/lib/orders";
import { changePassword, deleteAccount, logout, resendVerify, saveProfile } from "./actions";

export const metadata: Metadata = { title: "Moje konto", robots: { index: false } };

const NOTICES: Record<string, string> = {
  witaj: "Konto założone! Wysłaliśmy link do potwierdzenia adresu e-mail.",
  potwierdzono: "Adres e-mail potwierdzony. Zamówienia złożone wcześniej na ten adres są już w koncie.",
  haslo: "Nowe hasło zapisane.",
  wygasl: "Link wygasł albo był już użyty.",
};

export default function AccountPage({ searchParams }: PageProps<"/konto">) {
  return (
    <>
      <PageHero title="Moje konto" crumbs={[{ href: "/konto", label: "Konto" }]} />
      <section className="container-x">
        <Suspense fallback={<div className="card h-96 animate-pulse" />}>
          <Dashboard searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}

async function Dashboard({ searchParams }: { searchParams: PageProps<"/konto">["searchParams"] }) {
  const u = await requireUser();
  const sp = await searchParams;
  const notice = Object.keys(NOTICES).find((k) => sp[k] || sp.link === k);
  const orders = ordersOf(u);
  const a = u.address;
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        {notice && <p className="rounded-2xl bg-blue-100 px-5 py-3 font-medium text-navy">{NOTICES[notice]}</p>}
        {!u.verified && (
          <div className="card flex flex-col gap-4 border-blue/30 p-5 sm:flex-row sm:items-center">
            <Mail className="h-6 w-6 shrink-0 text-blue" />
            <p className="flex-1 text-sm text-muted">
              <strong className="text-navy">Potwierdź adres {u.email}.</strong> Kliknij link z maila – wtedy w koncie pojawią się też zamówienia złożone wcześniej bez logowania.
            </p>
            <ActionForm action={resendVerify} submit="Wyślij link ponownie" className="grid gap-2" danger>
              {null}
            </ActionForm>
          </div>
        )}

        <section className="card p-6 sm:p-8">
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-navy">
            <Package className="h-6 w-6 text-blue" /> Zamówienia
          </h2>
          {orders.length === 0 ? (
            <div className="mt-4 rounded-2xl bg-cream/50 p-6 text-center">
              <p className="text-muted">Nie masz jeszcze zamówień.</p>
              <Link href="/#sklep" className="btn-primary mt-4">Przejdź do sklepu</Link>
            </div>
          ) : (
            <ul className="mt-5 grid gap-3">
              {orders.map((o) => (
                <li key={o.number}>
                  <Link href={`/konto/zamowienia/${o.number}`} className="group flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-navy/8 bg-white/60 p-4 transition hover:border-blue/40 hover:bg-white">
                    <span className="min-w-36">
                      <span className="block font-semibold text-navy">{o.number}</span>
                      <span className="text-xs text-muted">{new Date(o.createdAt).toLocaleDateString("pl-PL")}</span>
                    </span>
                    <StatusBadge status={o.liveStatus} />
                    <span className="flex-1 truncate text-sm text-muted">
                      {o.items.length} {o.items.length === 1 ? "produkt" : o.items.length < 5 ? "produkty" : "produktów"} · {o.shipping.name}
                    </span>
                    <span className="font-semibold text-navy">{money(o.total)}</span>
                    <ArrowRight className="h-4 w-4 text-blue transition group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-6 sm:p-8">
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-navy">
            <Settings className="h-6 w-6 text-blue" /> Moje dane
          </h2>
          <p className="mt-1 text-sm text-muted">Uzupełnią się same w formularzu zamówienia.</p>
          <ActionForm action={saveProfile} submit="Zapisz dane" className="mt-5 grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Imię i nazwisko" name="name" defaultValue={u.name} autoComplete="name" required />
              <Field label="Telefon" name="phone" type="tel" defaultValue={u.phone} autoComplete="tel" />
            </div>
            <p className="label mt-2">Adres dostawy (kurier)</p>
            <div className="grid gap-4 sm:grid-cols-[1fr_140px_1fr]">
              <Field label="Ulica i numer" name="street" defaultValue={a.street} autoComplete="street-address" />
              <Field label="Kod" name="postal" defaultValue={a.postal} placeholder="00-000" autoComplete="postal-code" />
              <Field label="Miejscowość" name="city" defaultValue={a.city} autoComplete="address-level2" />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Ulubiony Paczkomat" name="locker" defaultValue={a.locker} placeholder="np. WRO123M" />
              <Field label="Firma (do faktury)" name="company" defaultValue={a.company} autoComplete="organization" />
              <Field label="NIP" name="nip" defaultValue={a.nip} inputMode="numeric" />
            </div>
          </ActionForm>
        </section>
      </div>

      <aside className="space-y-4">
        <div className="card p-6">
          <p className="text-sm text-muted">Zalogowano jako</p>
          <p className="font-display text-xl font-bold text-navy">{u.name}</p>
          <p className="text-sm text-muted">{u.email}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {u.admin && (
              <Link href="/panel" className="btn-primary px-4 py-2 text-sm">Panel sklepu</Link>
            )}
            <form action={logout}>
              <button className="btn-ghost px-4 py-2 text-sm">
                <LogOut className="h-4 w-4" /> Wyloguj
              </button>
            </form>
          </div>
        </div>
        <div className="card p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy">
            <ShieldCheck className="h-5 w-5 text-blue" /> Zmiana hasła
          </h2>
          <ActionForm action={changePassword} submit="Zmień hasło" className="mt-4 grid gap-3">
            <Field label="Obecne hasło" name="current" type="password" autoComplete="current-password" required />
            <Field label="Nowe hasło (min. 8 znaków)" name="password" type="password" autoComplete="new-password" minLength={8} required />
          </ActionForm>
        </div>
        <details className="card p-6 text-sm">
          <summary className="cursor-pointer font-semibold text-navy">Usuń konto</summary>
          <p className="mt-3 text-muted">Usuniemy konto i zapisane dane. Zamówienia zostaną w dokumentacji sklepu (obowiązek księgowy), ale bez powiązania z kontem.</p>
          <ActionForm action={deleteAccount} submit="Usuń konto na zawsze" className="mt-4 grid gap-3" danger>
            <Field label="Potwierdź hasłem" name="password" type="password" autoComplete="current-password" required />
          </ActionForm>
        </details>
      </aside>
    </div>
  );
}
