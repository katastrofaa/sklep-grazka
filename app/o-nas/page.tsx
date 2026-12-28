import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, HandHeart, Sparkles, Store, Tag } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { features, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "O nas – Sklep Wielobranżowy Grażka we Wrocławiu",
  description: "Sprawdź, dlaczego warto odwiedzić nasz sklep. Ogromny wybór wszystkiego, co przyda się w domu – od 2016 roku we Wrocławiu.",
  alternates: { canonical: "/o-nas" },
};

const icons = [BadgeCheck, HandHeart, Tag, Sparkles, Store];

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="Miejsce, w którym każdy znajdzie coś dla siebie"
        lead={`Sklep wielobranżowy Grażka działa we Wrocławiu od ${site.founded} roku. Wyjątkowo szeroki asortyment: gospodarstwo domowe, uroda i spędzanie czasu na świeżym powietrzu.`}
        crumbs={[{ href: "/o-nas", label: "O nas" }]}
      />
      <section className="container-x grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <Reveal>
          <div className="prose-g">
            <p>
              Z całą pewnością jesteśmy miejscem, w którym każdy znajdzie coś odpowiedniego dla siebie. Oferujemy niezwykle szeroką gamę wysokiej jakości produktów w przystępnych cenach.
            </p>
            <p>
              Każdy klient, który odwiedzi nasz sklep, może liczyć na przyjazną atmosferę i w pełni profesjonalną obsługę. Dzięki temu zadowolenie z naszych usług i z zakupów zawsze będzie na najwyższym poziomie.
              W każdej chwili możesz skorzystać z pomocy naszego personelu.
            </p>
            <p>
              Teraz zakupy zrobisz także <strong>online</strong> – z dostawą do Paczkomatu, kurierem albo z odbiorem w sklepie przy {site.address.street}.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/#sklep" className="btn-primary">
              Przejdź do sklepu <ArrowRight className="h-4 w-4" />
            </Link>
            <a href={site.rzetelnaFirma} target="_blank" rel="noopener" className="btn-ghost">
              ✓ Rzetelna Firma
            </a>
          </div>
        </Reveal>
        <div className="grid grid-cols-2 gap-4">
          {[
            [String(site.founded), "rok założenia"],
            ["6", "działów oferty"],
            ["2", "kraje chemii: Niemcy i Włochy"],
            ["6 dni", "w tygodniu otwarte"],
          ].map(([n, l], i) => (
            <Reveal key={l} delay={i * 0.08}>
              <div className="card flex h-full flex-col justify-end p-6">
                <span className="font-display text-4xl font-bold text-blue sm:text-5xl">{n}</span>
                <span className="mt-1 text-sm text-muted">{l}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="container-x mt-20">
        <h2 className="h-display text-4xl text-navy">Co nas wyróżnia?</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {features.map((f, i) => {
            const I = icons[i];
            return (
              <Reveal key={f.title} delay={i * 0.06}>
                <div className="card h-full p-5">
                  <I className="h-6 w-6 text-blue" />
                  <h3 className="mt-3 font-display text-lg font-bold text-navy">{f.title}</h3>
                  <p className="mt-1 text-sm text-muted">{f.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>
    </>
  );
}
