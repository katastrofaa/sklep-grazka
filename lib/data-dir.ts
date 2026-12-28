import path from "node:path";

/**
 * Folder na dane sklepu (baza, katalog z Symplex, pliki zamowien, wiadomosci).
 * VPS / lokalnie: ./data. Vercel: dysk jest tylko do odczytu, wiec /tmp - dane NIE sa trwale
 * (znikaja przy kazdym nowym wdrozeniu i uspieniu funkcji). Tylko do testow.
 */
export const DATA_DIR = process.env.DATA_DIR ?? (process.env.VERCEL ? "/tmp/grazka" : path.join(process.cwd(), "data"));
export const dataPath = (...p: string[]) => path.join(DATA_DIR, ...p);
