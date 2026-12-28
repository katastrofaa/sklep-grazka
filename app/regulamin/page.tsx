import type { Metadata } from "next";
import Link from "next/link";
import { Legal } from "@/components/legal";
import { FREE_SHIPPING_FROM, money, payments, shipping } from "@/lib/checkout";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Regulamin sklepu internetowego",
  description: "Regulamin sklepu internetowego sklepgrazka-wroclaw.pl: zamówienia, płatności, dostawa, odstąpienie od umowy, reklamacje i dane sprzedawcy.",
  alternates: { canonical: "/regulamin" },
};

export default function TermsPage() {
  const a = site.address;
  const seller = `${site.legalName}, ${a.street}, ${a.postal} ${a.city}`;
  return (
    <Legal title="Regulamin sklepu internetowego" href="/regulamin" lead="Zasady zakupów w sklepie internetowym sklepgrazka-wroclaw.pl – prosto i zgodnie z prawem konsumenckim.">
      <h2>§1. Definicje</h2>
      <ul>
        <li><strong>Sprzedawca</strong> – {seller}, NIP {site.nip}, REGON {site.regon}, wpisana do Centralnej Ewidencji i Informacji o Działalności Gospodarczej (CEIDG).</li>
        <li><strong>Sklep</strong> – sklep internetowy prowadzony przez Sprzedawcę pod adresem sklepgrazka-wroclaw.pl.</li>
        <li><strong>Klient</strong> – osoba fizyczna z pełną zdolnością do czynności prawnych, osoba prawna albo jednostka organizacyjna bez osobowości prawnej, która składa zamówienie w Sklepie.</li>
        <li><strong>Konsument</strong> – Klient będący osobą fizyczną, który kupuje w celu niezwiązanym bezpośrednio z działalnością gospodarczą lub zawodową.</li>
        <li><strong>Przedsiębiorca na prawach konsumenta</strong> – osoba fizyczna prowadząca jednoosobową działalność gospodarczą, która zawiera umowę niemającą dla niej charakteru zawodowego (wynikającego w szczególności z przedmiotu działalności w CEIDG).</li>
        <li><strong>Produkt</strong> – rzecz ruchoma dostępna w Sklepie.</li>
        <li><strong>Zamówienie</strong> – oświadczenie woli Klienta złożone przez formularz zamówienia, zmierzające do zawarcia umowy sprzedaży.</li>
      </ul>

      <h2>§2. Kontakt ze Sprzedawcą</h2>
      <ul>
        <li>adres: {seller} (sklep stacjonarny – tam też można odebrać zamówienie i złożyć zwrot lub reklamację),</li>
        <li>e-mail: <a href={`mailto:${site.email}`}>{site.email}</a>,</li>
        <li>telefon: {site.phones.join(", ")} – w godzinach otwarcia sklepu: pn–pt 10:00–18:00, sob. 9:00–14:00 (opłata według cennika operatora),</li>
        <li><Link href="/kontakt">formularz kontaktowy</Link>.</li>
      </ul>

      <h2>§3. Wymagania techniczne i usługi elektroniczne</h2>
      <ol>
        <li>Do korzystania ze Sklepu potrzebne jest urządzenie z dostępem do internetu, aktualna przeglądarka (np. Chrome, Firefox, Safari, Edge) z włączoną obsługą JavaScript i zapisu danych w przeglądarce oraz aktywny adres e-mail.</li>
        <li>Sprzedawca świadczy nieodpłatnie usługi elektroniczne: przeglądanie oferty, koszyk, formularz zamówienia, formularz kontaktowy, śledzenie zamówienia oraz Konto Klienta. Umowa o te usługi (poza Kontem) zawierana jest na czas korzystania z nich i kończy się z chwilą opuszczenia strony albo wysłania formularza.</li>
        <li><strong>Konto Klienta</strong> jest dobrowolne – zamówienie można złożyć bez niego. Umowę o prowadzenie Konta zawiera się na czas nieoznaczony z chwilą rejestracji (podanie imienia i nazwiska, adresu e-mail, hasła i akceptacja Regulaminu). W Koncie Klient widzi historię i status zamówień, numery przesyłek oraz może zapisać dane do kolejnych zamówień. Klient może w każdej chwili, bez podania przyczyny i bez kosztów, usunąć Konto (zakładka „Moje konto” → „Usuń konto”) albo poprosić o to e-mailem. Klient dba o poufność hasła.</li>
        <li>Klient nie może dostarczać treści o charakterze bezprawnym ani podejmować działań zakłócających pracę Sklepu.</li>
        <li>Reklamacje dotyczące działania Sklepu można zgłaszać e-mailem lub pisemnie na dane z §2. Odpowiemy w ciągu 14 dni.</li>
        <li>Korzystanie z internetu wiąże się z typowymi zagrożeniami (np. złośliwe oprogramowanie, przechwycenie danych). Sprzedawca stosuje szyfrowane połączenie (HTTPS) i inne środki ochrony opisane w <Link href="/polityka-prywatnosci">Polityce prywatności</Link>.</li>
      </ol>

      <h2>§4. Produkty i ceny</h2>
      <ol>
        <li>Informacje o Produktach w Sklepie nie stanowią oferty w rozumieniu Kodeksu cywilnego, lecz zaproszenie do zawarcia umowy.</li>
        <li>Ceny podane są w złotych polskich i zawierają podatek VAT (ceny brutto). Koszt dostawy i ewentualne dodatkowe opłaty są widoczne w formularzu zamówienia przed jego złożeniem.</li>
        <li>Wiążąca jest cena widoczna w chwili złożenia zamówienia. Przy obniżce ceny Sklep podaje najniższą cenę Produktu z 30 dni przed wprowadzeniem obniżki.</li>
        <li>Stany magazynowe są wspólne dla sklepu stacjonarnego i internetowego i aktualizowane kilka razy dziennie. Jeśli Produkt okaże się niedostępny, Sprzedawca niezwłocznie skontaktuje się z Klientem; Klient może wtedy zmienić zamówienie albo z niego zrezygnować – zapłacona kwota zostanie zwrócona w ciągu 14 dni.</li>
        <li>Zdjęcia i grafiki mają charakter poglądowy; kolory mogą się nieznacznie różnić w zależności od ekranu.</li>
        <li>Sklep nie publikuje opinii Klientów o Produktach.</li>
      </ol>

      <h2>§5. Składanie zamówień i zawarcie umowy</h2>
      <ol>
        <li>Zamówienia można składać przez całą dobę, 7 dni w tygodniu. Realizujemy je w dni robocze.</li>
        <li>Aby złożyć zamówienie: dodaj Produkty do koszyka, przejdź do zamówienia, podaj dane kontaktowe, wybierz sposób dostawy i płatności, opcjonalnie dane do faktury, zaakceptuj Regulamin i kliknij przycisk <strong>„Zamawiam i płacę”</strong>. Kliknięcie oznacza złożenie zamówienia z obowiązkiem zapłaty.</li>
        <li>Przed wysłaniem zamówienia Klient widzi podsumowanie: Produkty, ich liczbę, cenę, koszt dostawy i łączną kwotę do zapłaty, i może poprawić dane.</li>
        <li>Po złożeniu zamówienia Klient otrzymuje jego numer. Umowa sprzedaży zostaje zawarta z chwilą potwierdzenia przyjęcia zamówienia przez Sprzedawcę – e-mailem lub telefonicznie. Potwierdzenie zawiera treść umowy i jest jej utrwaleniem na trwałym nośniku; Regulamin można w każdej chwili zapisać lub wydrukować z tej strony.</li>
        <li>Dla ochrony przed nadużyciami Sklep może ograniczyć liczbę zamówień składanych w krótkim czasie z jednego urządzenia.</li>
      </ol>

      <h2>§6. Płatności</h2>
      <ol>
        <li>
          Dostępne sposoby płatności:
          <ul>
            {payments.map((p) => (
              <li key={p.id}>
                <strong>{p.name}</strong>
                {p.fee ? ` (dopłata ${money(p.fee)})` : ""} – {p.note.toLowerCase()}
                {p.only ? ` (tylko: ${p.only.map((s) => shipping.find((x) => x.id === s)?.name).join(", ")})` : ""};
              </li>
            ))}
          </ul>
        </li>
        <li>Płatności internetowe (BLIK, karta, szybki przelew) obsługuje operator płatności Przelewy24 (PayPro S.A. z siedzibą w Poznaniu). Płatność online należy wykonać niezwłocznie po złożeniu zamówienia; zamówienie nieopłacone w ciągu 3 dni zostaje anulowane.</li>
        <li>Przy płatności za pobraniem Klient płaci kurierowi przy odbiorze przesyłki. Przy odbiorze osobistym – gotówką lub kartą w sklepie.</li>
      </ol>

      <h2>§7. Dostawa i odbiór</h2>
      <ol>
        <li>
          Dostawa odbywa się na terenie Polski. Dostępne sposoby i koszty:
          <ul>
            {shipping.map((s) => (
              <li key={s.id}>
                <strong>{s.name}</strong> – {s.price ? money(s.price) : "bezpłatnie"}
                {s.price && s.free ? `, bezpłatnie przy zamówieniu od ${money(FREE_SHIPPING_FROM)}` : ""};
              </li>
            ))}
          </ul>
        </li>
        <li>Przygotowanie zamówienia trwa zwykle 1 dzień roboczy (przy płatności online – od zaksięgowania wpłaty). Doręczenie przez przewoźnika trwa zwykle 1–2 dni robocze. Łączny termin dostawy nie przekroczy 30 dni.</li>
        <li>Przy odbiorze osobistym poinformujemy, gdy zamówienie będzie gotowe. Czekamy na odbiór 7 dni; po tym czasie możemy anulować zamówienie (wpłacona kwota zostanie zwrócona).</li>
        <li>Zalecamy sprawdzenie przesyłki przy kurierze i spisanie protokołu szkody, jeśli paczka jest uszkodzona – ułatwi to reklamację. Nie jest to warunek skorzystania z praw Konsumenta.</li>
        <li>Ze względu na wagę i gabaryt niektóre Produkty (np. ziemia w dużych workach) mogą być niedostępne dla wybranych sposobów dostawy – Sklep pokaże to w formularzu zamówienia.</li>
      </ol>

      <h2>§8. Paragon i faktura</h2>
      <ol>
        <li>Do każdego zamówienia wystawiamy paragon fiskalny albo – na życzenie, po podaniu NIP w formularzu zamówienia – fakturę VAT.</li>
        <li>Faktury dla firm wystawiamy w Krajowym Systemie e-Faktur (KSeF); kopię wyślemy e-mailem.</li>
        <li>Zgodnie z przepisami fakturę do paragonu dla firmy możemy wystawić tylko wtedy, gdy NIP był podany przed zakupem (jest na paragonie).</li>
      </ol>

      <h2>§9. Odstąpienie od umowy (zwrot w 14 dni)</h2>
      <ol>
        <li>Konsument i Przedsiębiorca na prawach konsumenta mogą odstąpić od umowy bez podawania przyczyny w ciągu <strong>14 dni</strong> od dnia, w którym otrzymali Produkt (przy kilku przesyłkach – od otrzymania ostatniej). Do zachowania terminu wystarczy wysłać oświadczenie przed jego upływem.</li>
        <li>Oświadczenie można złożyć e-mailem, pisemnie lub w sklepie, także na wzorze formularza ze strony <Link href="/zwroty">Zwroty i reklamacje</Link> (nie jest to obowiązkowe). Potwierdzimy jego otrzymanie.</li>
        <li>Produkt należy odesłać lub przynieść do sklepu w ciągu 14 dni od odstąpienia. Bezpośredni koszt odesłania ponosi Klient.</li>
        <li>Zwracamy wszystkie płatności, w tym koszt dostawy (do wysokości najtańszego oferowanego sposobu dostawy), w ciągu 14 dni od otrzymania oświadczenia – tym samym sposobem, jakim zapłacono, chyba że Klient zgodzi się na inny (przy pobraniu i gotówce – przelewem na wskazane konto). Możemy wstrzymać zwrot do czasu otrzymania Produktu albo dowodu jego odesłania.</li>
        <li>Klient odpowiada za zmniejszenie wartości Produktu wynikające z korzystania z niego w sposób wykraczający poza konieczny do stwierdzenia jego charakteru, cech i działania.</li>
        <li>Prawo odstąpienia nie przysługuje m.in. w przypadku Produktów dostarczanych w zapieczętowanym opakowaniu, których po otwarciu nie można zwrócić ze względu na ochronę zdrowia lub higienę (np. otwarte środki chemiczne i kosmetyki, rozpakowana z fabrycznej folii pościel lub poduszki), Produktów ulegających szybkiemu zepsuciu oraz Produktów wykonanych według specyfikacji Klienta.</li>
      </ol>

      <h2>§10. Reklamacje (niezgodność Produktu z umową)</h2>
      <ol>
        <li>Sprzedawca odpowiada wobec Konsumenta i Przedsiębiorcy na prawach konsumenta za brak zgodności Produktu z umową, który istniał w chwili dostarczenia i ujawnił się w ciągu <strong>2 lat</strong>.</li>
        <li>W razie niezgodności Klient może żądać naprawy albo wymiany Produktu, a gdy jest to niemożliwe, nieskuteczne albo wymagałoby nadmiernych kosztów – obniżenia ceny albo odstąpienia od umowy (gdy niezgodność nie jest nieistotna).</li>
        <li>Reklamację można złożyć e-mailem, pisemnie lub w sklepie. Prosimy podać: dane kontaktowe, numer zamówienia lub dowód zakupu, opis problemu (najlepiej ze zdjęciem) i swoje żądanie.</li>
        <li>Odpowiemy w ciągu <strong>14 dni</strong> od otrzymania reklamacji; brak odpowiedzi w tym terminie oznacza jej uznanie. Koszty naprawy, wymiany i odbioru Produktu ponosi Sprzedawca.</li>
        <li>Wobec Klientów niebędących Konsumentami ani Przedsiębiorcami na prawach konsumenta odpowiedzialność Sprzedawcy z tytułu rękojmi jest wyłączona; ich reklamacje rozpatrujemy na zasadach dobrej praktyki kupieckiej.</li>
        <li>Jeśli Produkt ma gwarancję producenta, jej warunki określa dokument gwarancyjny. Gwarancja nie wyłącza ani nie ogranicza uprawnień z tytułu niezgodności z umową.</li>
      </ol>

      <h2>§11. Pozasądowe rozwiązywanie sporów</h2>
      <p>
        Konsument może skorzystać z bezpłatnej pomocy miejskiego lub powiatowego rzecznika konsumentów, zwrócić się do Wojewódzkiego Inspektoratu Inspekcji Handlowej we Wrocławiu o wszczęcie mediacji lub o rozpoznanie sprawy przez stały polubowny sąd konsumencki. Informacje o tych sposobach są dostępne na stronie{" "}
        <a href="https://prawakonsumenta.uokik.gov.pl" target="_blank" rel="noopener">
          prawakonsumenta.uokik.gov.pl
        </a>
        . Skorzystanie z nich jest dobrowolne.
      </p>

      <h2>§12. Bezpieczeństwo Produktów</h2>
      <p>
        Na stronie Produktu podajemy dane producenta lub podmiotu odpowiedzialnego w UE oraz ostrzeżenia i informacje o bezpiecznym użyciu, jeśli są wymagane. Środki chemiczne należy stosować zgodnie z etykietą i kartą charakterystyki. Pytania o bezpieczeństwo Produktów prosimy kierować na dane z §2.
      </p>

      <h2>§13. Dane osobowe</h2>
      <p>
        Administratorem danych jest Sprzedawca. Zasady przetwarzania danych i prawa Klientów opisuje <Link href="/polityka-prywatnosci">Polityka prywatności</Link>, a pliki cookies – <Link href="/polityka-cookies">Polityka cookies</Link>.
      </p>

      <h2>§14. Postanowienia końcowe</h2>
      <ol>
        <li>Umowy zawierane są w języku polskim, według prawa polskiego. Regulamin nie wyłącza ani nie ogranicza praw Konsumenta wynikających z bezwzględnie obowiązujących przepisów, w szczególności Kodeksu cywilnego i ustawy o prawach konsumenta.</li>
        <li>Spory z Klientami niebędącymi Konsumentami ani Przedsiębiorcami na prawach konsumenta rozstrzyga sąd właściwy dla siedziby Sprzedawcy.</li>
        <li>Sprzedawca może zmienić Regulamin z ważnych przyczyn (np. zmiana przepisów, sposobów płatności lub dostawy). Do zamówień złożonych przed zmianą stosuje się dotychczasową wersję.</li>
      </ol>
    </Legal>
  );
}
