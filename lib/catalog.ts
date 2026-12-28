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
  return list.length > 0 ? list : sampleProducts;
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
