import { productsBySku, queryProducts, type SortKey } from "@/lib/catalog";
import { categoryBySlug } from "@/lib/categories";

const SORTS: SortKey[] = ["polecane", "tanio", "drogo", "nazwa"];

/**
 * Lista produktow dla sklepu w przegladarce (bez calego katalogu w kazdej stronie).
 * GET /api/produkty?kategoria=chemia&q=persil&sort=tanio&strona=2&wszystkie=1
 * GET /api/produkty?sku=A,B,C  - aktualne dane towarow z koszyka
 */
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const sku = sp.get("sku");
  if (sku !== null) {
    const skus = sku.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 100);
    return Response.json({ items: skus.length ? await productsBySku(skus) : [] });
  }
  const kat = sp.get("kategoria") ?? "";
  const sort = sp.get("sort") as SortKey;
  const res = await queryProducts({
    kategoria: categoryBySlug(kat) ? kat : undefined,
    q: (sp.get("q") ?? "").slice(0, 100),
    sort: SORTS.includes(sort) ? sort : "polecane",
    strona: Number(sp.get("strona")) || 1,
    wszystkie: sp.get("wszystkie") === "1",
  });
  return Response.json(res, { headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" } });
}
