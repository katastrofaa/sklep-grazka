/**
 * Katalog sklepu. To PRZYKLADOWE produkty (nazwy i ceny do podmiany): docelowo katalog przychodzi z Symplex Small Business
 * (eksport kartoteki towarow -> synchronizacja -> data/products.json, czytany przez lib/catalog.ts; zob. README.md).
 * Ceny w groszach, brutto. `sku` = kod towaru w Small Business (po nim lacza sie zamowienia z kartoteka).
 */
export type Product = {
  sku: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  /** Cena przed obnizka (brutto, grosze) - wyswietlana przekreslona. */
  oldPrice?: number;
  vat: 23 | 8 | 5 | 0;
  unit: string;
  stock: number;
  ean?: string;
  short: string;
  description: string;
  details?: [string, string][];
  badge?: "Nowość" | "Bestseller" | "Promocja";
  /** Opcjonalne zdjecie z public/ (np. /images/produkty/<sku>.webp). Bez zdjecia - elegancki kafelek w kolorach kategorii. */
  image?: string;
  /** Autor/licencja zdjecia, gdy licencja tego wymaga (np. Open Food Facts, CC BY-SA). */
  imageCredit?: string;
  /** Waga w kg - do wyboru gabarytu paczki. */
  weight: number;
  /** GPSR: producent albo podmiot odpowiedzialny w UE (nazwa, adres, e-mail lub strona). */
  producer?: string;
  /** GPSR: ostrzezenia i informacje o bezpiecznym uzyciu (np. z etykiety srodka chemicznego). */
  safety?: string;
};

/** Przykladowy katalog - pokazywany, dopoki data/products.json jest pusty. */
/**
 * Zdjecia przykladowe z Unsplash (darmowa licencja Unsplash) - tylko do testow wygladu.
 * Przed sprzedaza podmien na zdjecia prawdziwych towarow: zdjecie musi pokazywac to, co klient dostanie.
 */
const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;

