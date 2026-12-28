/**
 * Parser eksportu kartoteki towarow z Symplex Small Business (CSV, separator ;, UTF-8 albo Windows-1250).
 * Wspolny dla `npm run symplex:import` (Node uruchamia ten plik bez kompilacji) i dla POST /api/symplex/products.
 * Bez importow wartosci - tylko typy, zeby Node mogl go wczytac bezposrednio.
 */
import type { Product } from "../products";

/** Dane, ktorych nie ma w SB (opisy, zdjecia, kategorie) - plik data/symplex/opisy.json, klucz = kod towaru. */
export type Extra = Record<string, Partial<Pick<Product, "category" | "short" | "description" | "details" | "badge" | "image" | "weight" | "oldPrice" | "producer" | "safety">>>;

/** Nazwy kolumn w eksporcie (wielkosc liter i polskie znaki bez znaczenia). Dopisz, jesli SB nazywa je inaczej. */
const COLUMNS: Record<string, string[]> = {
  sku: ["kod", "symbol", "indeks", "kod towaru"],
  name: ["nazwa", "nazwa towaru"],
  price: ["cena brutto", "brutto", "cena detaliczna brutto", "cena"],
  vat: ["vat", "stawka vat", "stawka"],
  stock: ["stan", "ilosc", "stan magazynowy"],
  unit: ["jm", "j.m.", "jednostka"],
  ean: ["ean", "kod kreskowy"],
  category: ["grupa", "kategoria", "grupa towarowa"],
  weight: ["waga", "masa"],
  producer: ["producent", "dostawca"],
};
const CATEGORIES = ["porcelana", "posciele", "obrusy", "agd", "chemia", "dom-i-ogrod"];

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").trim();
const slugify = (s: string) => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const num = (s: unknown) => Number(String(s ?? "").replace(/\s/g, "").replace(",", "."));

function rows(text: string) {
  const out: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ";") {
      row.push(cell);
      cell = "";
    } else if (c === "\n") {
      row.push(cell.replace(/\r$/, ""));
      out.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  if (cell || row.length) {
    row.push(cell);
    out.push(row);
  }
  return out.filter((r) => r.some((x) => x.trim()));
}

/** SB czesto zapisuje w Windows-1250: gdy UTF-8 daje znaki zastepcze, dekodujemy jako cp1250. */
export function decode(raw: Uint8Array) {
  let text = new TextDecoder("utf-8").decode(raw);
  if (text.includes("\uFFFD")) text = new TextDecoder("windows-1250").decode(raw);
  return text.replace(/^\uFEFF/, "");
}

export function parseTowary(raw: Uint8Array, extra: Extra = {}): Product[] {
  const [head, ...body] = rows(decode(raw));
  if (!head) throw new Error("Pusty plik eksportu.");
  const idx: Record<string, number> = {};
  for (const [k, names] of Object.entries(COLUMNS)) idx[k] = head.findIndex((h) => names.includes(norm(h)));
  for (const k of ["sku", "name", "price"]) if (idx[k] < 0) throw new Error(`Brak kolumny "${k}". Nagłówki w pliku: ${head.join(" | ")}`);
  const col = (r: string[], k: string) => (idx[k] >= 0 ? (r[idx[k]] ?? "").trim() : "");

  const seen = new Set<string>();
  const products: Product[] = [];
  for (const r of body) {
    const sku = col(r, "sku");
    const name = col(r, "name");
    const price = Math.round(num(col(r, "price")) * 100);
    if (!sku || !name || !(price > 0)) continue;
    const e = extra[sku] ?? {};
    const vat = num(col(r, "vat")) || 23;
    const group = slugify(col(r, "category"));
    let slug = slugify(name) || slugify(sku);
    while (seen.has(slug)) slug += "-" + slugify(sku);
    seen.add(slug);
    products.push({
      sku,
      slug,
      name,
      category: e.category ?? (CATEGORIES.includes(group) ? group : "dom-i-ogrod"),
      price,
      oldPrice: e.oldPrice,
      vat: ([23, 8, 5, 0] as const).find((v) => v === vat) ?? 23,
      unit: col(r, "unit") || "szt.",
      stock: Math.max(0, Math.floor(num(col(r, "stock")) || 0)),
      ean: col(r, "ean") || undefined,
      short: e.short ?? "",
      description: e.description ?? name,
      details: e.details,
      badge: e.badge,
      image: e.image,
      weight: num(col(r, "weight")) || e.weight || 1,
      producer: col(r, "producer") || e.producer,
      safety: e.safety,
    });
  }
  return products;
}
