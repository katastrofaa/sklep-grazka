import "server-only";
import { dataPath } from "@/lib/data-dir";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife, cacheTag } from "next/cache";
import { sampleProducts, type Product } from "./products";
import type { Extra } from "./symplex/towary";

/**
 * Katalog czytany z data/products.json w czasie dzialania sklepu (nie przy budowaniu),
 * wiec synchronizacja z Small Business zmienia ceny i stany bez przebudowy strony.
 */
const FILE = dataPath("products.json");
const EXTRA = dataPath("symplex", "opisy.json");
export const CATALOG_TAG = "catalog";

/** Towary zapisane z Small Business (pusta lista = jeszcze nie bylo synchronizacji). */
export async function readSaved(): Promise<Product[]> {
  return JSON.parse(await readFile(FILE, "utf8").catch(() => "[]")) as Product[];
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
  return JSON.parse(await readFile(EXTRA, "utf8").catch(() => "{}")) as Extra;
}

/** Zapis atomowy: najpierw plik tymczasowy, potem podmiana - sklep nigdy nie czyta polowy pliku. */
export async function saveCatalog(list: Product[]) {
  await mkdir(path.dirname(FILE), { recursive: true });
  const tmp = FILE + ".tmp";
  await writeFile(tmp, JSON.stringify(list, null, 2));
  await rename(tmp, FILE);
}
