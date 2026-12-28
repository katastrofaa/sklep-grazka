import type { Metadata } from "next";
import Link from "next/link";
import { Legal } from "@/components/legal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Polityka prywatności",
  description: "Jak Sklep Wielobranżowy Grażka chroni dane osobowe klientów sklepu i użytkowników serwisu sklepgrazka-wroclaw.pl – zgodnie z RODO.",
  alternates: { canonical: "/polityka-prywatnosci" },
};

export default function PrivacyPage() {
  const admin = `${site.legalName}, ${site.address.street.replace("ul. ", "")}, ${site.address.city} ${site.address.postal}`;
  return (
    <Legal title="Polityka prywatności" href="/polityka-prywatnosci">
      <p>
        Ochrona prywatności Użytkowników jest dla {site.legalName} szczególnie ważna. Z tego względu Użytkownicy serwisu sklepgrazka-wroclaw.pl (dalej „Serwis”) mają zagwarantowane wysokie standardy ochrony prywatności, a {site.legalName} jako Administrator danych dba o bezpieczeństwo udostępnionych danych.
      </p>
      <p>
        Celem Administratora jest też należyte informowanie Użytkowników o prawach i obowiązkach związanych z przetwarzaniem danych osobowych, zgodnie z rozporządzeniem Parlamentu Europejskiego i Rady (UE) 2016/679 z 27.04.2016 r. (dalej „RODO”). W tym dokumencie opisujemy podstawy prawne przetwarzania danych, sposoby ich zbierania, przetwarzania i ochrony oraz prawa Użytkowników.
      </p>
      <p>Użytkownikiem jest każda osoba fizyczna, której dane dotyczą, korzystająca z Serwisu, sklepu internetowego lub usług elektronicznych dostępnych za pośrednictwem Serwisu.</p>

      <h2>Administrator danych</h2>
      <p>
        Administratorem danych osobowych jest {admin}, NIP {site.nip}, REGON {site.regon} (dalej „Administrator”). Kontakt: <a href={`mailto:${site.email}`}>{site.email}</a>, tel. {site.phones.join(", ")}.
      </p>

      <h2>Podstawy przetwarzania</h2>
      <p>
        Dane osobowe przetwarzamy na podstawie zgody Użytkownika, w celu zawarcia i wykonania umowy sprzedaży, wypełnienia obowiązków prawnych Administratora oraz w ramach jego prawnie uzasadnionego interesu – w zakresie opisanym niżej. Zgodę można w każdej chwili wycofać; nie wpływa to na zgodność z prawem przetwarzania przed jej wycofaniem.
      </p>

      <h2>Sposób pozyskiwania i rodzaje danych</h2>
      <p>Dane pozyskujemy bezpośrednio od Użytkownika – przez formularz kontaktowy i formularz zamówienia w sklepie. Podanie danych jest dobrowolne, ale bez danych potrzebnych do realizacji zamówienia nie możemy go wysłać.</p>
      <ul>
        <li><strong>Formularz kontaktowy:</strong> imię i nazwisko, adres e-mail, numer telefonu, treść wiadomości.</li>
        <li><strong>Zamówienie w sklepie:</strong> imię i nazwisko, adres e-mail, numer telefonu, adres dostawy lub kod Paczkomatu, a przy fakturze – nazwa firmy, NIP i adres; uwagi do zamówienia.</li>
        <li><strong>Konto Klienta (dobrowolne):</strong> imię i nazwisko, adres e-mail, hasło (przechowywane wyłącznie w postaci zaszyfrowanego skrótu), opcjonalnie telefon, adres dostawy, ulubiony Paczkomat i dane do faktury; historia zamówień i ich statusy.</li>
        <li><strong>Śledzenie przesyłek:</strong> numer przesyłki jest przekazywany do InPost w celu pobrania statusu paczki.</li>
      </ul>

      <h2>Cele przetwarzania</h2>
      <ul>
        <li>realizacja zamówień, kontakt w ich sprawie, obsługa zwrotów i reklamacji – art. 6 ust. 1 lit. b RODO;</li>
        <li>wystawianie paragonów i faktur (w tym w Krajowym Systemie e-Faktur), prowadzenie rozliczeń i dokumentacji księgowej – art. 6 ust. 1 lit. c RODO;</li>
        <li>komunikacja z Użytkownikiem, odpowiedzi na wiadomości z formularza kontaktowego – art. 6 ust. 1 lit. a RODO;</li>
        <li>ewentualne dochodzenie roszczeń i obrona przed nimi – prawnie uzasadniony interes Administratora, art. 6 ust. 1 lit. f RODO;</li>
        <li>przedstawianie ofert handlowych drogą elektroniczną lub telefonicznie – wyłącznie po wyrażeniu odrębnej zgody, którą można wycofać w dowolnym czasie.</li>
      </ul>

      <h2>Udostępnianie danych</h2>
      <p>Dane przekazujemy tylko tym podmiotom, które są potrzebne do realizacji zamówienia lub wymagane przepisami:</p>
      <ul>
        <li>przewoźnikom – InPost sp. z o.o. (Paczkomaty i kurier) oraz innym firmom kurierskim, jeśli zostaną wybrane – w zakresie potrzebnym do doręczenia przesyłki;</li>
        <li>operatorowi płatności internetowych Przelewy24 (PayPro S.A. z siedzibą w Poznaniu) – przy płatności BLIK, kartą lub szybkim przelewem;</li>
        <li>dostawcy programu sprzedażowo-magazynowego, biuru rachunkowemu oraz dostawcy hostingu – jako podmiotom przetwarzającym dane na nasze zlecenie;</li>
        <li>Ministerstwu Finansów (KSeF) – w przypadku faktur dla firm.</li>
      </ul>
      <p>Nie sprzedajemy danych i nie przekazujemy ich poza Europejski Obszar Gospodarczy.</p>

      <h2>Prawa Użytkownika</h2>
      <p>
        Na każdym etapie przetwarzania Użytkownik może uzyskać dostęp do swoich danych, sprawdzić prawidłowość ich przetwarzania, poprawić je, zgłosić sprzeciw wobec przetwarzania, żądać usunięcia danych, ograniczenia przetwarzania lub ich przeniesienia. Aby skorzystać z tych praw, wystarczy skontaktować się z Administratorem: {admin}, <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
      <p>Użytkownik ma też prawo wnieść skargę do Prezesa Urzędu Ochrony Danych Osobowych.</p>

      <h2>Pliki cookies i pamięć przeglądarki</h2>
      <p>
        Serwis zapisuje w przeglądarce zawartość koszyka, żeby nie znikała po odświeżeniu strony. Szczegóły opisuje <Link href="/polityka-cookies">Polityka cookies</Link>.
      </p>

      <h2>Bezpieczeństwo danych</h2>
      <p>
        Administrator stosuje odpowiednie środki techniczne i organizacyjne chroniące dane przed dostępem i ujawnieniem osobom niepowołanym. Połączenie z Serwisem jest szyfrowane, a dane przechowywane są w systemach, do których dostęp jest ściśle ograniczony i monitorowany.
      </p>

      <h2>Okres przechowywania</h2>
      <p>Dane przechowujemy tylko tak długo, jak to potrzebne do osiągnięcia celu:</p>
      <ul>
        <li>dane z zamówień i faktur – przez okres wymagany przepisami podatkowymi (5 lat od końca roku, w którym powstał obowiązek podatkowy);</li>
        <li>dane z formularza kontaktowego – do czasu załatwienia sprawy lub wycofania zgody;</li>
        <li>dane Konta Klienta – do czasu usunięcia Konta (zamówienia złożone z Konta zostają w dokumentacji sprzedaży na okres podany wyżej);</li>
        <li>po upływie tych okresów dane mogą być przetwarzane wyłącznie w celu dochodzenia roszczeń – do ich ostatecznego rozstrzygnięcia.</li>
      </ul>

      <h2>Zmiany Polityki prywatności</h2>
      <p>
        Polityka prywatności może się zmieniać, aby była aktualna i zgodna z przepisami. Przy każdej zmianie aktualizujemy datę poniżej, dlatego warto co jakiś czas tu zaglądać.
      </p>

      <h2>Kontakt</h2>
      <p>
        W sprawach dotyczących tej Polityki prywatności prosimy o kontakt: {admin}, e-mail <a href={`mailto:${site.email}`}>{site.email}</a>, lub listownie na adres: {site.address.street}, {site.address.postal} {site.address.city}.
      </p>
    </Legal>
  );
}
