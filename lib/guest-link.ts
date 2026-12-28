import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Podpisany link do sledzenia zamowienia bez konta: /sledzenie/<numer>?k=<podpis>.
 * W adresie nie ma danych osobowych - tylko numer i podpis (AUTH_SECRET na serwerze).
 */
function secret() {
  const s = process.env.AUTH_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === "production") throw new Error("Ustaw AUTH_SECRET (min. 32 znaki) w ustawieniach serwera.");
  return "tylko-do-testow-lokalnych-grazka-0000";
}

export const signOrder = (number: string) => createHmac("sha256", secret()).update("order:" + number).digest("base64url").slice(0, 24);

export function checkOrderSig(number: string, sig: string | null | undefined) {
  if (!sig) return false;
  const a = Buffer.from(signOrder(number));
  const b = Buffer.from(sig);
  return a.length === b.length && timingSafeEqual(a, b);
}

export const guestPath = (number: string) => `/sledzenie/${number}?k=${signOrder(number)}`;
