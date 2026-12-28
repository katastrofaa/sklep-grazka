import path from "node:path";

/**
 * Folder na dane sklepu (baza, katalog z Symplex, pliki zamowien, wiadomosci).
 * VPS / lokalnie: ./data (lokalna baza, podglad maili). Vercel: dysk tylko do odczytu, wiec /tmp - nietrwale;
 * dane sklepu trzyma tam Turso (lib/db.ts).
 */
export const DATA_DIR = process.env.DATA_DIR ?? (process.env.VERCEL ? "/tmp/grazka" : path.join(process.cwd(), "data"));
export const dataPath = (...p: string[]) => path.join(DATA_DIR, ...p);
