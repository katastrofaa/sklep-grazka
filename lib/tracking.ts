import "server-only";
import { cacheLife } from "next/cache";

/**
 * Sledzenie przesylek InPost przez publiczne API ShipX (bez klucza).
 * Wynik trzymany w pamieci podrecznej 10 minut, zeby nie odpytywac InPost przy kazdym odswiezeniu.
 */
export type TrackEvent = { at: string; title: string; text?: string };
export type Tracking = { number: string; status: string; title: string; events: TrackEvent[]; url: string } | null;

const API = "https://api-shipx-pl.easypack24.net/v1";

export const trackingUrl = (carrier: string | null, number: string) =>
  carrier === "dpd" ? `https://tracktrace.dpd.com.pl/parcelDetails?typ=1&p1=${encodeURIComponent(number)}` : `https://inpost.pl/sledzenie-przesylek?number=${encodeURIComponent(number)}`;

async function statusNames(): Promise<Record<string, { title: string; text?: string }>> {
  "use cache";
  cacheLife("days");
  const res = await fetch(`${API}/statuses?lang=pl_PL`, { signal: AbortSignal.timeout(8000) }).catch(() => null);
  if (!res?.ok) return {};
  const j = (await res.json()) as { items?: { name: string; title: string; description?: string }[] };
  return Object.fromEntries((j.items ?? []).map((i) => [i.name, { title: i.title.replace(/\.$/, ""), text: i.description }]));
}

export async function trackInpost(number: string): Promise<Tracking> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 600, expire: 3600 });
  if (!/^[A-Za-z0-9]{8,32}$/.test(number)) return null;
  const res = await fetch(`${API}/tracking/${number}`, { signal: AbortSignal.timeout(8000) }).catch(() => null);
  if (!res?.ok) return null;
  const j = (await res.json()) as { status?: string; tracking_details?: { status: string; datetime: string }[] };
  const names = await statusNames();
  const name = (s: string) => names[s] ?? { title: s.replace(/_/g, " ") };
  return {
    number,
    status: j.status ?? "",
    title: name(j.status ?? "").title,
    events: (j.tracking_details ?? []).map((e) => ({ at: e.datetime, ...name(e.status) })),
    url: trackingUrl("inpost", number),
  };
}
