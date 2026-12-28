import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Art } from "@/components/art";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { categories } from "@/lib/categories";

export const metadata: Metadata = {
  title: "Oferta – chemia, AGD, pościele, obrusy, porcelana",
  description: "Zapraszamy do obejrzenia naszej oferty: porcelana, pościele, obrusy, AGD, chemia, a także ziemia ogrodnicza, doniczki, słoiki i zakrętki.",
  alternates: { canonical: "/oferta" },
};

export default function OfferPage() {
  return (
    <>
      <PageHero
        title="Wszystko, czego potrzebujesz w domu"
        lead="W naszej ofercie znajdą Państwo jedynie produkty wysokiej jakości, których użytkowanie będzie sprawiało przyjemność i będzie wyjątkowo wygodne i komfortowe."
        crumbs={[{ href: "/oferta", label: "Oferta" }]}
      />
      <section className="container-x">
        <Reveal>
          <div className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:p-8">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-blue-100">
              <ShieldCheck className="h-7 w-7 text-blue" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-bold text-navy">Gwarancja wysokiej jakości</h2>
              <p className="mt-1 text-muted">
                W ofercie znajdziesz również ziemię ogrodniczą, różnego rodzaju doniczki, słoiki oraz zakrętki. Serdecznie zapraszamy do zapoznania się z ofertą naszego sklepu oraz na udane zakupy.
              </p>
            </div>
          </div>
        </Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => (
            <Reveal key={c.slug} delay={(i % 3) * 0.08}>
              <Link href={`/oferta/${c.slug}`} className="group card block overflow-hidden p-2 transition duration-500 hover:-translate-y-1.5">
                <Art category={c.slug} image={c.image} tint alt={c.name} className="aspect-[4/3] rounded-[1.1rem]" />
                <div className="p-4">
                  <h2 className="font-display text-2xl font-bold text-navy">{c.name}</h2>
                  <p className="mt-1 text-muted">{c.tagline}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 font-semibold text-blue">
                    Czytaj więcej <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
