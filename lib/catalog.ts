import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { get, run } from "./db";
import { cacheLife, cacheTag } from "next/cache";
import { sampleProducts, type Product } from "./products";
import type { Extra } from "./symplex/towary";

/**
 * Katalog czytany z bazy (tabela kv, klucz "products") w czasie dzialania sklepu (nie przy budowaniu),
 * wiec synchronizacja z Small Business zmienia ceny i stany bez przebudowy strony.
 */
/** Pliki w repo - uzywane, dopoki w bazie nie ma katalogu (np. po recznym imporcie npm run symplex:import). */
const FILE = path.join(process.cwd(), "data", "products.json");
const EXTRA = path.join(process.cwd(), "data", "symplex", "opisy.json");

async function kv<T>(key: string, file: string, empty: string): Promise<T> {
  // bez bazy (np. brak zmiennych Turso przy budowaniu) - plik z repo albo produkty przykladowe
  const row = await get<{ value: string }>("SELECT value FROM kv WHERE key = ?", [key]).catch((e) => {
    console.error("katalog z bazy:", e instanceof Error ? e.message : e);
    return undefined;
  });
  return JSON.parse(row?.value ?? (await readFile(file, "utf8").catch(() => empty))) as T;
}
export const CATALOG_TAG = "catalog";

/** Towary zapisane z Small Business (pusta lista = jeszcze nie bylo synchronizacji). */
export async function readSaved(): Promise<Product[]> {
  return kv<Product[]>("products", FILE, "[]");
}

/** Bez pamieci podrecznej - do liczenia zamowien (zawsze aktualne ceny i stany). */
export async function readCatalog(): Promise<Product[]> {
  const list = await readSaved();
  if (list.length === 0) return sampleProducts;
  // zdjecia dodane pozniej (npm run zdjecia) widac od razu, bez ponownego wgrywania kartoteki
  const extra = await readExtra();
  return list.map((p) => {
    const e = extra[p.sku];
    return e?.image && e.image !== p.image ? { ...p, image: e.image, imageCredit: e.imageCredit } : p;
  });
}

/** Z pamiecia podreczna - do stron. Odswiezana przez revalidateTag(CATALOG_TAG) po synchronizacji. */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("max");
  return readCatalog();
}

export async function getProduct(slug: string) {
  return (await getProducts()).find((p) => p.slug === slug);
}

export async function readExtra(): Promise<Extra> {
  return kv<Extra>("opisy", EXTRA, "{}");
}

/** Zapis calego katalogu jednym zapytaniem - sklep nigdy nie widzi polowy listy. */
export async function saveCatalog(list: Product[]) {
  await run("INSERT INTO kv (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at", ["products", JSON.stringify(list), new Date().toISOString()]);
}

/* ---- Lista produktow ze stronami (katalog ma kilkanascie tysiecy pozycji - nie wysylamy go calego do przegladarki) ---- */

export type SortKey = "polecane" | "tanio" | "drogo" | "nazwa";
export type ProductQuery = { kategoria?: string; q?: string; sort?: SortKey; strona?: number; wszystkie?: boolean; perPage?: number };
export type ProductPage = { items: Product[]; total: number; page: number; pages: number };
export const PER_PAGE = 24;

const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l");
const rank = { Bestseller: 0, Promocja: 1, Nowość: 2 } as const;

// tekst do wyszukiwania liczony raz na wersje katalogu (ta sama tablica z pamieci podrecznej)
const searchText = new WeakMap<Product[], string[]>();
function texts(list: Product[]) {
  let t = searchText.get(list);
  if (!t) searchText.set(list, (t = list.map((p) => fold(`${p.name} ${p.short} ${p.sku} ${p.ean ?? ""}`))));
  return t;
}

/** "Polecane": dostepne, ze zdjeciem, wyroznione, potem wiekszy stan (zwykle towary, ktore dobrze schodza). */
export async function queryProducts({ kategoria, q = "", sort = "polecane", strona = 1, wszystkie = false, perPage = PER_PAGE }: ProductQuery): Promise<ProductPage> {
  const all = await getProducts();
  const t = texts(all);
  const words = fold(q).split(/\s+/).filter(Boolean).slice(0, 8);
  const hits: Product[] = [];
  for (let i = 0; i < all.length; i++) {
    const p = all[i];
    if (kategoria && p.category !== kategoria) continue;
    if (!wszystkie && p.stock <= 0) continue;
    if (words.length && !words.every((w) => t[i].includes(w))) continue;
    hits.push(p);
  }
  const by = (a: Product, b: Product) =>
    sort === "tanio"
      ? a.price - b.price
      : sort === "drogo"
        ? b.price - a.price
        : sort === "nazwa"
          ? a.name.localeCompare(b.name, "pl")
          : Number(b.stock > 0) - Number(a.stock > 0) || Number(!!b.image) - Number(!!a.image) || (a.badge ? rank[a.badge] : 9) - (b.badge ? rank[b.badge] : 9) || Math.min(b.stock, 50) - Math.min(a.stock, 50) || a.name.localeCompare(b.name, "pl");
  hits.sort(by);
  const pages = Math.max(1, Math.ceil(hits.length / perPage));
  const page = Math.min(Math.max(1, Math.floor(strona) || 1), pages);
  return { items: hits.slice((page - 1) * perPage, page * perPage), total: hits.length, page, pages };
}

/** Aktualne dane towarow z koszyka (ceny i stany). */
export async function productsBySku(skus: string[]) {
  const want = new Set(skus);
  return (await getProducts()).filter((p) => want.has(p.sku));
}
