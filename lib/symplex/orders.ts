import "server-only";
import { DATA_DIR } from "../data-dir";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { insertOrder } from "../orders";

/**
 * Zamowienie zapisane przez sklep. Trafia do bazy (data/sklep.db) oraz do kolejki
 * data/symplex/out/ w formacie CSV + XML, ktory odbiera Small Business (patrz README.md (sekcja Symplex)):
 * - recznie: import pliku w SB albo przepisanie jako "Zamowienie od odbiorcy",
 * - automatycznie: program synchronizacji (scripts/windows) albo integrator (np. Sellasist) przez API /api/symplex/orders.
 */
export type StoredOrder = {
  number: string;
  createdAt: string;
  status: "nowe";
  customer: { name: string; email: string; phone: string };
  address?: { street: string; postal: string; city: string };
  locker?: string;
  invoice?: { company: string; nip: string; street: string; postal: string; city: string };
  shipping: { id: string; name: string; price: number };
  payment: { id: string; name: string; fee: number };
  items: { sku: string; name: string; unit: string; vat: number; price: number; qty: number; total: number }[];
  subtotal: number;
  total: number;
  note?: string;
};

const DATA = DATA_DIR;
const csvCell = (v: string | number) => {
  const s = String(v);
  return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const xml = (v: string | number) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const zl = (gr: number) => (gr / 100).toFixed(2).replace(".", ",");
/** Cena netto z brutto (SB liczy od brutto lub netto - zalezy od ustawien kartoteki; wysylamy oba). */
const net = (gr: number, vat: number) => Math.round(gr / (1 + vat / 100));

export function orderCsv(o: StoredOrder) {
  const head = ["numer", "data", "kod_towaru", "nazwa", "jm", "ilosc", "cena_brutto", "cena_netto", "vat", "wartosc_brutto", "odbiorca", "nip", "email", "telefon", "dostawa", "platnosc"];
  const buyer = o.invoice ? o.invoice.company : o.customer.name;
  const rows = o.items.map((i) => [o.number, o.createdAt.slice(0, 10), i.sku, i.name, i.unit, i.qty, zl(i.price), zl(net(i.price, i.vat)), i.vat, zl(i.total), buyer, o.invoice?.nip ?? "", o.customer.email, o.customer.phone, o.shipping.name, o.payment.name]);
  // koszt dostawy i oplata za pobranie jako osobne pozycje (uslugi w kartotece SB: DOSTAWA, POBRANIE)
  if (o.shipping.price > 0) rows.push([o.number, o.createdAt.slice(0, 10), "DOSTAWA", o.shipping.name, "usł.", 1, zl(o.shipping.price), zl(net(o.shipping.price, 23)), 23, zl(o.shipping.price), buyer, o.invoice?.nip ?? "", o.customer.email, o.customer.phone, o.shipping.name, o.payment.name]);
  if (o.payment.fee > 0) rows.push([o.number, o.createdAt.slice(0, 10), "POBRANIE", "Opłata za pobranie", "usł.", 1, zl(o.payment.fee), zl(net(o.payment.fee, 23)), 23, zl(o.payment.fee), buyer, o.invoice?.nip ?? "", o.customer.email, o.customer.phone, o.shipping.name, o.payment.name]);
  return "\uFEFF" + [head, ...rows].map((r) => r.map(csvCell).join(";")).join("\r\n") + "\r\n";
}

export function orderXml(o: StoredOrder) {
  const adr = o.invoice ?? (o.address ? { company: o.customer.name, nip: "", ...o.address } : null);
  const lines = o.items
    .map((i) => `    <pozycja kod="${xml(i.sku)}" nazwa="${xml(i.name)}" jm="${xml(i.unit)}" ilosc="${i.qty}" cena_brutto="${zl(i.price)}" vat="${i.vat}" />`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<zamowienie numer="${xml(o.number)}" data="${o.createdAt}" zrodlo="sklepgrazka-wroclaw.pl">
  <klient nazwa="${xml(o.customer.name)}" email="${xml(o.customer.email)}" telefon="${xml(o.customer.phone)}" />
  ${adr ? `<nabywca nazwa="${xml(adr.company)}" nip="${xml(adr.nip)}" ulica="${xml(adr.street)}" kod="${xml(adr.postal)}" miasto="${xml(adr.city)}" faktura="${o.invoice ? "tak" : "nie"}" />` : ""}
  <dostawa sposob="${xml(o.shipping.id)}" nazwa="${xml(o.shipping.name)}" koszt="${zl(o.shipping.price)}"${o.locker ? ` paczkomat="${xml(o.locker)}"` : ""}${o.address ? ` ulica="${xml(o.address.street)}" kod="${xml(o.address.postal)}" miasto="${xml(o.address.city)}"` : ""} />
  <platnosc sposob="${xml(o.payment.id)}" nazwa="${xml(o.payment.name)}" oplata="${zl(o.payment.fee)}" />
  <pozycje>
${lines}
  </pozycje>
  <razem brutto="${zl(o.total)}" />${o.note ? `\n  <uwagi>${xml(o.note)}</uwagi>` : ""}
</zamowienie>
`;
}

/** Zapis zamowienia: baza (konto, sledzenie, panel) + pliki CSV/XML dla Small Business. */
export async function saveOrder(o: StoredOrder, userId: string | null = null) {
  insertOrder(o, userId);
  await mkdir(path.join(DATA, "symplex", "out"), { recursive: true });
  await writeFile(path.join(DATA, "symplex", "out", o.number + ".csv"), orderCsv(o));
  await writeFile(path.join(DATA, "symplex", "out", o.number + ".xml"), orderXml(o));
}

/** Numer zamowienia: GR-RRMMDD-XXXX (czytelny przez telefon). */
export function orderNumber(now = new Date()) {
  const d = now.toISOString().slice(2, 10).replace(/-/g, "");
  const r = Math.floor(Math.random() * 36 ** 4).toString(36).toUpperCase().padStart(4, "0");
  return `GR-${d}-${r}`;
}