export const sampleProducts: Product[] = [
  { sku: "POR-001", image: unsplash("1715690998785-20b918a6392e"), slug: "zastawa-obiadowa-biala-18", name: "Zastawa obiadowa biała, 18 el.", category: "porcelana", price: 18999, oldPrice: 22999, vat: 23, unit: "kpl.", stock: 6, short: "Klasyczna biel na 6 osób", description: "Zastawa obiadowa na 6 osób: talerze płaskie, głębokie i deserowe. Ponadczasowa biel, która pasuje do każdego wnętrza i nakrycia.", details: [["Elementy", "18"], ["Dla", "6 osób"], ["Zmywarka", "tak"]], badge: "Promocja", weight: 7 },
  { sku: "POR-002", image: unsplash("1514228742587-6b1558fcca3d"), slug: "kubek-porcelanowy-zlota-linia", name: "Kubek porcelanowy ze złotą linią", category: "porcelana", price: 2499, vat: 23, unit: "szt.", stock: 24, short: "Elegancki kubek 350 ml", description: "Porcelanowy kubek z delikatnym złotym zdobieniem. Idealny na prezent i do porannej kawy.", details: [["Pojemność", "350 ml"], ["Zmywarka", "nie (zdobienie)"]], badge: "Bestseller", weight: 0.4 },
  { sku: "POR-003", image: unsplash("1794814979387-36b0c57b03eb"), slug: "waza-ozdobna-kobalt", name: "Waza ozdobna, kobaltowy wzór", category: "porcelana", price: 8999, vat: 23, unit: "szt.", stock: 3, short: "Ręcznie zdobiona, 30 cm", description: "Ozdobna waza w kobaltowe wzory – efektowna dekoracja stołu i komody.", details: [["Wysokość", "30 cm"]], badge: "Nowość", weight: 1.6 },
  { sku: "POS-001", image: unsplash("1639690222445-595b0794bbd4"), slug: "posciel-satynowa-160x200", name: "Pościel satynowa 160×200", category: "posciele", price: 13999, vat: 23, unit: "kpl.", stock: 10, short: "Gładka satyna bawełniana", description: "Komplet pościeli z satyny bawełnianej: poszwa 160×200 i dwie poszewki 70×80. Miękka, przewiewna i przyjemna w dotyku.", details: [["Rozmiar", "160×200 + 2× 70×80"], ["Materiał", "100% bawełna"]], badge: "Bestseller", weight: 1.3 },
  { sku: "POS-002", image: unsplash("1734553529922-bc020a21643b"), slug: "koc-miekki-150x200", name: "Koc mięciutki 150×200", category: "posciele", price: 7999, oldPrice: 9499, vat: 23, unit: "szt.", stock: 14, short: "Ciepły koc na kanapę", description: "Miękki, ciepły koc na chłodne wieczory. Nie mechaci się i świetnie znosi pranie.", details: [["Rozmiar", "150×200"]], badge: "Promocja", weight: 1.1 },
  { sku: "POS-003", image: unsplash("1629949009710-2df14c41a72e"), slug: "poduszka-antyalergiczna-50x60", name: "Poduszka antyalergiczna 50×60", category: "posciele", price: 4999, vat: 23, unit: "szt.", stock: 20, short: "Do prania w 60°C", description: "Poduszka z wypełnieniem antyalergicznym, którą można prać w 60°C.", details: [["Rozmiar", "50×60"]], weight: 0.8 },
  { sku: "OBR-001", image: unsplash("1586718520704-f7f9db04b8c0"), slug: "obrus-plamoodporny-140x220", name: "Obrus plamoodporny 140×220", category: "obrusy", price: 6999, vat: 23, unit: "szt.", stock: 12, short: "Łatwy w czyszczeniu", description: "Obrus z powłoką plamoodporną – wystarczy przetrzeć. Na co dzień i od święta.", details: [["Rozmiar", "140×220"]], badge: "Bestseller", weight: 0.7 },
  { sku: "OBR-002", image: unsplash("1675129442917-d847387948f5"), slug: "obrus-lniany-okragly-160", name: "Obrus lniany okrągły Ø160", category: "obrusy", price: 8499, vat: 23, unit: "szt.", stock: 5, short: "Naturalny len", description: "Okrągły obrus z naturalnego lnu – ciepły, przytulny klimat w jadalni i na tarasie.", details: [["Średnica", "160 cm"], ["Materiał", "len"]], badge: "Nowość", weight: 0.6 },
  { sku: "OBR-003", image: unsplash("1763463608554-1a1d7ec7147b"), slug: "bieznik-swiateczny", name: "Bieżnik ze złotą nicią", category: "obrusy", price: 3999, vat: 23, unit: "szt.", stock: 9, short: "40×140 cm", description: "Elegancki bieżnik ze złotą nicią – szybka odmiana stołu na święta i przyjęcia.", details: [["Rozmiar", "40×140"]], weight: 0.3 },
  { sku: "AGD-001", image: unsplash("1788238025571-31c4310a4f7e"), slug: "czajnik-elektryczny-1-7l", name: "Czajnik elektryczny 1,7 l", category: "agd", price: 11999, vat: 23, unit: "szt.", stock: 7, short: "Stal nierdzewna, 2200 W", description: "Szybki czajnik ze stali nierdzewnej z filtrem kamienia i automatycznym wyłączaniem.", details: [["Pojemność", "1,7 l"], ["Moc", "2200 W"]], weight: 1.4 },
  { sku: "AGD-002", image: unsplash("1622818426197-d54f85b88690"), slug: "blender-kielichowy", name: "Blender kielichowy 1,5 l", category: "agd", price: 17999, oldPrice: 19999, vat: 23, unit: "szt.", stock: 4, short: "Do koktajli i zup", description: "Mocny blender z kielichem 1,5 l – koktajle, zupy krem i kruszenie lodu.", details: [["Moc", "1000 W"], ["Kielich", "1,5 l"]], badge: "Promocja", weight: 3.2 },
  { sku: "AGD-003", image: unsplash("1574269910231-bc508bcb68ae"), slug: "zelazko-parowe", name: "Żelazko parowe 2400 W", category: "agd", price: 13999, vat: 23, unit: "szt.", stock: 6, short: "Ceramiczna stopa", description: "Żelazko z ceramiczną stopą i mocnym uderzeniem pary – szybkie prasowanie bez zagnieceń.", details: [["Moc", "2400 W"]], weight: 1.5 },
  { sku: "CHE-001", image: unsplash("1582735689369-4fe89db7114c"), slug: "proszek-do-prania-niemiecki-5kg", name: "Proszek do prania (Niemcy) 5 kg", category: "chemia", price: 5499, vat: 23, unit: "szt.", stock: 30, short: "Do białego i kolorów", description: "Niemiecki proszek do prania o wysokiej wydajności – czyste pranie nawet w niskiej temperaturze.", details: [["Waga", "5 kg"], ["Pochodzenie", "Niemcy"]], badge: "Bestseller", weight: 5.2 },
  { sku: "CHE-002", image: unsplash("1604335398980-ededcadcc37d"), slug: "kapsulki-do-prania-60", name: "Kapsułki do prania, 60 szt.", category: "chemia", price: 6499, vat: 23, unit: "op.", stock: 18, short: "Chemia włoska", description: "Kapsułki do prania z chemii włoskiej – wygodne dozowanie i świeży zapach.", details: [["Ilość", "60 szt."], ["Pochodzenie", "Włochy"]], weight: 1.6 },
  { sku: "CHE-003", image: unsplash("1758273238415-01ec03d9ef27"), slug: "plyn-do-podlog-voigt", name: "Płyn do mycia podłóg VOIGT 1 l", category: "chemia", price: 2999, vat: 23, unit: "szt.", stock: 22, short: "Chemia profesjonalna", description: "Profesjonalny koncentrat do mycia podłóg – wydajny i bez smug.", details: [["Pojemność", "1 l"]], weight: 1.1 },
  { sku: "CHE-004", image: unsplash("1768228542712-0d68063ec9a9"), slug: "barwnik-do-tkanin-simplicol", name: "Barwnik do tkanin SIMPLICOL", category: "chemia", price: 2299, vat: 23, unit: "szt.", stock: 15, short: "Odnów kolor ubrań", description: "Barwnik do tkanin SIMPLICOL – przywróć kolor ulubionym ubraniom w pralce.", weight: 0.3, badge: "Nowość" },
  { sku: "OGR-001", image: unsplash("1642952273588-ed6fa28870ac"), slug: "ziemia-uniwersalna-50l", name: "Ziemia uniwersalna 50 l", category: "dom-i-ogrod", price: 2499, vat: 8, unit: "szt.", stock: 25, short: "Do kwiatów i warzyw", description: "Uniwersalne podłoże do roślin doniczkowych, balkonowych i ogrodowych.", details: [["Pojemność", "50 l"]], weight: 18 },
  { sku: "OGR-002", image: unsplash("1588440691140-09155c1be58a"), slug: "doniczka-ceramiczna-20cm", name: "Doniczka ceramiczna Ø20", category: "dom-i-ogrod", price: 3499, vat: 23, unit: "szt.", stock: 12, short: "Szkliwiona, z podstawką", description: "Szkliwiona ceramiczna doniczka z podstawką – do mieszkania i na balkon.", details: [["Średnica", "20 cm"]], weight: 1.4 },
  { sku: "OGR-003", image: unsplash("1683234803952-bd650e04dcf3"), slug: "sloiki-z-zakretkami-0-9l-8", name: "Słoiki z zakrętkami 0,9 l, 8 szt.", category: "dom-i-ogrod", price: 3999, vat: 23, unit: "op.", stock: 16, short: "Na domowe przetwory", description: "Komplet 8 słoików 0,9 l z zakrętkami – na przetwory, ogórki i kompoty.", details: [["Pojemność", "0,9 l"], ["Ilość", "8 szt."]], weight: 3.6 },
];

export const bySku = (list: Product[], sku: string) => list.find((p) => p.sku === sku);
