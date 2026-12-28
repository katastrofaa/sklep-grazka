import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Search } from "lucide-react";
import { StatusBadge } from "@/components/order-details";
import { PageHero } from "@/components/page-hero";
import { requireAdmin } from "@/lib/auth";
import { money } from "@/lib/checkout";
import { STATUS, STATUSES } from "@/lib/order-status";
import { countByStatus, listOrders } from "@/lib/orders";

export const metadata: Metadata = { title: "Panel sklepu", robots: { index: false } };

export default function PanelPage({ searchParams }: PageProps<"/panel">) {
  return (
    <>
      <PageHero title="Panel sklepu" lead="Zamówienia ze sklepu internetowego: statusy, numery przesyłek i powiadomienia dla klientów." crumbs={[{ href: "/panel", label: "Panel" }]} />
      <section className="container-x">
        <Suspense fallback={<div className="card h-96 animate-pulse" />}>
          <Orders searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}

async function Orders({ searchParams }: { searchParams: PageProps<"/panel">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "";
  const q = typeof sp.q === "string" ? sp.q.slice(0, 60) : "";
  const counts = await countByStatus();
  const orders = await listOrders({ status, q });
  const chip = (s: string, label: string, n?: number) => (
    <Link key={s} href={s ? `/panel?status=${s}` : "/panel"} className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${status === s ? "bg-navy text-cream-50" : "bg-white/70 text-navy ring-1 ring-navy/10 hover:bg-white"}`}>
      {label} {n ? <span className={`rounded-full px-2 text-xs ${status === s ? "bg-cream text-navy" : "bg-cream"}`}>{n}</span> : null}
    </Link>
  );
  return (
    <>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {chip("", "Wszystkie")}
          {STATUSES.map((s) => chip(s, STATUS[s].label, counts[s]))}
        </div>
        <form className="relative lg:w-80">
          {status && <input type="hidden" name="status" value={status} />}
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={q} placeholder="Numer, e-mail, nazwisko…" className="field rounded-full pl-11" aria-label="Szukaj zamówienia" />
        </form>
      </div>
      <div className="card mt-6 overflow-hidden">
        {orders.length === 0 ? (
          <p className="p-10 text-center text-muted">Brak zamówień.</p>
        ) : (
          <ul className="divide-y divide-navy/8">
            {orders.map((o) => (
              <li key={o.number}>
                <Link href={`/panel/${o.number}`} className="group grid items-center gap-x-6 gap-y-1 px-5 py-4 transition hover:bg-white sm:grid-cols-[170px_150px_1fr_110px_20px]">
                  <span>
                    <span className="block font-semibold text-navy">{o.number}</span>
                    <span className="text-xs text-muted">{new Date(o.createdAt).toLocaleString("pl-PL", { timeZone: "Europe/Warsaw", dateStyle: "short", timeStyle: "short" })}</span>
                  </span>
                  <StatusBadge status={o.liveStatus} />
                  <span className="truncate text-sm text-muted">
                    <span className="text-navy">{o.customer.name}</span> · {o.shipping.name}
                    {o.tracking ? ` · ${o.tracking}` : ""}
                  </span>
                  <span className="font-semibold text-navy sm:text-right">{money(o.total)}</span>
                  <ArrowRight className="hidden h-4 w-4 text-blue transition group-hover:translate-x-1 sm:block" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
