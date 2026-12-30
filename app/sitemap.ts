import type { MetadataRoute } from "next";
import { categories } from "@/lib/categories";
import { getProducts } from "@/lib/catalog";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  const pages = ["", "/oferta", "/o-nas", "/kontakt", "/dostawa-i-platnosci", "/zwroty", "/sledzenie", "/regulamin", "/polityka-prywatnosci", "/polityka-cookies"];
  return [
    ...pages.map((p) => ({ url: site.url + p, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...categories.map((c) => ({ url: `${site.url}/oferta/${c.slug}`, priority: 0.7 })),
    ...products.filter((p) => p.stock > 0).map((p) => ({ url: `${site.url}/produkt/${p.slug}`, priority: 0.8 })),
  ];
}
