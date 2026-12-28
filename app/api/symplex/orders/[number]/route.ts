import { readFile } from "node:fs/promises";
import path from "node:path";
import { allowed } from "@/lib/symplex/auth";

/** Plik zamowienia dla Small Business: GET /api/symplex/orders/GR-261228-ABCD?format=csv|xml */
export async function GET(req: Request, ctx: RouteContext<"/api/symplex/orders/[number]">) {
  if (!allowed(req)) return Response.json({ error: "Brak dostępu." }, { status: 401 });
  const { number } = await ctx.params;
  if (!/^GR-\d{6}-[A-Z0-9]{4}$/.test(number)) return Response.json({ error: "Zły numer." }, { status: 400 });
  const format = new URL(req.url).searchParams.get("format") === "xml" ? "xml" : "csv";
  const file = path.join(process.cwd(), "data", "symplex", "out", `${number}.${format}`);
  const body = await readFile(file).catch(() => null);
  if (!body) return Response.json({ error: "Nie ma takiego zamówienia." }, { status: 404 });
  return new Response(body, {
    headers: {
      "content-type": format === "xml" ? "application/xml; charset=utf-8" : "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${number}.${format}"`,
    },
  });
}
