import { z } from "zod";
import { price, payments, shipping } from "@/lib/checkout";
import { readCatalog } from "@/lib/catalog";
import { bySku } from "@/lib/products";
import { orderNumber, saveOrder, type StoredOrder } from "@/lib/symplex/orders";
import { currentUser } from "@/lib/auth";
import { mailOrderPlaced } from "@/lib/order-mails";
import { guestPath } from "@/lib/guest-link";

const postal = z.string().trim().regex(/^\d{2}-\d{3}$/, "Kod pocztowy w formacie 00-000");
const Body = z
  .object({
    lines: z.array(z.object({ sku: z.string().max(40), qty: z.number().int().min(1).max(99) })).min(1).max(60),
    customer: z.object({
      name: z.string().trim().min(3).max(80),
      email: z.email().max(120),
      phone: z.string().trim().regex(/^[+\d][\d\s-]{8,16}$/, "Podaj numer telefonu"),
    }),
    shipping: z.enum(["odbior", "paczkomat", "kurier"]),
    payment: z.enum(["pobranie", "gotowka", "online"]),
    address: z.object({ street: z.string().trim().min(3).max(100), postal, city: z.string().trim().min(2).max(60) }).optional(),
    locker: z.string().trim().regex(/^[A-Z]{3}\d{2,3}[A-Z]{0,2}$/i, "Kod paczkomatu, np. WRO123M").optional(),
    invoice: z
      .object({
        company: z.string().trim().min(2).max(120),
        nip: z.string().trim().regex(/^(PL)?\d{10}$/, "NIP: 10 cyfr").transform((v) => v.replace(/^PL/, "")),
        street: z.string().trim().min(3).max(100),
        postal,
        city: z.string().trim().min(2).max(60),
      })
      .optional(),
    note: z.string().trim().max(500).optional(),
    terms: z.literal(true),
  })
  .superRefine((b, ctx) => {
    if (b.shipping === "kurier" && !b.address) ctx.addIssue({ code: "custom", path: ["address"], message: "Podaj adres dostawy" });
    if (b.shipping === "paczkomat" && !b.locker) ctx.addIssue({ code: "custom", path: ["locker"], message: "Podaj paczkomat" });
    const pay = payments.find((p) => p.id === b.payment)!;
    if (pay.soon) ctx.addIssue({ code: "custom", path: ["payment"], message: "Ta płatność jest jeszcze niedostępna" });
    if (pay.only && !pay.only.includes(b.shipping)) ctx.addIssue({ code: "custom", path: ["payment"], message: "Ta płatność nie pasuje do wybranej dostawy" });
  });

/**
 * Limity z jednego adresu IP: 30 prob na minute (poprawianie bledow w formularzu sie nie liczy do zamowien)
 * i 5 zlozonych zamowien na 10 minut.
 */
const hits = new Map<string, number[]>();
function limited(key: string, max: number, windowMs: number, add = true) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (add) list.push(now);
  hits.set(key, list);
  return list.length > max;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited("try:" + ip, 30, 60_000)) return Response.json({ error: "Za dużo prób w krótkim czasie – odczekaj minutę i spróbuj ponownie." }, { status: 429 });
  if (limited("order:" + ip, 5, 600_000, false))
    return Response.json({ error: "Złożono już kilka zamówień w ostatnich minutach. Odczekaj chwilę albo zadzwoń do nas." }, { status: 429 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return Response.json({ error: first?.message ?? "Sprawdź dane formularza.", field: first?.path.join(".") }, { status: 400 });
  }
  const b = parsed.data;
  const catalog = await readCatalog();
  const sum = price(b.lines, b.shipping, b.payment, (sku) => bySku(catalog, sku));
  if (sum.items.length < b.lines.length) {
    const gone = b.lines.filter((l) => !sum.items.some((i) => i.sku === l.sku)).map((l) => bySku(catalog, l.sku)?.name ?? l.sku);
    return Response.json({ error: `Niedostępne: ${gone.join(", ")}. Usuń z koszyka i spróbuj ponownie.` }, { status: 409 });
  }
  if (sum.tooHeavy) return Response.json({ error: "Paczka jest za ciężka dla tej dostawy – wybierz kuriera albo odbiór osobisty." }, { status: 400 });

  const order: StoredOrder = {
    number: orderNumber(),
    createdAt: new Date().toISOString(),
    status: "nowe",
    customer: b.customer,
    address: b.shipping === "kurier" ? b.address : undefined,
    locker: b.shipping === "paczkomat" ? b.locker?.toUpperCase() : undefined,
    invoice: b.invoice,
    shipping: { id: sum.method.id, name: sum.method.name, price: sum.delivery },
    payment: { id: sum.payment.id, name: sum.payment.name, fee: sum.fee },
    items: sum.items.map(({ weight: _w, ...i }) => i),
    subtotal: sum.subtotal,
    total: sum.total,
    note: b.note || undefined,
  };
  const user = await currentUser();
  await saveOrder(order, user?.id ?? null);
  await mailOrderPlaced(order, !!user);
  limited("order:" + ip, 5, 600_000);
  return Response.json({ number: order.number, total: order.total, payment: order.payment.id, track: user ? `/konto/zamowienia/${order.number}` : guestPath(order.number) });
}

export function GET() {
  return Response.json({ shipping, payments });
}
