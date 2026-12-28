import { getOrder } from "@/lib/orders";
import { allowed } from "@/lib/symplex/auth";
import { orderCsv, orderXml } from "@/lib/symplex/orders";

/** Plik zamowienia dla Small Business: GET /api/symplex/orders/GR-261228-ABCD?format=csv|xml (generowany z bazy). */
export async function GET(req: Request, ctx: RouteContext<"/api/symplex/orders/[number]">) {
  if (!allowed(req)) return Response.json({ error: "Brak dostępu." }, { status: 401 });
  const { number } = await ctx.params;
  if (!/^GR-\d{6}-[A-Z0-9]{4}$/.test(number)) return Response.json({ error: "Zły numer." }, { status: 400 });
  const format = new URL(req.url).searchParams.get("format") === "xml" ? "xml" : "csv";
  const o = await getOrder(number);
  if (!o) return Response.json({ error: "Nie ma takiego zamówienia." }, { status: 404 });
  return new Response(format === "xml" ? orderXml(o) : orderCsv(o), {
    headers: {
      "content-type": format === "xml" ? "application/xml; charset=utf-8" : "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${number}.${format}"`,
    },
  });
}
