import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./header";
import { Year } from "./year";
import { categories } from "@/lib/categories";
import { site, tel } from "@/lib/site";

export function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden bg-navy text-cream/80">
      <div className="pointer-events-none absolute -top-40 -right-40 h-[28rem] w-[28rem] rounded-full bg-blue/40 blur-3xl" />
      <div className="container-x relative grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-5 max-w-xs text-sm leading-relaxed">
            Od {site.founded} roku we Wrocławiu: porcelana, garnki, przybory kuchenne, pościele, obrusy, AGD, chemia z Niemiec i Włoch, kosmetyki i wszystko do domu i ogrodu.
          </p>
          <a href={site.rzetelnaFirma} target="_blank" rel="noopener" className="mt-5 inline-flex rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-cream ring-1 ring-white/15 transition hover:bg-white/15">
            ✓ Rzetelna Firma – sprawdź certyfikat
          </a>
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-cream-50">Sklep</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/?kategoria=${c.slug}#sklep`} className="transition hover:text-cream-50">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-cream-50">Informacje</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {[
              ["/o-nas", "O nas"],
              ["/oferta", "Oferta"],
              ["/dostawa-i-platnosci", "Dostawa i płatności"],
              ["/zwroty", "Zwroty i reklamacje"],
              ["/sledzenie", "Śledzenie zamówienia"],
              ["/konto", "Moje konto"],
              ["/regulamin", "Regulamin sklepu"],
              ["/polityka-prywatnosci", "Polityka prywatności"],
              ["/polityka-cookies", "Polityka cookies"],
            ].map(([h, l]) => (
              <li key={h}>
                <Link href={h} className="transition hover:text-cream-50">
                  {l}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-cream-50">Kontakt</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cream" />
              <span>
                {site.legalName}
                <br />
                {site.address.street}, {site.address.postal} {site.address.city}
              </span>
            </li>
            {site.phones.map((p) => (
              <li key={p}>
                <a href={tel(p)} className="flex gap-2.5 transition hover:text-cream-50">
                  <Phone className="h-4 w-4 text-cream" /> {p}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${site.email}`} className="flex gap-2.5 transition hover:text-cream-50">
                <Mail className="h-4 w-4 text-cream" /> {site.email}
              </a>
            </li>
            <li className="flex gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-cream" />
              <span>
                Pn–Pt 10:00–18:00
                <br />
                So 9:00–14:00
              </span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-6 text-xs text-cream/60 sm:flex-row">
          <span>© {site.founded}–<Year /> {site.fullName}. Wszelkie prawa zastrzeżone.</span>
          <span>Ceny brutto (z VAT) · Płatności i dostawa w Polsce</span>
        </div>
      </div>
    </footer>
  );
}
