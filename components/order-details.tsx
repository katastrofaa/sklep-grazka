import { Check, ExternalLink, MapPin, Package, Phone, Receipt, Truck, X } from "lucide-react";
import { Suspense } from "react";
import { money } from "@/lib/checkout";
import { STATUS, steps } from "@/lib/order-status";
import type { OrderEvent, OrderRecord } from "@/lib/orders";
import { site, tel } from "@/lib/site";
import { trackInpost, trackingUrl } from "@/lib/tracking";

const when = (iso: string) => new Date(iso).toLocaleString("pl-PL", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Warsaw" });

export function StatusBadge({ status }: { status: OrderRecord["liveStatus"] }) {
  const tone =
    status === "anulowane" ? "bg-navy/10 text-navy/70" : status === "dostarczone" ? "bg-navy text-cream-50" : status === "nowe" ? "bg-cream text-navy" : "bg-blue-100 text-blue-600";
  return <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold tracking-wide uppercase ${tone}`}>{STATUS[status].label}</span>;
}

/** Os czasu: kroki zalezne od dostawy, z data kazdego osiagnietego kroku. */
function Timeline({ o, events }: { o: OrderRecord; events: OrderEvent[] }) {
  if (o.liveStatus === "anulowane")
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-navy/5 p-4 text-navy">
        <X className="h-5 w-5" /> {STATUS.anulowane.text}
      </div>
    );
  const list = steps(o.shipping.id);
  const at = list.indexOf(o.liveStatus);
  return (
    <ol className="grid gap-0 sm:grid-cols-4">
      {list.map((s, i) => {
        const done = i <= at;
        const ev = [...events].reverse().find((e) => e.status === s);
        return (
          <li key={s} className="relative flex gap-3 pb-6 sm:block sm:pb-0">
            {i < list.length - 1 && <span className={`absolute top-8 left-[15px] h-full w-0.5 sm:top-[15px] sm:left-8 sm:h-0.5 sm:w-full ${i < at ? "bg-blue" : "bg-navy/10"}`} />}
            <span className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 ${done ? "border-blue bg-blue text-white" : "border-navy/15 bg-cream-50 text-navy/30"} ${i === at ? "ring-4 ring-blue/20" : ""}`}>
              {done ? <Check className="h-4 w-4" strokeWidth={3} /> : <span className="h-2 w-2 rounded-full bg-current" />}
            </span>
            <span className="sm:mt-3 sm:block sm:pr-4">
              <span className={`block font-semibold ${done ? "text-navy" : "text-navy/40"}`}>{STATUS[s].label}</span>
              {ev && <span className="block text-xs text-muted">{when(ev.at)}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

async function LiveTracking({ carrier, number }: { carrier: string | null; number: string }) {
  const t = carrier === "inpost" ? await trackInpost(number) : null;
  if (!t || t.events.length === 0)
    return <p className="text-sm text-muted">Szczegóły pojawią się, gdy przewoźnik zeskanuje paczkę. Możesz też sprawdzić je bezpośrednio u przewoźnika.</p>;
  return (
    <ol className="space-y-3">
      {t.events.slice(0, 8).map((e, i) => (
        <li key={i} className="flex gap-3 text-sm">
          <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${i === 0 ? "bg-blue ring-4 ring-blue/20" : "bg-navy/20"}`} />
          <span>
            <span className={`block ${i === 0 ? "font-semibold text-navy" : "text-navy/80"}`}>{e.title}</span>
            <span className="text-xs text-muted">{when(e.at)}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

export function OrderDetails({ o, events }: { o: OrderRecord; events: OrderEvent[] }) {
  const notes = events.filter((e) => e.note);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        <section className="card p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-muted">Złożone {when(o.createdAt)}</p>
              <h2 className="font-display text-2xl font-bold text-navy">{o.number}</h2>
            </div>
            <StatusBadge status={o.liveStatus} />
          </div>
          <p className="mt-2 text-muted">{STATUS[o.liveStatus].text}</p>
          <div className="mt-8">
            <Timeline o={o} events={events} />
          </div>
          {notes.length > 0 && (
            <ul className="mt-6 space-y-2 border-t border-navy/8 pt-4 text-sm">
              {notes.map((e, i) => (
                <li key={i} className="text-muted">
                  <span className="font-semibold text-navy">{when(e.at)}:</span> {e.note}
                </li>
              ))}
            </ul>
          )}
        </section>

        {o.tracking && (
          <section className="card p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold text-navy">
                <Truck className="h-5 w-5 text-blue" /> Śledzenie przesyłki
              </h2>
              <a href={trackingUrl(o.carrier, o.tracking)} target="_blank" rel="noopener" className="btn-ghost px-4 py-2 text-sm">
                {o.carrier === "dpd" ? "DPD" : "InPost"} <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
            <p className="mt-1 text-sm text-muted">
              Numer przesyłki: <span className="font-mono font-semibold text-navy">{o.tracking}</span>
            </p>
            <div className="mt-5">
              <Suspense fallback={<div className="h-24 animate-pulse rounded-2xl bg-cream/60" />}>
                <LiveTracking carrier={o.carrier} number={o.tracking} />
              </Suspense>
            </div>
          </section>
        )}

        <section className="card p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-navy">Produkty</h2>
          <ul className="mt-4 divide-y divide-navy/8">
            {o.items.map((i) => (
              <li key={i.sku} className="flex justify-between gap-4 py-3 text-sm">
                <span className="text-navy">
                  {i.name} <span className="text-muted">× {i.qty}</span>
                </span>
                <span className="font-semibold whitespace-nowrap">{money(i.total)}</span>
              </li>
            ))}
            <li className="flex justify-between py-3 text-sm text-muted">
              <span>{o.shipping.name}</span>
              <span>{money(o.shipping.price)}</span>
            </li>
            {o.payment.fee > 0 && (
              <li className="flex justify-between py-3 text-sm text-muted">
                <span>{o.payment.name}</span>
                <span>{money(o.payment.fee)}</span>
              </li>
            )}
            <li className="flex items-baseline justify-between pt-4">
              <span className="font-semibold text-navy">Razem</span>
              <span className="font-display text-2xl font-bold text-navy">{money(o.total)}</span>
            </li>
          </ul>
        </section>
      </div>

      <aside className="space-y-4">
        <div className="card p-6 text-sm">
          <h3 className="flex items-center gap-2 font-semibold text-navy">
            <Package className="h-4 w-4 text-blue" /> Dostawa
          </h3>
          <p className="mt-2 text-muted">
            {o.shipping.name}
            <br />
            {o.locker ? `Paczkomat ${o.locker}` : o.address ? `${o.address.street}, ${o.address.postal} ${o.address.city}` : `${site.address.street}, ${site.address.city}`}
          </p>
          <h3 className="mt-5 flex items-center gap-2 font-semibold text-navy">
            <Receipt className="h-4 w-4 text-blue" /> Płatność i dokument
          </h3>
          <p className="mt-2 text-muted">
            {o.payment.name}
            <br />
            {o.invoice ? `Faktura VAT: ${o.invoice.company}, NIP ${o.invoice.nip}` : "Paragon"}
          </p>
          <h3 className="mt-5 flex items-center gap-2 font-semibold text-navy">
            <MapPin className="h-4 w-4 text-blue" /> Odbiorca
          </h3>
          <p className="mt-2 text-muted">
            {o.customer.name}
            <br />
            {o.customer.phone}
          </p>
        </div>
        <div className="card p-6 text-sm">
          <p className="font-semibold text-navy">Pytanie o zamówienie?</p>
          <p className="mt-1 text-muted">Podaj numer {o.number}.</p>
          <a href={tel(site.phones[0])} className="mt-3 flex items-center gap-2 font-semibold text-blue">
            <Phone className="h-4 w-4" /> {site.phones[0]}
          </a>
        </div>
      </aside>
    </div>
  );
}
