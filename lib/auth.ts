import "server-only";
import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";

/**
 * Konta klientow: haslo (scrypt), sesja w ciasteczku httpOnly (w bazie tylko skrot tokenu),
 * jednorazowe linki do potwierdzenia e-maila i resetu hasla.
 */
const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
const COOKIE = "grazka_session";
const SESSION_DAYS = 30;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export type Address = { street?: string; postal?: string; city?: string; locker?: string; company?: string; nip?: string };
export type User = { id: string; email: string; name: string; phone: string; verified: boolean; address: Address; admin: boolean };

type Row = { id: string; email: string; name: string; phone: string; pass_hash: string; verified_at: number | null; address: string | null };

const admins = () => (process.env.ADMIN_EMAILS ?? "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);
const toUser = (r: Row): User => ({
  id: r.id,
  email: r.email,
  name: r.name,
  phone: r.phone,
  verified: !!r.verified_at,
  address: r.address ? (JSON.parse(r.address) as Address) : {},
  // panel sklepu tylko dla potwierdzonych adresow z listy ADMIN_EMAILS
  admin: !!r.verified_at && admins().includes(r.email),
});

export const normEmail = (e: string) => e.trim().toLowerCase();

export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  const key = await scryptAsync(pw, salt, 64);
  return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
}

export async function checkPassword(pw: string, stored: string) {
  const [, salt, hash] = stored.split("$");
  if (!salt || !hash) return false;
  const key = await scryptAsync(pw, Buffer.from(salt, "hex"), 64);
  const want = Buffer.from(hash, "hex");
  return key.length === want.length && timingSafeEqual(key, want);
}

/** Stale porownanie czasu, gdy konta nie ma (nie zdradzamy, czy e-mail jest zarejestrowany). */
const DUMMY = "scrypt$" + "00".repeat(16) + "$" + "00".repeat(64);

export function findByEmail(email: string) {
  return db().prepare("SELECT * FROM users WHERE email = ?").get(normEmail(email)) as Row | undefined;
}

export async function createUser(input: { email: string; name: string; phone?: string; password: string }) {
  const id = randomUUID();
  db()
    .prepare("INSERT INTO users (id, email, name, phone, pass_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)")
    .run(id, normEmail(input.email), input.name.trim(), input.phone?.trim() ?? "", await hashPassword(input.password), Date.now());
  return id;
}

export async function verifyLogin(email: string, password: string) {
  const row = findByEmail(email);
  const ok = await checkPassword(password, row?.pass_hash ?? DUMMY);
  return ok && row ? { id: row.id, email: row.email, name: row.name, verified: !!row.verified_at } : null;
}

export async function startSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expires = Date.now() + SESSION_DAYS * 864e5;
  db().prepare("INSERT INTO sessions (id_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)").run(sha(token), userId, expires, Date.now());
  db().prepare("DELETE FROM sessions WHERE expires_at < ?").run(Date.now());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) db().prepare("DELETE FROM sessions WHERE id_hash = ?").run(sha(token));
  jar.delete(COOKIE);
}

/** Wylogowanie z innych urzadzen (po zmianie lub resecie hasla). */
export async function endOtherSessions(userId: string) {
  const token = (await cookies()).get(COOKIE)?.value;
  db().prepare("DELETE FROM sessions WHERE user_id = ? AND id_hash != ?").run(userId, token ? sha(token) : "");
}

/** Biezacy uzytkownik albo null. Czyta ciasteczko - komponent musi byc w <Suspense>. */
export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  // odczyt z bazy i zegara tylko w czasie zapytania (nie w statycznej powloce)
  await io();
  if (!token) return null;
  const row = db()
    .prepare("SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id_hash = ? AND s.expires_at > ? AND u.verified_at IS NOT NULL")
    .get(sha(token), Date.now()) as Row | undefined;
  return row ? toUser(row) : null;
}

export async function requireUser() {
  const u = await currentUser();
  if (!u) redirect("/konto/logowanie");
  return u;
}

export async function requireAdmin() {
  const u = await currentUser();
  if (!u) redirect("/konto/logowanie?dalej=/panel");
  if (!u.admin) redirect("/konto");
  return u;
}

/** Jednorazowy link: zwraca token do wstawienia w adres. W bazie tylko skrot. */
export function issueToken(userId: string, kind: "verify" | "reset", hours: number) {
  const token = randomBytes(32).toString("base64url");
  db().prepare("DELETE FROM tokens WHERE user_id = ? AND kind = ?").run(userId, kind);
  db().prepare("INSERT INTO tokens (hash, user_id, kind, expires_at) VALUES (?, ?, ?, ?)").run(sha(token), userId, kind, Date.now() + hours * 36e5);
  return token;
}

/** Zuzywa link (dziala raz). Zwraca id uzytkownika albo null. */
export function consumeToken(token: string, kind: "verify" | "reset") {
  const row = db().prepare("SELECT user_id, expires_at FROM tokens WHERE hash = ? AND kind = ?").get(sha(token), kind) as
    | { user_id: string; expires_at: number }
    | undefined;
  if (!row) return null;
  db().prepare("DELETE FROM tokens WHERE hash = ?").run(sha(token));
  return row.expires_at > Date.now() ? row.user_id : null;
}

/** Limit prob (logowanie, rejestracja, reset) - w pamieci procesu. */
const hits = new Map<string, number[]>();
export function tooMany(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  return list.length > max;
}
