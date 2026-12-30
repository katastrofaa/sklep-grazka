import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, PackageCheck, RotateCcw, Store, Truck } from "lucide-react";
import { Art } from "@/components/art";
import { AddToCart } from "@/components/add-to-cart";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
import { categoryBySlug } from "@/lib/categories";
import { FREE_SHIPPING_FROM, money } from "@/lib/checkout";
import { getProduct, getProducts } from "@/lib/catalog";
import { site } from "@/lib/site";

// przy budowaniu tylko czesc stron (katalog ma kilkanascie tysiecy pozycji) - reszta renderuje sie przy pierwszym wejsciu
export async function generateStaticParams() {
  const list = await getProducts();
  const top = list.filter((p) => p.stock > 0).slice(0, 60);
  return (top.length ? top : list.slice(0, 1)).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/produkt/[slug]">): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  return { title: p.name, description: `${p.short ? p.short + ". " : ""}${p.description}`.slice(0, 155), alternates: { canonical: `/produkt/${p.slug}` } };
}

export default async function ProductPage({ params }: PageProps<"/produkt/[slug]">) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const c = categoryBySlug(p.category);
  const more = (await getProducts()).filter((x) => x.category === p.category && x.sku !== p.sku).slice(0, 4);
  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.sku,
    gtin13: p.ean,
    description: p.description,
    category: c?.name,
    offers: { "@type": "Offer", priceCurrency: "PLN", price: (p.price / 100).toFixed(2), availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", seller: { "@type": "Organization", name: site.fullName } },
  };
  return (
    <div className="container-x pt-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <nav className="flex flex-wrap items-center gap-1 text-sm text-muted" aria-label="Okruszki">
        <Link href="/" className="hover:text-navy">Sklep</Link>
        <ChevronRight className="h-4 w-4" />
        {c && (
          <>
            <Link href={`/?kategoria=${c.slug}#sklep`} className="hover:text-navy">{c.name}</Link>
            <ChevronRight className="h-4 w-4" />
          </>
        )}
        <span className="text-navy">{p.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <Reveal y={16}>
          <div className="card overflow-hidden p-2 lg:sticky lg:top-28">
            <Art category={p.category} image={p.image} alt={p.name} big className="aspect-square rounded-[1.25rem]" />
            {p.imageCredit && <p className="px-3 pt-2 pb-1 text-xs text-muted">{p.imageCredit}</p>}
          </div>
        </Reveal>
        <div>
          <Reveal delay={0.05}>
            {p.badge && <span className="eyebrow">{p.badge}</span>}
            <h1 className="h-display mt-3 text-4xl text-navy sm:text-5xl">{p.name}</h1>
            {p.short && <p className="mt-3 text-lg text-muted">{p.short}</p>}
            <div className="mt-6 flex items-baseline gap-3">
              <span className="font-display text-4xl font-bold text-navy">{money(p.price)}</span>
              {p.oldPrice && <span className="text-lg text-muted line-through">{money(p.oldPrice)}</span>}
              <span className="text-sm text-muted">brutto / {p.unit}</span>
            </div>
            {p.oldPrice && <p className="mt-1 text-xs text-muted">Najniższa cena z 30 dni przed obniżką: {money(p.oldPrice)}</p>}
            <p className={`mt-3 text-sm font-semibold ${p.stock > 0 ? "text-blue" : "text-muted"}`}>
              {p.stock > 5 ? "● Dostępny od ręki" : p.stock > 0 ? `● Ostatnie sztuki (${p.stock})` : "○ Chwilowo niedostępny – zadzwoń, sprawdzimy dostawę"}
            </p>
          </Reveal>
          <Reveal delay={0.12}>
            <AddToCart product={p} />
          </Reveal>
          <Reveal delay={0.18}>
            <ul className="mt-8 grid gap-3 sm:grid-cols-3">
              {[
                { I: Truck, t: "Dostawa 1–2 dni", s: `Za darmo od ${money(FREE_SHIPPING_FROM).replace(",00", "")}` },
                { I: Store, t: "Odbiór w sklepie", s: "Prądzyńskiego 26c" },
                { I: RotateCcw, t: "14 dni na zwrot", s: "Bez podawania przyczyny" },
              ].map(({ I, t, s }) => (
                <li key={t} className="card p-4 text-sm">
                  <I className="h-5 w-5 text-blue" />
                  <p className="mt-2 font-semibold text-navy">{t}</p>
                  <p className="text-muted">{s}</p>
                </li>
              ))}
            </ul>
            <div className="mt-10">
              <h2 className="font-display text-2xl font-bold text-navy">Opis</h2>
              <p className="mt-3 text-lg leading-relaxed text-muted">{p.description}</p>
              {p.details && (
                <dl className="card mt-6 divide-y divide-navy/8 overflow-hidden">
                  {p.details.map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 px-5 py-3 text-sm">
                      <dt className="text-muted">{k}</dt>
                      <dd className="font-semibold text-navy">{v}</dd>
                    </div>
                  ))}
                  <div className="flex justify-between gap-4 px-5 py-3 text-sm">
                    <dt className="text-muted">Kod produktu</dt>
                    <dd className="font-semibold text-navy">{p.sku}</dd>
                  </div>
                </dl>
              )}
              {(p.producer || p.safety) && (
                <div className="card mt-6 space-y-3 p-5 text-sm">
                  <h3 className="font-display text-lg font-bold text-navy">Bezpieczeństwo produktu</h3>
                  {p.producer && (
                    <p className="text-muted">
                      <span className="font-semibold text-navy">Producent / podmiot odpowiedzialny: </span>
                      {p.producer}
                    </p>
                  )}
                  {p.safety && <p className="whitespace-pre-line text-muted">{p.safety}</p>}
                </div>
              )}
              <p className="mt-6 flex items-center gap-2 text-sm text-muted">
                <PackageCheck className="h-4 w-4 text-blue" /> Do każdego zamówienia paragon albo faktura VAT (podaj NIP przy zamówieniu).
              </p>
            </div>
          </Reveal>
        </div>
      </div>

      {more.length > 0 && (
        <section className="mt-24">
          <h2 className="h-display text-3xl text-navy">Może Ci się spodobać</h2>
          <div className="mt-6 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-4">
            {more.map((x, i) => (
              <ProductCard key={x.sku} p={x} i={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
