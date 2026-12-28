/**
 * Dane firmy. Wszystko z dotychczasowej strony sklepgrazka-wroclaw.pl.
 * UWAGA: na starej stronie glowna podawala ul. Kosciuszki 163e, a kontakt i stopka ul. Pradzynskiego 26c.
 * Przyjeto Pradzynskiego 26c (jest tez w klauzuli RODO) - do potwierdzenia z wlascicielka.
 */
export const site = {
  name: "Grażka",
  fullName: "Sklep Wielobranżowy „Grażka”",
  legalName: "Sklep Wielobranżowy „Grażka” Grażyna Panas",
  url: "https://www.sklepgrazka-wroclaw.pl",
  founded: 2016,
  address: {
    street: "ul. Prądzyńskiego 26c",
    postal: "50-433",
    city: "Wrocław",
    region: "woj. dolnośląskie",
    country: "PL",
  },
  phones: ["+48 728 824 689", "+48 609 705 856"],
  email: "pangrazyna@wp.pl",
  hours: [
    { days: "Poniedziałek – piątek", short: "Pn – Pt", open: "10:00", close: "18:00" },
    { days: "Sobota", short: "So", open: "09:00", close: "14:00" },
    { days: "Niedziela", short: "Nd", open: null, close: null },
  ],
  nip: "9221994506",
  regon: "366012850",
  /** Data obowiazywania regulaminu i polityk (zmien przy kazdej zmianie tresci). */
  legalDate: "28.12.2026",
  rzetelnaFirma: "https://wizytowka.rzetelnafirma.pl/013LTBJV",
  mapsQuery: "Prądzyńskiego 26c, 50-433 Wrocław",
} as const;

export const tel = (p: string) => "tel:" + p.replace(/\s/g, "");

export const features = [
  { title: "Najwyższa jakość", text: "Wybieramy tylko produkty, z których sami chcielibyśmy korzystać na co dzień." },
  { title: "Profesjonalna obsługa", text: "Doradzimy przy wyborze pościeli, porcelany czy chemii – w sklepie i przez telefon." },
  { title: "Przystępne ceny", text: "Dobra jakość nie musi kosztować fortuny. Sprawdź nasze ceny." },
  { title: "Przyjazna atmosfera", text: "Sklep z sąsiedztwa, w którym zawsze ktoś pomoże i chętnie porozmawia." },
  { title: "Szeroka oferta", text: "Od porcelany i pościeli po AGD, chemię z Niemiec i Włoch oraz artykuły ogrodowe." },
] as const;
