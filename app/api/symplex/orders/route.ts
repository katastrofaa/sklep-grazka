import { allowed } from "@/lib/symplex/auth";
import { ordersSince } from "@/lib/orders";

/**
 * Zamowienia dla programu synchronizacji w sklepie (scripts/windows/grazka-sync.ps1) albo integratora.
 * GET /api/symplex/orders?since=2026-01-01T00:00:00Z  z naglowkiem  Authorization: Bearer <SYMPLEX_TOKEN>
 */
export async function GET(req: Request) {
  if (!allowed(req)) return Response.json({ error: "Brak dostępu." }, { status: 401 });
  const since = new URL(req.url).searchParams.get("since") ?? "";
  const orders = (await ordersSince(since)).map(({ liveStatus, carrier, tracking, updatedAt, userId: _u, ...o }) => ({ ...o, status: liveStatus, carrier, tracking, updatedAt }));
  return Response.json({ orders });
}
