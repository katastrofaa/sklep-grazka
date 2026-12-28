import type { Metadata } from "next";
import Link from "next/link";
import { Legal } from "@/components/legal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Polityka cookies",
  description: "Jakie pliki cookies i dane w przeglądarce wykorzystuje serwis sklepgrazka-wroclaw.pl i jak nimi zarządzać.",
  alternates: { canonical: "/polityka-cookies" },
};

const browsers = [
  { name: "Google Chrome", steps: "Menu (trzy kropki) → Ustawienia → Prywatność i bezpieczeństwo → Pliki cookie innych firm.", href: "https://support.google.com/accounts/answer/61416?hl=pl" },
  { name: "Firefox", steps: "Menu (trzy kreski) → Ustawienia → Prywatność i bezpieczeństwo.", href: "https://support.mozilla.org/pl/kb/usuwanie-ciasteczek-i-danych-stron-firefox" },
  { name: "Safari", steps: "Safari → Ustawienia → Prywatność: blokuj wszystkie cookie lub zapobiegaj śledzeniu.", href: "https://support.apple.com/pl-pl/guide/safari/sfri11471/mac" },
  { name: "Opera", steps: "Menu → Przejdź do pełnych ustawień przeglądarki → Prywatność i bezpieczeństwo.", href: "https://help.opera.com/pl/latest/web-preferences/#cookies" },
  { name: "Microsoft Edge", steps: "Menu (trzy kropki) → Ustawienia → Pliki cookie i uprawnienia witryn → Zarządzaj plikami cookie.", href: "https://support.microsoft.com/pl-pl/microsoft-edge" },
];

export default function CookiesPage() {
  return (
    <Legal title="Polityka cookies" href="/polityka-cookies">
      <p>
        Ta Polityka cookies opisuje, jak serwis sklepgrazka-wroclaw.pl (dalej „Serwis”) korzysta z plików cookies i podobnych technologii. Dane gromadzi {site.legalName}, {site.address.street}, {site.address.postal} {site.address.city}, NIP {site.nip}, REGON {site.regon}. Jeśli dane z cookies są danymi osobowymi, Administratorem jest {site.legalName}, a Użytkownikowi przysługują wszystkie prawa opisane w <Link href="/polityka-prywatnosci">Polityce prywatności</Link>.
      </p>

      <h2>Czym są pliki cookies</h2>
      <p>
        Pliki cookies („ciasteczka”) to małe pliki tekstowe zapisywane przez przeglądarkę podczas odwiedzin strony. Podobnie działa pamięć przeglądarki (Local Storage, Session Storage). Zapisane informacje nie zmieniają konfiguracji urządzenia ani zainstalowanego oprogramowania.
      </p>
      <p>Cookies mogą być sesyjne (usuwane po zamknięciu przeglądarki) albo stałe (przechowywane przez określony czas lub do ręcznego usunięcia).</p>

      <h2>Z czego korzysta Serwis</h2>
      <ul>
        <li>
          <strong>Niezbędne (techniczne)</strong> – zapamiętanie zawartości koszyka w pamięci przeglądarki (Local Storage), żeby nie znikała po odświeżeniu strony lub powrocie do sklepu, oraz zapewnienie bezpieczeństwa i poprawnego wyświetlania strony. Po zalogowaniu do Konta Klienta zapisujemy też ciasteczko sesji <code>grazka_session</code> (ważne 30 dni albo do wylogowania), które utrzymuje zalogowanie. Bez nich sklep nie działa, dlatego nie wymagają zgody.
        </li>
        <li>
          <strong>Mapa Google</strong> – na stronie Kontakt wyświetlamy mapę dojazdu dostarczaną przez Google, która może zapisywać własne pliki cookies na zasadach Google (
          <a href="https://policies.google.com/privacy?hl=pl" target="_blank" rel="noopener">
            polityka prywatności Google
          </a>
          ).
        </li>
      </ul>
      <p>
        Obecnie Serwis <strong>nie korzysta</strong> z cookies analitycznych ani marketingowych. Jeśli je dodamy (np. statystyki odwiedzin lub reklamy Google / Meta), przed ich włączeniem zapytamy o zgodę i zaktualizujemy tę politykę.
      </p>

      <h2>Jak wyłączyć cookies</h2>
      <p>
        Przeglądarki domyślnie dopuszczają cookies. Możesz zmienić to w ustawieniach przeglądarki na każdym urządzeniu, z którego korzystasz. Pamiętaj, że zablokowanie zapisu danych może uniemożliwić korzystanie z koszyka.
      </p>
      <ul>
        {browsers.map((b) => (
          <li key={b.name}>
            <strong>{b.name}:</strong> {b.steps}{" "}
            <a href={b.href} target="_blank" rel="noopener">
              Więcej informacji
            </a>
          </li>
        ))}
      </ul>

      <h2>Kontakt</h2>
      <p>
        Pytania dotyczące tej Polityki cookies prosimy kierować na adres <a href={`mailto:${site.email}`}>{site.email}</a> lub listownie na adres Administratora.
      </p>
    </Legal>
  );
}
