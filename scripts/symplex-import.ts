/**
 * Reczny import kartoteki towarow z Small Business (bez programu synchronizacji):
 *   npm run symplex:import            (czyta data/symplex/in/towary.csv)
 *   npm run symplex:import -- plik.csv
 * Zapisuje katalog do bazy sklepu: Turso (TURSO_DATABASE_URL z .env.local) albo lokalny plik data/sklep.db.
 * Strona pokaze nowe ceny po restarcie serwera; program synchronizacji (POST /api/symplex/products) odswieza od razu.
 */
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createClient } from "@libsql/client";
import { parseTowary, type Extra } from "../lib/symplex/towary.ts";

const file = process.argv[2] ?? "data/symplex/in/towary.csv";
if (!existsSync(file)) {
  console.error(`Brak pliku ${file} - wyeksportuj kartotekę towarów z Small Business do CSV.`);
  process.exit(1);
}
const extra: Extra = existsSync("data/symplex/opisy.json") ? JSON.parse(readFileSync("data/symplex/opisy.json", "utf8")) : {};
try {
  const list = parseTowary(readFileSync(file), extra);
  const url = process.env.TURSO_DATABASE_URL;
  if (!url) mkdirSync("data", { recursive: true });
  const db = createClient(url ? { url, authToken: process.env.TURSO_AUTH_TOKEN } : { url: "file:data/sklep.db" });
  await db.execute("CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL)");
  await db.execute({
    sql: "INSERT INTO kv (key, value, updated_at) VALUES ('products', ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at",
    args: [JSON.stringify(list), new Date().toISOString()],
  });
  console.log(`Zaimportowano ${list.length} towarów do ${url ? "Turso" : "data/sklep.db"} (bez stanu: ${list.filter((p) => !p.stock).length}).`);
} catch (e) {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
}
