import "server-only";
import { all, get, run } from "./db";
import type { User } from "./auth";
import { normEmail } from "./auth";
import { isStatus, type OrderStatus } from "./order-status";
import type { StoredOrder } from "./symplex/orders";

/** Zamowienia w bazie: dane z formularza + biezacy status, przewoznik i numer przesylki. */
export type OrderRecord = StoredOrder & {
  liveStatus: OrderStatus;
  carrier: string | null;
  tracking: string | null;
  updatedAt: string;
  userId: string | null;
};
export type OrderEvent = { at: string; status: OrderStatus; note: string | null };

type Row = { number: string; data: string; status: string; carrier: string | null; tracking: string | null; updated_at: string; user_id: string | null };

const toRecord = (r: Row): OrderRecord => ({
  ...(JSON.parse(r.data) as StoredOrder),
  liveStatus: isStatus(r.status) ? r.status : "nowe",
  carrier: r.carrier,
  tracking: r.tracking,
  updatedAt: r.updated_at,
  userId: r.user_id,
});

export async function insertOrder(o: StoredOrder, userId: string | null) {
  await run("INSERT INTO orders (number, created_at, email, user_id, status, total, data, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [
    o.number,
    o.createdAt,
    normEmail(o.customer.email),
    userId,
    "nowe",
    o.total,
    JSON.stringify(o),
    o.createdAt,
  ]);
  await run("INSERT INTO order_events (number, at, status, note) VALUES (?, ?, ?, ?)", [o.number, o.createdAt, "nowe", null]);
}

export async function getOrder(number: string) {
  const r = (await get("SELECT * FROM orders WHERE number = ?", [number])) as Row | undefined;
  return r ? toRecord(r) : null;
}

/** Zamowienia konta: przypisane do konta albo zlozone bez logowania na ten sam (potwierdzony) e-mail. */
export async function ordersOf(user: User) {
  const rows = (
    user.verified
      ? (await all("SELECT * FROM orders WHERE user_id = ? OR email = ? ORDER BY created_at DESC", [user.id, user.email]))
      : (await all("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC", [user.id]))
  ) as Row[];
  return rows.map(toRecord);
}

export function canSee(user: User, o: OrderRecord) {
  return user.admin || o.userId === user.id || (user.verified && normEmail(o.customer.email) === user.email);
}

/** Sledzenie bez konta: numer zamowienia + e-mail z zamowienia. */
export async function findForGuest(number: string, email: string) {
  const o = await getOrder(number.trim().toUpperCase());
  return o && normEmail(o.customer.email) === normEmail(email) ? o : null;
}

export async function eventsOf(number: string) {
  return (await all("SELECT at, status, note FROM order_events WHERE number = ? ORDER BY id", [number])) as OrderEvent[];
}

export async function listOrders({ status, q, limit = 200 }: { status?: string; q?: string; limit?: number }) {
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (status && isStatus(status)) {
    where.push("status = ?");
    args.push(status);
  }
  if (q) {
    where.push("(number LIKE ? OR email LIKE ? OR data LIKE ?)");
    const like = `%${q.replace(/[%_]/g, "")}%`;
    args.push(like, like, like);
  }
  const sql = `SELECT * FROM orders ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY created_at DESC LIMIT ?`;
  return ((await all(sql, [...args, limit])) as Row[]).map(toRecord);
}

export async function ordersSince(since: string) {
  return ((await all("SELECT * FROM orders WHERE created_at > ? ORDER BY created_at LIMIT 500", [since])) as Row[]).map(toRecord);
}

export async function countByStatus() {
  const rows = (await all("SELECT status, COUNT(*) n FROM orders GROUP BY status", [])) as { status: string; n: number }[];
  return Object.fromEntries(rows.map((r) => [r.status, r.n])) as Partial<Record<OrderStatus, number>>;
}

/** Zmiana statusu i/lub numeru przesylki (panel sklepu). Zwraca true, gdy status sie zmienil. */
export async function updateOrder(number: string, change: { status: OrderStatus; note?: string; carrier?: string | null; tracking?: string | null }) {
  const now = new Date().toISOString();
  const before = await getOrder(number);
  if (!before) return false;
  await run("UPDATE orders SET status = ?, carrier = ?, tracking = ?, updated_at = ? WHERE number = ?", [change.status,
    change.carrier === undefined ? before.carrier : change.carrier,
    change.tracking === undefined ? before.tracking : change.tracking,
    now,
    number,]);
  const changed = before.liveStatus !== change.status;
  if (changed || change.note) (await run("INSERT INTO order_events (number, at, status, note) VALUES (?, ?, ?, ?)", [number, now, change.status, change.note || null]));
  return changed;
}

/** Po potwierdzeniu e-maila: zamowienia na ten adres zlozone bez logowania trafiaja na konto. */
export async function claimOrders(user: User) {
  if (user.verified) (await run("UPDATE orders SET user_id = ? WHERE email = ? AND user_id IS NULL", [user.id, user.email]));
}
