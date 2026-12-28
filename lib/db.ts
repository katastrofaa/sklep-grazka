import "server-only";
import { dataPath } from "@/lib/data-dir";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

/**
 * Baza sklepu: plik data/sklep.db (SQLite wbudowany w Node 24 - bez osobnego serwera bazy).
 * Konta, sesje, jednorazowe linki (potwierdzenie e-maila, reset hasla), zamowienia i historia ich statusow.
 * Kopia zapasowa = skopiowanie pliku data/sklep.db (np. raz dziennie cronem).
 */
const FILE = process.env.DB_FILE ?? dataPath("sklep.db");

const g = globalThis as unknown as { __grazkaDb?: DatabaseSync };

function open() {
  mkdirSync(path.dirname(FILE), { recursive: true });
  const db = new DatabaseSync(FILE);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      pass_hash TEXT NOT NULL,
      verified_at INTEGER,
      address TEXT,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      id_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
    CREATE TABLE IF NOT EXISTS tokens (
      hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      kind TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS orders (
      number TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      email TEXT NOT NULL,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      status TEXT NOT NULL,
      total INTEGER NOT NULL,
      data TEXT NOT NULL,
      carrier TEXT,
      tracking TEXT,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS orders_email ON orders(email);
    CREATE INDEX IF NOT EXISTS orders_user ON orders(user_id);
    CREATE INDEX IF NOT EXISTS orders_created ON orders(created_at);
    CREATE TABLE IF NOT EXISTS order_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      number TEXT NOT NULL REFERENCES orders(number) ON DELETE CASCADE,
      at TEXT NOT NULL,
      status TEXT NOT NULL,
      note TEXT
    );
    CREATE INDEX IF NOT EXISTS order_events_number ON order_events(number);
  `);
  return db;
}

/** Jedno polaczenie na proces (w trybie dev przetrwa przeladowania modulow). */
export function db() {
  g.__grazkaDb ??= open();
  return g.__grazkaDb;
}
