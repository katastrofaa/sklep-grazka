import type { Metadata } from "next";
import Link from "next/link";
import { Legal } from "@/components/legal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Zwroty i reklamacje",
  description: "14 dni na zwrot bez podawania przyczyny i 2 lata odpowiedzialności za wady. Jak zwrócić lub zareklamować towar ze sklepu Grażka.",
  alternates: { canonical: "/zwroty" },
};

export default function ReturnsPage() {
  const a = site.address;
  const to = `${site.legalName}, ${a.street}, ${a.postal} ${a.city}`;
  return (
    <Legal title="Zwroty i reklamacje" href="/zwroty" lead="Zwrot w 14 dni bez podawania przyczyny, reklamacja do 2 lat. Najszybciej – przynieś towar do sklepu przy Prądzyńskiego.">
      <h2>Zwrot w 14 dni – krok po kroku</h2>
      <ol>
        <li>W ciągu <strong>14 dni od otrzymania</strong> paczki napisz na <a href={`mailto:${site.email}`}>{site.email}</a>, że odstępujesz od umowy. Podaj numer zamówienia i numer konta do zwrotu pieniędzy. Możesz użyć wzoru poniżej, ale nie musisz.</li>
        <li>Odeślij towar w ciągu 14 dni od wysłania oświadczenia na adres: <strong>{to}</strong> – albo przynieś go do sklepu w godzinach otwarcia.</li>
        <li>Oddamy pieniądze w ciągu 14 dni, razem z kosztem dostawy do Ciebie (do wysokości najtańszej dostawy w sklepie). Zwrot idzie tą samą metodą płatności; przy pobraniu i gotówce – przelewem.</li>
      </ol>
      <p>
        Koszt odesłania paczki ponosisz Ty. Towar zapakuj tak, żeby nie uszkodził się w transporcie. Prawo zwrotu nie obejmuje m.in. otwartych środków chemicznych i kosmetyków oraz pościeli lub poduszek wyjętych z zapieczętowanej folii – szczegóły w §9 <Link href="/regulamin">Regulaminu</Link>.
      </p>

      <h2>Reklamacja – gdy towar jest wadliwy</h2>
      <ol>
        <li>Odpowiadamy za niezgodność towaru z umową, która ujawni się w ciągu <strong>2 lat</strong> od dostawy.</li>
        <li>Napisz na <a href={`mailto:${site.email}`}>{site.email}</a>, zadzwoń ({site.phones[0]}) albo przyjdź do sklepu. Podaj numer zamówienia lub dowód zakupu, opisz problem (najlepiej ze zdjęciem) i napisz, czego oczekujesz: naprawy, wymiany, obniżenia ceny albo zwrotu pieniędzy.</li>
        <li>Odpowiemy w ciągu <strong>14 dni</strong>. Koszty odbioru, naprawy lub wymiany pokrywamy my.</li>
        <li>Paczka przyszła uszkodzona? Jeśli możesz, spisz z kurierem protokół szkody – przyspieszy to sprawę, ale nie jest konieczne.</li>
      </ol>

      <h2>Wzór formularza odstąpienia od umowy</h2>
      <p>(formularz należy wypełnić i odesłać tylko w przypadku chęci odstąpienia od umowy)</p>
      <div className="card my-4 p-6 text-[15px] leading-relaxed">
        <p>Adresat: {to}, e-mail: {site.email}</p>
        <p>Ja/My(*) niniejszym informuję/informujemy(*) o moim/naszym(*) odstąpieniu od umowy sprzedaży następujących rzeczy: ……………………………………</p>
        <p>Data zawarcia umowy / odbioru(*): ……………… Numer zamówienia: ………………</p>
        <p>Imię i nazwisko konsumenta(-ów): ……………………………………</p>
        <p>Adres konsumenta(-ów): ……………………………………</p>
        <p>Numer konta do zwrotu płatności: ……………………………………</p>
        <p>Podpis konsumenta(-ów) (tylko jeżeli formularz jest przesyłany w wersji papierowej): ………………</p>
        <p className="mb-0">Data: ………………</p>
        <p className="mt-3 mb-0 text-sm">(*) Niepotrzebne skreślić.</p>
      </div>

      <h2>Spór? Pomoc dla konsumentów</h2>
      <p>
        Jeśli się nie porozumiemy, możesz bezpłatnie skorzystać z pomocy miejskiego lub powiatowego rzecznika konsumentów albo Wojewódzkiego Inspektoratu Inspekcji Handlowej we Wrocławiu – więcej na <a href="https://prawakonsumenta.uokik.gov.pl" target="_blank" rel="noopener">prawakonsumenta.uokik.gov.pl</a>.
      </p>
    </Legal>
  );
}
