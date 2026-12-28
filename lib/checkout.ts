/** Dostawa, platnosci i liczenie zamowienia - wspolne dla przegladarki i serwera (serwer zawsze liczy od nowa). */
import type { Product } from "./products";

export const FREE_SHIPPING_FROM = 29900;

export type ShippingId = "odbior" | "paczkomat" | "kurier";
export type PaymentId = "pobranie" | "gotowka" | "online";

export const shipping: { id: ShippingId; name: string; note: string; price: number; free: boolean; maxKg: number }[] = [
  { id: "odbior", name: "Odbiór osobisty w sklepie", note: "ul. Prądzyńskiego 26c – zwykle w 1 dzień roboczy", price: 0, free: true, maxKg: 999 },
  { id: "paczkomat", name: "InPost Paczkomat 24/7", note: "Dostawa w 1–2 dni robocze", price: 1699, free: true, maxKg: 25 },
  { id: "kurier", name: "Kurier (InPost / DPD)", note: "Dostawa pod drzwi w 1–2 dni robocze", price: 1999, free: true, maxKg: 30 },
];

export const payments: { id: PaymentId; name: string; note: string; fee: number; only?: ShippingId[]; soon?: boolean }[] = [
  { id: "pobranie", name: "Za pobraniem", note: "Płatność kurierowi przy odbiorze", fee: 500, only: ["kurier"] },
  { id: "gotowka", name: "Gotówką lub kartą w sklepie", note: "Przy odbiorze osobistym", fee: 0, only: ["odbior"] },
  { id: "online", name: "BLIK / karta / szybki przelew", note: "Wkrótce – po podpięciu bramki płatności", fee: 0, soon: true },
];

/** Pierwsza dostepna platnosc dla danej dostawy (brak = tej dostawy nie da sie jeszcze wybrac). */
export const firstPayment = (ship: ShippingId) => payments.find((p) => !p.soon && (!p.only || p.only.includes(ship)));

export type Line = { sku: string; qty: number };

export const money = (gr: number) =>
  (gr / 100).toLocaleString("pl-PL", { style: "currency", currency: "PLN", minimumFractionDigits: 2 });

/** Liczy koszyk z cennika (nie ufa cenom z przegladarki). */
export function price(lines: Line[], ship: ShippingId, pay: PaymentId, find: (sku: string) => Product | undefined) {
  const items = lines
    .map((l) => ({ line: l, p: find(l.sku) }))
    .filter((x) => x.p && x.p.stock > 0 && x.line.qty > 0)
    .map(({ line, p }) => {
      const qty = Math.min(Math.max(1, Math.floor(line.qty)), Math.max(1, p!.stock));
      return { sku: p!.sku, name: p!.name, unit: p!.unit, vat: p!.vat, price: p!.price, qty, total: p!.price * qty, weight: p!.weight * qty };
    });
  const subtotal = items.reduce((s, i) => s + i.total, 0);
  const kg = items.reduce((s, i) => s + i.weight, 0);
  const method = shipping.find((s) => s.id === ship) ?? shipping[0];
  const delivery = method.free && subtotal >= FREE_SHIPPING_FROM ? 0 : method.price;
  const payment = payments.find((p) => p.id === pay) ?? payments[0];
  const fee = payment.fee;
  return { items, subtotal, delivery, fee, total: subtotal + delivery + fee, kg, method, payment, tooHeavy: kg > method.maxKg };
}
