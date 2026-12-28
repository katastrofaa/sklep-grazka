import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "./form";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { site, tel } from "@/lib/site";

export const metadata: Metadata = {
  title: "Kontakt – Sklep Wielobranżowy Grażka we Wrocławiu",
  description: "Masz pytania o ofertę? Zadzwoń, napisz albo odwiedź nas: ul. Prądzyńskiego 26c, Wrocław. Pn–Pt 10–18, So 9–14.",
  alternates: { canonical: "/kontakt" },
};

export default function ContactPage() {
  const cards = [
    { I: MapPin, t: "Adres", body: <>{site.fullName}<br />{site.address.street}<br />{site.address.postal} {site.address.city}</> },
    { I: Clock, t: "Godziny otwarcia", body: <>Pn – Pt: 10:00 – 18:00<br />So: 09:00 – 14:00<br />Nd: nieczynne</> },
    { I: Phone, t: "Telefon", body: <>{site.phones.map((p) => <a key={p} href={tel(p)} className="block hover:text-navy">{p}</a>)}</> },
    { I: Mail, t: "E-mail", body: <a href={`mailto:${site.email}`} className="hover:text-navy">{site.email}</a> },
  ];
  return (
    <>
      <PageHero title="Kontakt" lead="Jeśli masz pytania o ofertę albo zamówienie, serdecznie zapraszamy do kontaktu – telefonicznie, mailowo lub osobiście w sklepie." crumbs={[{ href: "/kontakt", label: "Kontakt" }]} />
      <section className="container-x grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="grid gap-4 sm:grid-cols-2">
          {cards.map(({ I, t, body }, i) => (
            <Reveal key={t} delay={i * 0.07}>
              <div className="card h-full p-6">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-100">
                  <I className="h-6 w-6 text-blue" />
                </span>
                <h2 className="mt-4 font-display text-lg font-bold text-navy">{t}</h2>
                <div className="mt-1 text-muted">{body}</div>
              </div>
            </Reveal>
          ))}
          <Reveal delay={0.3} className="sm:col-span-2">
            <div className="card overflow-hidden p-2">
              <iframe
                title="Mapa dojazdu do sklepu Grażka"
                src={`https://www.google.com/maps?q=${encodeURIComponent(site.mapsQuery)}&output=embed`}
                className="h-72 w-full rounded-[1.1rem] border-0 grayscale-[30%]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <ContactForm />
        </Reveal>
      </section>
    </>
  );
}
