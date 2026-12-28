/**
 * Reczny import kartoteki towarow z Small Business (bez programu synchronizacji):
 *   npm run symplex:import            (czyta data/symplex/in/towary.csv)
 *   npm run symplex:import -- plik.csv
 * Node 24 uruchamia ten plik TypeScript bez kompilacji. Po imporcie na dzialajacym sklepie zrestartuj serwer
 * albo uzyj programu synchronizacji (POST /api/symplex/products), ktory odswieza strone od razu.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { parseTowary, type Extra } from "../lib/symplex/towary.ts";

const file = process.argv[2] ?? "data/symplex/in/towary.csv";
if (!existsSync(file)) {
  console.error(`Brak pliku ${file} - wyeksportuj kartotekę towarów z Small Business do CSV.`);
  process.exit(1);
}
const extra: Extra = existsSync("data/symplex/opisy.json") ? JSON.parse(readFileSync("data/symplex/opisy.json", "utf8")) : {};
try {
  const list = parseTowary(readFileSync(file), extra);
  writeFileSync("data/products.json", JSON.stringify(list, null, 2));
  console.log(`Zaimportowano ${list.length} towarów (bez stanu: ${list.filter((p) => !p.stock).length}).`);
} catch (e) {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
}
