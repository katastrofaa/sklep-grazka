import Link from "next/link";
import { PageHero } from "@/components/page-hero";

/** Wspolna rama stron logowania, rejestracji i resetu hasla. */
export function AuthShell({ title, lead, children, aside }: { title: string; lead?: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <>
      <PageHero title={title} lead={lead} crumbs={[{ href: "/konto", label: "Konto" }]} />
      <section className="container-x grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="card max-w-xl p-6 sm:p-8">{children}</div>
        <aside className="space-y-3 text-sm text-muted">
          {aside ?? (
            <div className="card p-6">
              <p className="font-display text-lg font-bold text-navy">Po co konto?</p>
              <ul className="mt-3 space-y-2">
                <li>✓ Historia zamówień i ich statusy</li>
                <li>✓ Śledzenie paczek InPost na żywo</li>
                <li>✓ Zapisane dane – szybsze zamówienia</li>
              </ul>
              <p className="mt-4">
                Możesz też kupować bez konta – zamówienie śledzisz wtedy na stronie <Link href="/sledzenie" className="text-blue underline">Śledzenie zamówienia</Link>.
              </p>
            </div>
          )}
        </aside>
      </section>
    </>
  );
}
