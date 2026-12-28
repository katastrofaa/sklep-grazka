import "server-only";
import { mkdirSync } from "node:fs";
import { createClient, type Client, type InValue } from "@libsql/client";
import { dataPath } from "./data-dir";

/**
 * Baza sklepu (libSQL = SQLite):
 * - Vercel / produkcja: Turso (TURSO_DATABASE_URL + TURSO_AUTH_TOKEN) - dane trwale, wspolne dla wszystkich instancji,
 * - lokalnie / VPS bez Turso: plik data/sklep.db.
 * Konta, sesje, jednorazowe linki, zamowienia z historia statusow, katalog z Symplex i wiadomosci z formularza.
 */
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    pass_hash TEXT NOT NULL,
    verified_at INTEGER,
    address TEXT,
    created_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    id_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id)`,
  `CREATE TABLE IF NOT EXISTS tokens (
    hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    kind TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    number TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    email TEXT NOT NULL,
    user_id TEXT,
    status TEXT NOT NULL,
    total INTEGER NOT NULL,
    data TEXT NOT NULL,
    carrier TEXT,
    tracking TEXT,
    updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS orders_email ON orders(email)`,
  `CREATE INDEX IF NOT EXISTS orders_user ON orders(user_id)`,
  `CREATE INDEX IF NOT EXISTS orders_created ON orders(created_at)`,
  `CREATE TABLE IF NOT EXISTS order_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    number TEXT NOT NULL,
    at TEXT NOT NULL,
    status TEXT NOT NULL,
    note TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS order_events_number ON order_events(number)`,
  /** Katalog z Small Business i opisy (klucz -> JSON). */
  `CREATE TABLE IF NOT EXISTS kv (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    at TEXT NOT NULL,
    data TEXT NOT NULL
  )`,
];

const g = globalThis as unknown as { __grazkaDb?: { client: Client; ready: Promise<unknown> } };

function open() {
  const url = process.env.TURSO_DATABASE_URL;
  if (!url && process.env.VERCEL) throw new Error("Ustaw TURSO_DATABASE_URL i TURSO_AUTH_TOKEN w ustawieniach projektu na Vercelu.");
  let client: Client;
  if (url) {
    client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  } else {
    const file = process.env.DB_FILE ?? dataPath("sklep.db");
    mkdirSync(dataPath(), { recursive: true });
    client = createClient({ url: "file:" + file.replace(/\\/g, "/") });
  }
  const ready = client.batch(SCHEMA, "write");
  return { client, ready };
}

/** Jedno polaczenie na proces; schemat tworzy sie przy pierwszym uzyciu. */
async function conn() {
  g.__grazkaDb ??= open();
  try {
    await g.__grazkaDb.ready;
  } catch (e) {
    g.__grazkaDb = undefined; // nastepne zapytanie sprobuje ponownie
    throw e;
  }
  return g.__grazkaDb.client;
}

export async function all<T>(sql: string, args: InValue[] = []): Promise<T[]> {
  const r = await (await conn()).execute({ sql, args });
  return r.rows as unknown as T[];
}

export async function get<T>(sql: string, args: InValue[] = []): Promise<T | undefined> {
  return (await all<T>(sql, args))[0];
}

/** Zapis; zwraca liczbe zmienionych wierszy. */
export async function run(sql: string, args: InValue[] = []): Promise<number> {
  return (await (await conn()).execute({ sql, args })).rowsAffected;
}
