import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { Art } from "@/components/art";
import { PageHero } from "@/components/page-hero";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
import { categories, categoryBySlug } from "@/lib/categories";
import { Suspense } from "react";
import { Pager } from "@/components/pager";
import { queryProducts } from "@/lib/catalog";

const PER = 48;

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/oferta/[slug]">): Promise<Metadata> {
  const c = categoryBySlug((await params).slug);
  if (!c) return {};
  return { title: c.seoTitle, description: c.seoDescription, alternates: { canonical: `/oferta/${c.slug}` } };
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/oferta/[slug]">) {
  const c = categoryBySlug((await params).slug);
  if (!c) notFound();
  return (
    <>
      <PageHero title={c.name} lead={c.tagline} crumbs={[{ href: "/oferta", label: "Oferta" }, { href: `/oferta/${c.slug}`, label: c.name }]} />
      <section className="container-x grid gap-10 lg:grid-cols-2">
        <Reveal>
          <div className="card overflow-hidden p-2">
            <Art category={c.slug} image={c.image} tint alt={c.name} big className="aspect-[4/3] rounded-[1.25rem]" />
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="text-xl leading-relaxed text-muted">{c.intro}</p>
          {c.groups && (
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {c.groups.map((g) => (
                <div key={g.title} className={`card p-5 ${g.items.length > 6 ? "sm:row-span-2" : ""}`}>
                  <h2 className="font-display text-lg font-bold text-navy">{g.title}</h2>
                  <ul className="mt-3 space-y-1.5 text-sm text-muted">
                    {g.items.map((it) => (
                      <li key={it} className="flex gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-blue" /> {it}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
          <Link href={`/?kategoria=${c.slug}#sklep`} className="btn-primary mt-8">
            Kup online: {c.name} <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
      </section>
      <Suspense fallback={<section className="container-x mt-20 h-96" aria-hidden />}>
        <CategoryProducts slug={c.slug} name={c.name} searchParams={searchParams} />
      </Suspense>
    </>
  );
}

/** Produkty kategorii po 48 na strone (?strona=2) - zwykle linki, zeby Google widzial caly asortyment. */
async function CategoryProducts({ slug, name, searchParams }: { slug: string; name: string; searchParams: PageProps<"/oferta/[slug]">["searchParams"] }) {
  const sp = await searchParams;
  const strona = Number(Array.isArray(sp.strona) ? sp.strona[0] : sp.strona) || 1;
  const { items, total, page, pages } = await queryProducts({ kategoria: slug, strona, perPage: PER });
  if (total === 0) return null;
  return (
    <section id="produkty" className="container-x mt-20 scroll-mt-28">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="h-display text-3xl text-navy">W sklepie online</h2>
        <p className="text-muted">
          {total.toLocaleString("pl-PL")} dostępnych · strona {page} z {pages}
        </p>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-4">
        {items.map((p, i) => (
          <ProductCard key={p.sku} p={p} i={i} />
        ))}
      </div>
      <Pager page={page} pages={pages} href={(n) => `/oferta/${slug}${n > 1 ? `?strona=${n}` : ""}#produkty`} />
      <p className="mt-6 text-center text-sm text-muted">
        Szukasz czegoś konkretnego? <Link href={`/?kategoria=${slug}#sklep`} className="font-semibold text-blue hover:underline">Wyszukaj w kategorii {name}</Link>
      </p>
    </section>
  );
}
