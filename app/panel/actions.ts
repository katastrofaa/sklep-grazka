"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/app/konto/actions";
import { requireAdmin } from "@/lib/auth";
import { mailStatus } from "@/lib/order-mails";
import { STATUSES, type OrderStatus } from "@/lib/order-status";
import { getOrder, updateOrder } from "@/lib/orders";

const Change = z.object({
  number: z.string().regex(/^GR-\d{6}-[A-Z0-9]{4}$/),
  status: z.enum(STATUSES as [OrderStatus, ...OrderStatus[]]),
  carrier: z.enum(["inpost", "dpd", "inny", ""]),
  tracking: z.union([z.literal(""), z.string().trim().regex(/^[A-Za-z0-9]{8,32}$/, "Numer przesyłki: 8–32 litery lub cyfry, bez spacji.")]),
  note: z.string().trim().max(500),
  notify: z.boolean(),
});

/** Panel sklepu: zmiana statusu, numer przesylki, notatka widoczna dla klienta, mail do klienta. */
export async function changeOrder(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const p = Change.safeParse({
    number: f.get("number"),
    status: f.get("status"),
    carrier: f.get("carrier") ?? "",
    tracking: String(f.get("tracking") ?? "").replace(/\s/g, ""),
    note: f.get("note") ?? "",
    notify: f.get("notify") === "on",
  });
  if (!p.success) return { error: p.error.issues[0]?.message ?? "Sprawdź dane." };
  const d = p.data;
  if (d.status === "wyslane" && !d.tracking && !(await getOrder(d.number))?.tracking) return { error: "Przy statusie „Wysłane” wpisz numer przesyłki." };
  const carrier = d.tracking ? d.carrier || "inpost" : null;
  const changed = await updateOrder(d.number, { status: d.status, note: d.note, carrier, tracking: d.tracking || null });
  const o = (await getOrder(d.number))!;
  if (d.notify && (changed || d.note)) await mailStatus(o, d.status, { carrier: o.carrier, tracking: o.tracking, note: d.note, hasAccount: !!o.userId });
  revalidatePath(`/panel/${d.number}`);
  return { ok: changed ? (d.notify ? "Zapisano i wysłano mail do klienta." : "Zapisano.") : "Zapisano (status bez zmian)." };
}
