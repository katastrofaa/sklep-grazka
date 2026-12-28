import { revalidateTag } from "next/cache";
import { CATALOG_TAG, readExtra, readSaved, saveCatalog } from "@/lib/catalog";
import { allowed } from "@/lib/symplex/auth";
import { parseTowary } from "@/lib/symplex/towary";

const MAX_BYTES = 5 * 1024 * 1024;

/**
 * Eksport kartoteki towarow z Small Business (CSV) -> katalog sklepu.
 * POST /api/symplex/products  (cialo = plik CSV, Authorization: Bearer <SYMPLEX_TOKEN>)
 * ?force=1 pozwala wgrac plik z duzo mniejsza liczba towarow niz obecnie (ochrona przed zlym eksportem).
 */
export async function POST(req: Request) {
  if (!allowed(req)) return Response.json({ error: "Brak dostępu." }, { status: 401 });
  const raw = new Uint8Array(await req.arrayBuffer());
  if (raw.length === 0) return Response.json({ error: "Pusty plik." }, { status: 400 });
  if (raw.length > MAX_BYTES) return Response.json({ error: "Plik większy niż 5 MB." }, { status: 413 });

  let list;
  try {
    list = parseTowary(raw, await readExtra());
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Nie udało się odczytać pliku." }, { status: 400 });
  }
  if (list.length === 0) return Response.json({ error: "W pliku nie ma żadnego towaru z kodem, nazwą i ceną." }, { status: 400 });

  const force = new URL(req.url).searchParams.get("force") === "1";
  const saved = await readSaved();
  const real = saved.length;
  if (!force && real > 10 && list.length < real * 0.5)
    return Response.json({ error: `Plik ma ${list.length} towarów, a sklep ${real}. To wygląda na niepełny eksport – nic nie zmieniono.` }, { status: 409 });

  // ten sam kod towaru zachowuje adres strony, nawet gdy w SB zmieni sie nazwa (linki z Google dalej dzialaja)
  const old = new Map(saved.map((p) => [p.sku, p.slug]));
  const used = new Set(list.map((p) => p.slug));
  for (const p of list) {
    const keep = old.get(p.sku);
    if (keep && keep !== p.slug && !used.has(keep)) {
      used.delete(p.slug);
      p.slug = keep;
      used.add(keep);
    }
  }

  await saveCatalog(list);
  revalidateTag(CATALOG_TAG, { expire: 0 });
  return Response.json({ ok: true, products: list.length, outOfStock: list.filter((p) => p.stock === 0).length });
}
