import Link from "next/link";
import { ArrowRight, BadgeCheck, Clock, HandHeart, MapPin, Package, Phone, Sparkles, Store, Tag, Truck } from "lucide-react";
import { Art, CategoryIcon } from "@/components/art";
import { Parallax, Reveal, Words } from "@/components/reveal";
import { Shop } from "@/components/shop";
import { categories } from "@/lib/categories";
import { FREE_SHIPPING_FROM, money } from "@/lib/checkout";
import { features, site, tel } from "@/lib/site";

const featureIcons = [BadgeCheck, HandHeart, Tag, Sparkles, Store];

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-32 -left-40 h-[34rem] w-[34rem] rounded-full bg-cream blur-3xl" />
        <div className="pointer-events-none absolute top-10 -right-32 h-[30rem] w-[30rem] rounded-full bg-blue-100 blur-3xl" />
        <div className="container-x relative grid items-center gap-12 pt-8 pb-16 lg:grid-cols-[1.05fr_1fr] lg:pt-14 lg:pb-24">
          <div>
            <Reveal y={12}>
              <span className="eyebrow">
                <MapPin className="h-3.5 w-3.5" /> Wrocław · od {site.founded} roku
              </span>
            </Reveal>
            <h1 className="h-display mt-5 text-[2.7rem] leading-[1.02] text-navy sm:text-6xl lg:text-7xl">
              <Words text="Wszystko do domu" />
              <br />
              <Words text="w jednym sklepie." delay={0.2} className="text-blue" />
            </h1>
            <Reveal delay={0.35}>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
                Porcelana, pościele, obrusy, AGD i chemia z Niemiec i Włoch. Zamów online z dostawą albo odbierz w sklepie przy {site.address.street.replace("ul. ", "ul. ")}.
              </p>
            </Reveal>
            <Reveal delay={0.45}>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="#sklep" className="btn-primary">
                  Przejdź do sklepu <ArrowRight className="h-4 w-4" />
                </Link>
                <a href={tel(site.phones[0])} className="btn-ghost">
                  <Phone className="h-4 w-4" /> Zadzwoń: {site.phones[0].replace("+48 ", "")}
                </a>
              </div>
            </Reveal>
            <Reveal delay={0.55}>
              <ul className="mt-10 grid max-w-xl grid-cols-3 gap-3 text-sm">
                {[
                  { icon: Truck, t: "Darmowa dostawa", s: `od ${money(FREE_SHIPPING_FROM).replace(",00", "")}` },
                  { icon: Package, t: "Paczkomat i kurier", s: "1–2 dni robocze" },
                  { icon: Store, t: "Odbiór w sklepie", s: "bez kosztów" },
                ].map(({ icon: I, t, s }) => (
                  <li key={t} className="card p-3.5">
                    <I className="h-5 w-5 text-blue" />
                    <p className="mt-2 font-semibold text-navy">{t}</p>
                    <p className="text-muted">{s}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          {/* bento kategorii */}
          <div className="relative grid grid-cols-2 gap-3 sm:gap-4">
            {categories.slice(0, 4).map((c, i) => (
              <Reveal key={c.slug} delay={0.15 + i * 0.08} className={i % 2 ? "translate-y-8" : ""}>
                <Link href={`/?kategoria=${c.slug}#sklep`} className="group block" style={{ ["--r" as string]: `${i % 2 ? 1.5 : -1.5}deg` }}>
                  <div className="card overflow-hidden p-2 transition duration-500 ease-(--ease-out-soft) group-hover:-translate-y-1.5 group-hover:shadow-[0_30px_60px_-30px_rgb(37_41_89/0.55)]">
                    <Art category={c.slug} alt={c.name} className="aspect-square rounded-[1.1rem]" />
                    <div className="flex items-center justify-between px-2 pt-3 pb-1.5">
                      <span className="font-display text-lg font-bold text-navy">{c.name}</span>
                      <ArrowRight className="h-4 w-4 text-blue transition group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
            <div className="absolute -top-4 -right-2 hidden animate-float rounded-full bg-navy px-4 py-2 text-sm font-bold text-cream shadow-xl sm:block" style={{ ["--r" as string]: "6deg" }}>
              Chemia z Niemiec i Włoch
            </div>
          </div>
        </div>
      </section>

      {/* SKLEP */}
      <Shop />

      {/* CO NAS WYRÓŻNIA */}
      <section className="mt-24 overflow-hidden border-y border-navy/10 bg-cream py-6" aria-label="Co nas wyróżnia">
        <div className="flex w-max animate-marquee gap-10 pr-10 hover:[animation-play-state:paused]">
          {[...features, ...features, ...features, ...features].map((f, i) => {
            const I = featureIcons[i % featureIcons.length];
            return (
              <span key={i} className="flex items-center gap-3 font-display text-2xl font-bold whitespace-nowrap text-navy sm:text-3xl">
                <I className="h-6 w-6 text-blue" /> {f.title}
              </span>
            );
          })}
        </div>
      </section>

      <section className="container-x mt-24 grid gap-6 lg:grid-cols-5">
        <Reveal className="lg:col-span-2">
          <span className="eyebrow">Co nas wyróżnia?</span>
          <h2 className="h-display mt-3 text-4xl text-navy sm:text-5xl">Sklep z sąsiedztwa – teraz także online</h2>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            Sklep wielobranżowy Grażka powstał w {site.founded} roku. Na klientów czeka wyjątkowo szeroki asortyment: wszystko do gospodarstwa domowego, urody i spędzania czasu na świeżym powietrzu.
          </p>
          <Link href="/o-nas" className="btn-ghost mt-6">
            Poznaj nas <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-3">
          {features.map((f, i) => {
            const I = featureIcons[i];
            return (
              <Reveal key={f.title} delay={i * 0.07} className={i === 4 ? "sm:col-span-2" : ""}>
                <div className="card h-full p-6 transition duration-500 hover:-translate-y-1">
                  <div className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-100">
                    <I className="h-6 w-6 text-blue" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-navy">{f.title}</h3>
                  <p className="mt-1.5 text-muted">{f.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* KATEGORIE (OFERTA) */}
      <section className="container-x mt-24">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="h-display text-4xl text-navy sm:text-5xl">Nasza oferta</h2>
            <Link href="/oferta" className="font-semibold text-blue hover:underline">
              Zobacz całą ofertę →
            </Link>
          </div>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => (
            <Reveal key={c.slug} delay={(i % 3) * 0.08}>
              <Link href={`/oferta/${c.slug}`} className="group card flex items-center gap-4 p-4 transition duration-500 hover:-translate-y-1">
                <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl transition duration-500 group-hover:rotate-[-6deg]" style={{ background: `linear-gradient(135deg, ${c.tone[0]}, ${c.tone[1]})` }}>
                  <CategoryIcon icon={c.icon} className="h-8 w-8 text-navy" />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-lg font-bold text-navy">{c.name}</span>
                  <span className="block text-sm text-muted">{c.tagline}</span>
                </span>
                <ArrowRight className="ml-auto h-5 w-5 shrink-0 text-blue transition group-hover:translate-x-1" />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ODWIEDŹ NAS */}
      <section className="container-x mt-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-navy p-8 text-cream-50 sm:p-12 lg:p-16">
            <Parallax className="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-blue/50 blur-3xl" speed={40}>
              <span />
            </Parallax>
            <div className="relative grid gap-10 lg:grid-cols-2">
              <div>
                <h2 className="h-display text-4xl sm:text-5xl">Zapraszamy do odwiedzin i na zakupy</h2>
                <p className="mt-4 max-w-md text-lg text-cream/80">Wolisz obejrzeć na żywo? Przyjdź do sklepu – doradzimy i pomożemy wybrać.</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapsQuery)}`} target="_blank" rel="noopener" className="btn bg-cream text-navy hover:bg-white">
                    <MapPin className="h-4 w-4" /> Wyznacz trasę
                  </a>
                  <Link href="/kontakt" className="btn border border-white/25 text-cream-50 hover:bg-white/10">
                    Kontakt
                  </Link>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-white/8 p-6 ring-1 ring-white/12">
                  <MapPin className="h-6 w-6 text-cream" />
                  <p className="mt-3 font-display text-xl font-bold">Adres</p>
                  <p className="mt-1 text-cream/80">
                    {site.address.street}
                    <br />
                    {site.address.postal} {site.address.city}
                  </p>
                </div>
                <div className="rounded-3xl bg-white/8 p-6 ring-1 ring-white/12">
                  <Clock className="h-6 w-6 text-cream" />
                  <p className="mt-3 font-display text-xl font-bold">Godziny otwarcia</p>
                  <p className="mt-1 text-cream/80">
                    Pn–Pt: 10:00–18:00
                    <br />
                    So: 9:00–14:00
                  </p>
                </div>
                <div className="rounded-3xl bg-white/8 p-6 ring-1 ring-white/12 sm:col-span-2">
                  <Phone className="h-6 w-6 text-cream" />
                  <p className="mt-3 font-display text-xl font-bold">Zrób u nas zakupy – zadzwoń</p>
                  <p className="mt-1 flex flex-wrap gap-x-6 text-cream/80">
                    {site.phones.map((p) => (
                      <a key={p} href={tel(p)} className="hover:text-cream-50">
                        {p}
                      </a>
                    ))}
                    <a href={`mailto:${site.email}`} className="hover:text-cream-50">
                      {site.email}
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
