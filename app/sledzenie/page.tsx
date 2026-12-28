import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm, Field } from "@/components/action-form";
import { PageHero } from "@/components/page-hero";
import { trackGuest } from "../konto/actions";

export const metadata: Metadata = {
  title: "Śledzenie zamówienia",
  description: "Sprawdź status zamówienia ze sklepu Grażka i śledź paczkę InPost – wystarczy numer zamówienia i adres e-mail.",
  alternates: { canonical: "/sledzenie" },
};

export default function TrackPage() {
  return (
    <>
      <PageHero title="Śledzenie zamówienia" lead="Podaj numer zamówienia (np. GR-261228-AB12) i adres e-mail użyty przy zakupie." crumbs={[{ href: "/sledzenie", label: "Śledzenie" }]} />
      <section className="container-x grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="card max-w-xl p-6 sm:p-8">
          <ActionForm action={trackGuest} submit="Sprawdź status">
            <Field label="Numer zamówienia" name="number" placeholder="GR-RRMMDD-XXXX" required className="field uppercase" />
            <Field label="E-mail z zamówienia" name="email" type="email" autoComplete="email" required />
          </ActionForm>
        </div>
        <div className="card h-fit p-6 text-sm text-muted">
          <p className="font-display text-lg font-bold text-navy">Masz konto?</p>
          <p className="mt-2">Wszystkie zamówienia i paczki zobaczysz po <Link href="/konto/logowanie" className="text-blue underline">zalogowaniu</Link>.</p>
        </div>
      </section>
    </>
  );
}
