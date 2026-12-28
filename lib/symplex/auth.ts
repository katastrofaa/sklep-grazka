import "server-only";
import { timingSafeEqual } from "node:crypto";

/** Klucz programu synchronizacji: naglowek Authorization: Bearer <SYMPLEX_TOKEN>. Bez ustawionego klucza trasy sa wylaczone. */
export function allowed(req: Request) {
  const token = process.env.SYMPLEX_TOKEN;
  if (!token || token.length < 24) return false;
  const got = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const a = Buffer.from(got);
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}
