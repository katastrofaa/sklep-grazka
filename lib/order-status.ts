/** Statusy zamowienia - wspolne dla konta klienta, sledzenia i panelu sklepu. */
export type OrderStatus = "nowe" | "w_realizacji" | "gotowe_do_odbioru" | "wyslane" | "dostarczone" | "anulowane";

export const STATUS: Record<OrderStatus, { label: string; text: string; mail?: string }> = {
  nowe: { label: "Przyjęte", text: "Otrzymaliśmy zamówienie i wkrótce je potwierdzimy." },
  w_realizacji: { label: "W realizacji", text: "Kompletujemy i pakujemy zamówienie.", mail: "Zamówienie jest w realizacji" },
  gotowe_do_odbioru: { label: "Gotowe do odbioru", text: "Zamówienie czeka na odbiór w sklepie przy ul. Prądzyńskiego 26c.", mail: "Zamówienie czeka na odbiór w sklepie" },
  wyslane: { label: "Wysłane", text: "Paczka jest w drodze.", mail: "Zamówienie zostało wysłane" },
  dostarczone: { label: "Dostarczone", text: "Zamówienie zostało odebrane. Dziękujemy!" },
  anulowane: { label: "Anulowane", text: "Zamówienie zostało anulowane.", mail: "Zamówienie zostało anulowane" },
};

export const STATUSES = Object.keys(STATUS) as OrderStatus[];

/** Kolejne kroki na osi czasu (zalezne od sposobu dostawy). */
export function steps(shippingId: string): OrderStatus[] {
  return shippingId === "odbior" ? ["nowe", "w_realizacji", "gotowe_do_odbioru", "dostarczone"] : ["nowe", "w_realizacji", "wyslane", "dostarczone"];
}

export const isStatus = (s: string): s is OrderStatus => s in STATUS;
