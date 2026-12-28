import "server-only";
import { money } from "./checkout";
import { layout, sendMail, siteUrl } from "./mail";
import { STATUS, type OrderStatus } from "./order-status";
import type { StoredOrder } from "./symplex/orders";
import { trackingUrl } from "./tracking";
import { guestPath } from "./guest-link";

const orderLink = (o: StoredOrder, hasAccount: boolean) => (hasAccount ? `${siteUrl()}/konto/zamowienia/${o.number}` : siteUrl() + guestPath(o.number));

/** Potwierdzenie przyjecia zamowienia. Bledy wysylki nie blokuja zamowienia. */
export async function mailOrderPlaced(o: StoredOrder, hasAccount: boolean) {
  const lines = [
    `Dziękujemy za zakupy! Przyjęliśmy zamówienie ${o.number} z dnia ${new Date(o.createdAt).toLocaleDateString("pl-PL")}.`,
    ...o.items.map((i) => `• ${i.name} × ${i.qty} – ${money(i.total)}`),
    `Dostawa: ${o.shipping.name} – ${money(o.shipping.price)}${o.payment.fee ? ` · ${o.payment.name}: ${money(o.payment.fee)}` : ""}`,
    `Do zapłaty: ${money(o.total)} (${o.payment.name}).`,
    o.locker ? `Paczkomat: ${o.locker}` : o.address ? `Adres dostawy: ${o.address.street}, ${o.address.postal} ${o.address.city}` : "Odbiór osobisty w sklepie – damy znać, gdy zamówienie będzie gotowe.",
    o.invoice ? `Faktura na: ${o.invoice.company}, NIP ${o.invoice.nip}` : "Do zamówienia dołączymy paragon.",
    hasAccount ? "Status zamówienia sprawdzisz w swoim koncie." : "Status sprawdzisz pod przyciskiem poniżej albo na stronie Śledzenie zamówienia (numer zamówienia + ten adres e-mail).",
  ];
  const { text, html } = layout({ title: `Zamówienie ${o.number} przyjęte`, lines, button: { label: "Sprawdź status", href: orderLink(o, hasAccount) } });
  await sendMail({ to: o.customer.email, subject: `Zamówienie ${o.number} – Sklep Grażka`, text, html }).catch((e) => console.error("mail zamowienia:", e));
}

/** Powiadomienie o zmianie statusu (tylko statusy z polem `mail`). */
export async function mailStatus(o: StoredOrder, status: OrderStatus, extra: { carrier: string | null; tracking: string | null; note?: string; hasAccount: boolean }) {
  const s = STATUS[status];
  if (!s.mail) return;
  const lines = [`Zamówienie ${o.number}: ${s.text}`];
  if (status === "wyslane" && extra.tracking) lines.push(`Numer przesyłki: ${extra.tracking}. Paczkę możesz śledzić u przewoźnika lub na naszej stronie.`);
  if (status === "gotowe_do_odbioru") lines.push("Zapraszamy: pn–pt 10:00–18:00, sob. 9:00–14:00. Podaj numer zamówienia przy kasie.");
  if (extra.note) lines.push(extra.note);
  const button =
    status === "wyslane" && extra.tracking ? { label: "Śledź przesyłkę", href: trackingUrl(extra.carrier, extra.tracking) } : { label: "Zobacz zamówienie", href: orderLink(o, extra.hasAccount) };
  const { text, html } = layout({ title: s.mail, lines, button });
  await sendMail({ to: o.customer.email, subject: `${s.mail} – ${o.number}`, text, html }).catch((e) => console.error("mail statusu:", e));
}
