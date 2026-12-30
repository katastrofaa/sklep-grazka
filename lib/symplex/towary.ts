/**
 * Parser eksportu kartoteki towarow z Symplex Small Business (CSV, separator ;, UTF-8 albo Windows-1250).
 * Wspolny dla `npm run symplex:import` (Node uruchamia ten plik bez kompilacji) i dla POST /api/symplex/products.
 * Bez importow wartosci - tylko typy, zeby Node mogl go wczytac bezposrednio.
 */
import type { Product } from "../products";

/** Dane, ktorych nie ma w SB (opisy, zdjecia, kategorie) - plik data/symplex/opisy.json, klucz = kod towaru. */
export type Extra = Record<string, Partial<Pick<Product, "category" | "short" | "description" | "details" | "badge" | "image" | "imageCredit" | "weight" | "oldPrice" | "producer" | "safety">>>;

/** Nazwy kolumn w eksporcie (wielkosc liter i polskie znaki bez znaczenia). Dopisz, jesli SB nazywa je inaczej. */
const COLUMNS: Record<string, string[]> = {
  // drugie nazwy: eksport w formacie osCommerce / Easy Populate (plik SKLEP.CSV, separator tabulator, ISO-8859-2)
  sku: ["kod", "symbol", "indeks", "kod towaru", "v_products_model"],
  name: ["nazwa", "nazwa towaru", "v_products_name_1"],
  price: ["cena brutto", "brutto", "cena detaliczna brutto", "cena", "v_products_price"],
  vat: ["vat", "stawka vat", "stawka", "v_tax_class_title"],
  stock: ["stan", "ilosc", "stan magazynowy", "v_products_quantity"],
  unit: ["jm", "j.m.", "jednostka", "v_products_description_1"],
  ean: ["ean", "kod kreskowy"],
  category: ["grupa", "kategoria", "grupa towarowa"],
  weight: ["waga", "masa"],
  producer: ["producent", "dostawca"],
};

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").trim();
const slugify = (s: string) => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const num = (s: unknown) => Number(String(s ?? "").replace(/\s/g, "").replace(",", "."));

function rows(text: string, sep: string) {
  const out: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === sep) {
      row.push(cell);
      cell = "";
    } else if (c === "\n") {
      row.push(cell.replace(/\r$/, ""));
      out.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  if (cell || row.length) {
    row.push(cell);
    out.push(row);
  }
  return out.filter((r) => r.some((x) => x.trim()));
}

/**
 * SB czesto zapisuje w Windows-1250, eksport SKLEP.CSV jest w ISO-8859-2. Gdy UTF-8 daje znaki zastepcze,
 * bierzemy to kodowanie 8-bitowe, ktore daje mniej dziwnych znakow (Ś i Ą z jednego to ¦ i ˇ w drugim).
 */
export function decode(raw: Uint8Array) {
  let text = new TextDecoder("utf-8").decode(raw);
  if (text.includes("\uFFFD")) {
    const odd = (t: string) => (t.match(/[¦ˇ¬¶±¼]/g) ?? []).length;
    const cp = new TextDecoder("windows-1250").decode(raw);
    const iso = new TextDecoder("iso-8859-2").decode(raw);
    text = odd(iso) < odd(cp) ? iso : cp;
  }
  return text.replace(/^\uFEFF/, "");
}

export function parseTowary(raw: Uint8Array, extra: Extra = {}): Product[] {
  const text = decode(raw);
  const [head, ...body] = rows(text, text.split("\n", 1)[0].includes("\t") ? "\t" : ";");
  if (!head) throw new Error("Pusty plik eksportu.");
  const idx: Record<string, number> = {};
  for (const [k, names] of Object.entries(COLUMNS)) idx[k] = head.findIndex((h) => names.includes(norm(h)));
  for (const k of ["sku", "name", "price"]) if (idx[k] < 0) throw new Error(`Brak kolumny "${k}". Nagłówki w pliku: ${head.join(" | ")}`);
  const col = (r: string[], k: string) => (idx[k] >= 0 ? (r[idx[k]] ?? "").trim() : "");

  const seen = new Set<string>();
  const products: Product[] = [];
  for (const r of body) {
    const sku = col(r, "sku");
    // gwiazdka na poczatku nazwy = towar wycofany w kasie (nieaktywny) - nie pokazujemy go w sklepie
    if (col(r, "name").startsWith("*")) continue;
    const name = prettyName(col(r, "name"));
    const price = Math.round(num(col(r, "price")) * 100);
    if (!sku || !name || !(price > 0) || SKIP.test(key(name))) continue;
    const e = extra[sku] ?? {};
    const vat = num(col(r, "vat").replace(/[^\d,.]/g, "")) || 23;
    const group = slugify(col(r, "category"));
    let slug = slugify(name) || slugify(sku);
    while (seen.has(slug)) slug += "-" + slugify(sku);
    seen.add(slug);
    products.push({
      sku,
      slug,
      name,
      category: e.category ?? (CATEGORY_SLUGS.includes(group) ? group : guessCategory(name)),
      price,
      oldPrice: e.oldPrice,
      vat: ([23, 8, 5, 0] as const).find((v) => v === vat) ?? 23,
      unit: unitOf(col(r, "unit")),
      stock: Math.max(0, Math.floor(num(col(r, "stock")) || 0)),
      ean: col(r, "ean") || (/^(\d{8}|\d{13})$/.test(sku) ? sku : undefined),
      short: e.short ?? "",
      description: e.description ?? name,
      details: e.details,
      badge: e.badge,
      image: e.image,
      imageCredit: e.imageCredit,
      weight: num(col(r, "weight")) || e.weight || 1,
      producer: col(r, "producer") || e.producer,
      safety: e.safety,
    });
  }
  return products;
}

/* ------------------------------------------------------------------------------------------------
 * Kategorie z nazwy towaru. Eksport z kasy nie ma grup (wszystko "Magazyn 0"), wiec kategorie wynikaja
 * ze slow w nazwie. Reguly sa sprawdzane po kolei - pierwsza pasujaca wygrywa, dlatego najpierw idą
 * wyjatki ("czajnik elektryczny" -> AGD, "ręcznik papierowy" -> sprzątanie), a na koncu marki.
 * Wzorzec = poczatek slowa albo fraza, bez polskich znakow i wielkich liter (KUBEK pasuje do "kubek", "kubki" nie).
 * Wlasna kategoria dla konkretnego towaru: data/symplex/opisy.json -> { "<kod>": { "category": "..." } }.
 * Slugi musza zgadzac sie z lib/categories.ts.
 * ---------------------------------------------------------------------------------------------- */
export const CATEGORY_SLUGS = ["garnki", "kuchnia", "pieczenie", "przechowywanie", "porcelana", "obrusy", "posciele", "agd", "chemia", "sprzatanie", "kosmetyki", "odziez", "dekoracje", "dom-i-ogrod"];

const RULES: [string, string][] = [
  // wyjatki - frazy, ktore inaczej trafilyby w zla kategorie
  ["dekoracje", "SWIECA LED|SWIECZKA LED|SWIECZKI LED|SWIECE LED|LAMPKI CHOINK|LAMPKI LED CHOINK|LANCUCH CHOINK|SWIATELKA|ZAWIESZKA CHOINK"],
  ["agd", "CZAJNIK ELEKTR|SUSZARKA DO WLOS|WAGA LAZIENK|WAGA OSOBOW|MASZYNKA DO STRZYZ|MASZYNKA DO MIESA ELEKTR|TERMOMETR ELEKTR"],
  ["kosmetyki", "PASTA DO ZEB|ZEL POD PRYSZNIC|ZEL DO WLOS|ZEL DO GOLENIA|ZEL DO HIGIENY|ZEL INTYM|ZEL DO MYCIA TWARZY|ZEL DO MYCIA RAK|ZEL DO MYCIA SILNIE|ZEL ANTYBAKT|PLYN MICELAR|PLYN DO PLUKANIA UST|PLYN DO HIGIENY|PLYN DO DEMAKIJ|PLYN DO KAPIELI|SZCZOTKA DO WLOS|SZCZOTECZKA DO ZEB|SZCZOTECZK|GUMKA DO WLOS|GUMKI DO WLOS|WODA TOALET|WODA MICELAR|WODA KOLONSKA|WODA PO GOLENIU|PERFUMOWANA|MYDLO W PLYNIE|PATYCZKI HIGIEN|PATYCZKI KOSMET|CHUSTECZKI NAWIL|CHUSTECZKI HIGIEN|CHUSTECZKI DLA DZIECI|CHUSTECZKI DO HIGIENY|CHUSTECZKI DO DEMAK|RECZNIKI KOSMET|PLATKI KOSMET|PIANKA DO GOLENIA|PIANKA DO WLOS|PIANKA DO MYCIA TWARZY|MASZYNKA DO GOLENIA|MASZYNKI DO GOLENIA|SOL DO KAPIELI|KULE DO KAPIELI|TABLETKI DO PROTEZ|SPRAY DO WLOS|LAKIER DO WLOS|MGIELK|PLASTR|PLASTER|PUMEKS|FROTK|RECKAWICA DO SAMOOP|REKAWICA DO SAMOOP"],
  ["chemia", "ZEL DO PRANIA|ZEL DO WC|ZEL DO ZMYW|ZEL DO CZYSZ|ZEL DO PRZYPAL|ZEL DO MYCIA NACZYN|ZEL DO UDRAZ|ZEL DO KUCHEN|ZEL DO LAZ|ZEL DO PIEKAR|MYDLO GALAS|MYDELKO DO ODPLAM|MYDLO DO PRANIA|MYDLO DO ODPLAM|CHUSTECZKI DO MEBLI|CHUSTECZKI DO CZYSZCZ|CHUSTECZKI DO OKULAR|CHUSTECZKI DO EKRAN|CHUSTECZKI DO PRANIA|CHUSTECZKI WYLAPUJ|CHUSTECZKI DO SKOR|CHUSTECZKI DO PODLOG|TABLETKI DO|KULA DO SUSZARKI|KULKI DO SUSZARKI|PASTA DO BUT|PASTA DO CZYSZCZ|PASTA DO PODLOG|PASTA BHP|PIANKA DO STALI|PIANKA DO CZYSZCZ|PIANKA DO TAPICER|PIANKA DO DYWAN|KOSTKA DO WC|KOSTKA WC|ZAWIESZKA DO WC|ZAWIESZKA WC|KRAZKI DO WC|SPRAY DO|PLYN DO|PLYNY DO|SOL DO ZMYW|SOL DO ZMIEKCZ|SOL REGENER"],
  ["sprzatanie", "SZNUR DO BIEL|SZNUREK DO BIEL|LINKA DO BIEL|KOSZ NA BIEL|RECZNIK PAPIER|RECZNIKI PAPIER|RECZNIK KUCHENNY PAPIER|RECZNIK SKLADK|RECZNIKI SKLADK|RECZNIK ZZ|PAPIER TOALET|WORKI NA SMIECI|WOREK NA SMIECI|WORKI DO KOSZA|WORKI DO ODKURZ|KOSZ NA SMIECI|KOSZ NA PRANIE|KOSZ NA BIELIZ|KOSZ DO SEGREG|KOSZ PEDAL|DESKA DO PRASOW|POKROWIEC NA DESK|SUSZARKA NA PRANIE|SUSZARKA BALKON|SUSZARKA SUFIT|SUSZARKA DO UBRAN|SUSZARKA DO BIELIZNY|SUSZARKA STOJ|SUSZARKA LAZIENK|SUSZARKA NA GRZEJ|SUSZARKA PIONOWA|SUSZARKA ROZKLAD|SUSZARKA WISZACA|SZCZOTKA WC|SZCZOTKA DO WC|SZCZOTKA DO UBRAN|SZCZOTKA DO OBUW|SZCZOTKA DO BUT|SZCZOTKA DO PODLOG|SZCZOTKA DO SZOR|SZCZOTKA DO DYWAN|SZCZOTKA ZE SZUF|REKAWICE GUM|REKAWICE NITRYL|REKAWICE LATEKS|REKAWICE WINYL|REKAWICE FOLIOW|REKAWICE OGROD|REKAWICE ROBOCZ|REKAWICE DO SPRZAT|REKAWICE DOMOW|REKAWICE JEDNOR"],
  ["kuchnia", "WYCISKARKA RECZN|KUBEK DO MIKROF|MATA DO SUSZ|SUSZARKA DO NACZYN|SUSZARKA NA NACZYN|SUSZARKA DO SZTUC|SUSZARKA DO SALAT|SUSZARKA DO GRZYB|SUSZARKA DO OWOC|WAGA KUCHEN|MASZYNKA DO MIES|MASZYNKA DO MAKAR|MASZYNKA DO MIELENIA|PODKLADKA POD GARN|PODKLADKI POD GARN|PODSTAWKA POD GARN|REKAWICA KUCHEN|REKAWICA DO PIEKAR|REKAWICA OCHRON|REKAWICE KUCHEN|KUBEK TERM|KUBEK DO MIERZ|DZBANEK FILTR|DZBANEK Z FILTR|WKLAD FILTR|FILTR DO WODY|TERMOMETR DO MIES|TERMOMETR KUCHEN|TERMOMETR DO WEDZ|TERMOMETR DO CUKR|TERMOMETR DO WINA|TERMOMETR DO GRILL|TERMOMETR DO DZEM|STOJAK NA NOZE|STOJAK NA PRZYPR|STOJAK NA RECZNIK PAP|STOJAK DO NOZY|DESKA DO KROJ|DESKA KUCHEN|DESKA DO SERW|DESKA DO MIES|DESKA DO CHLEB|DESKA BAMBUS|DESKA DREWN|DESKA SZKLANA|DESKA PLASTIK|DESKA DO PIZZY|DESKA DO SERA|WORECZKI DO ZAMRAZ|NOZYCE KUCH|NOZYCZKI KUCH|NOZYCE DO DROBIU|NOZYCE DO ZIOL"],
  ["pieczenie", "WORECZKI DO PIECZ|WORECZKI DO ZDOB|WORECZKOW DO ZDOB|WORECZEK DO ZDOB|REKAW DO PIECZ|PAPIER DO PIECZ|MATA DO PIECZ|MATA DO MAKAR|MATA SILIKON|MATA TEFLON|NACZYNIE ZARO|NACZYNIA ZARO|NACZYNIE DO ZAPIEK|NACZYNIE DO PIECZ|NACZYNIE CERAM|NACZYNIE ZAROODP|ZAROODPORN|PODKLADKA POD TORT|PODKLADKI POD TORT|TERMOMETR DO PIECZ|TERMOMETR DO PIEKARN|TERMOMETR PIEKARN|KAMIEN DO PIZZY|PAPILOT|BABECZK|FOREMKI|FOREMEK"],
  ["przechowywanie", "OPENSTORE|BASESTORE|TOREBKI NA MROZ|TOREBKI DO MROZ|TOREBKI SNIAD|TOREBKI STRUN|TOREBKI DO ZAMRAZ|TOREBKI NA ZYWN|TOREBKI SPOZ|TOREBKI FOLIOW|WORECZKI STRUN|WORECZKI SNIAD|WORECZKI NA ZYWN|WORECZKI DO ZYWN|WORECZKI DO MROZ|WORECZKI NA MROZ|WORECZKI FOLIOW|WORECZKI ZAMYK|WORECZKI Z ZAMKN|WORECZKI DO PRZECH|WORECZKI PAPIER|KOSZYK NA CHLEB|KOSZYK DO CHLEB|KOSZYK NA PIECZ|WKLAD DO SZUFL"],
  ["dekoracje", "WKLAD DO ZNICZ|WKLADY DO ZNICZ|TOREBKA PREZENT|TOREBKA OZDOB|TOREBKA SWIAT|TOREBKA FOLIOW Z|TOREBKA PAPIEROWA OZDOB|PAPIER PREZENT|PAPIER DO PAKOW|PAPIER OZDOB|PUDELKO OZDOB|PUDELKO PREZENT|OLEJEK ZAPACH|PATYCZKI ZAPACH|WOSK ZAPACH|SZTUCZNE OGNIE|ZIMNE OGNIE|KWIAT SZTUCZ|KWIATY SZTUCZ|BUKIET|WIENIEC|WIANEK|STROIK"],
  ["odziez", "REKAWICZKI|SKARPET"],
  // slowa ogolne
  ["odziez", "RAJSTOP|STOPKI|STOPEK|FIGI|MAJTK|BOKSERK|PODKOLAN|LEGGIN|KAPCI|KAPCIE|BIUSTONOSZ|PODKOSZUL|CZAPK|SZALIK|KOMINIAR|PIZAM|PIDZAM|KOSZUL|BLUZK|BLUZA|SLIPY|POCZOCH|ZAKOLAN|GETR|KAMIZELK|CHUSTA|APASZK|PASEK DO SPOD|SZELK|PODSLIPK|HALK|KALESON|BIELIZN|KLAPKI|KLAPK|OBUWIE|BUTY|WKLADKI DO BUT|SKARPETK|PODKOLANOWK|PONCZOCH|LEGINS|MITENK|NAUSZNIK|BERET|KAPELUSZ|PELERYN|PONCZO|PELERYNA|PARASOLKA"],
  ["garnki", "GARNEK|GARNKI|GARNKOW|GARNUSZ|PATELN|RONDEL|RONDL|POKRYWA|POKRYWK|POKRYWY|CZAJNIK|KAWIARK|WOK|SZYBKOWAR|KOCIOLEK|KOCIOLK|PAROWAR|BRYTFAN|GRILLOW|TAJIN|KASEROL|IMBRYK|ZAPARZACZ|DZEZWA|TYGIEL|TYGIELEK|RYNKA|SAGANEK|BEMAR|NAKLADKA DO GOT|DUSZAK|PATELNIA|GARNKA"],
  ["porcelana", "KUBEK|BULIONOWK|NACZYNKO|MISA|MISY|KPL OBIAD|KPL. OBIAD|KPL DESER|KPL. DESER|KPL KAW|KPL DO KAW|KPL DO HERB|KPL HERB|KPL SZKLAN|KPL KIELISZ|KPL FILIZ|KPL FILZ|KPL TALERZ|KPL SALATER|KPL MISEK|KPL MISECZ|KPL KUBK|KPL SPODK|KPL KUFLI|KPL CZAREK|KPL PUCHAR|KPL SOLNICZ|KUBKI|KUBKOW|KUBECZEK|TALERZ|TALERZE|TALERZYK|MISKA|MISKI|MISECZK|MISEK|DZBAN|DZBANEK|DZBANKI|DZBANUSZEK|SALATERK|FILIZAN|FILZAN|FILIZANEK|SZKLANK|SZKLANEK|KIELISZ|KIELICH|PATERA|PATERY|PATERK|CUKIERNIC|POLMISEK|POLMISK|POLMISKOW|MASELNIC|NACZYNIE|NACZYNIA|WAZA|WAZY|SOSJER|SERWIS|ZASTAW|KARAFK|SPODEK|SPODK|SPODECZK|KUFEL|KUFLE|KUFL|SOLNICZK|PIEPRZNICZK|PRZYPRAWNIK|PRZYPRAWNICZK|MLECZNIK|MLECZNICZK|KOMPLET KAW|KOMPLET OBIAD|KOMPLET HERB|KOMPLET SNIAD|KOMPLET DO KAW|KOMPLET DO HERB|KOMPLET DESER|KOMPLET TALERZ|ZESTAW PORCEL|ZESTAW TALERZ|ZESTAW DO KAW|ZESTAW DO HERB|ZESTAW KUBK|ZESTAW SZKLAN|ZESTAW KIELISZ|PORCELAN|TACA|TACE|TACKA|TACKI|OWOCARK|BOMBONIER|KOKILK|RAMEKIN|JAJECZNIK|KIELISZKI|SZKLANKI|MIODNICZK|MIODNIK|SALATERKI|SALATERKA|CZARK|CZARKA|CZARECZK|AMFORK|KOMPOTIER|LAMPKA DO WINA|LAMPKI DO WINA|KIELISZKOW|KRYSZTAL|PUCHAR|PUCHARK|ZASTAWA|ZESTAW SPOD"],
  ["pieczenie", "FORMA|FORMY|FOREMKA|TORTOWNIC|BLACHA|BLACHY|KESZON|RANT|PEDZEL|PEDZELEK|WYKRAWACZ|WYKROJNIK|SZPRYCA|TUTKA|TYLKA|KEKSOWK|BABKA|RUSZT|OBRECZ DO|STEMPEL|RADELK|WALKOWNIC|DEKORATOR|STOJAK NA TORT|STOJAK DO TORT|PATERA NA TORT|PODKLADKA POD CIAST|TACKA NA CIAST|SITO DO MAKI|PRZESIEW|SZPATUL|SZPACHELK|DROZDZE|NOZ DO TORT|LOPATKA DO TORT|LOPATKA DO CIAST|TRZEPACZK|MIESZADL"],
  ["kuchnia", "NOZ |NOZE|NOZY |NOZYK|NOZ-|TASAK|DESKA|DESKI|TARKA|TARKI|LYZKA|LYZKI|LYZECZK|LYZEK|WIDELEC|WIDELC|WIDELCZYK|SZTUCC|SITKO|SITO|CEDZAK|DURSZLAK|MLYNEK|MLYNK|LOPATKA|LOPATKI|NABIERK|CHOCHL|WAZOWK|SZCZYPC|WYCISKACZ|OTWIERACZ|KORKOCIAG|OBIERACZK|OBIERAK|PRASKA|TLUCZEK|TLUCZK|WALEK|WALKI|NOZYCE|KRAJALNIC|SZATKOWNIC|ROZDRABNIACZ|MOZDZIERZ|LEJEK|LEJKI|MIARKA|MIARKI|MIARECZK|TERMOMETR DO|MINUTNIK|FARTUCH|OSELKA|OSTRZALK|OSTRZARK|ZESTAW BARMAN|SLOMK|SLOMEK|WYKALACZK|SZPIKULC|SZASZLYK|ROZEN|DRYLOWNIC|JAJOWAR|KRAJACZ|SPIRALIZER|MANDOLIN|ZAPARZACZK|ZGNIATACZ|MIESZALNIK|SZUFELKA DO|NAKLUWACZ|STOJAK NA|OCIEKACZ|ODCIEKACZ|SUSZARKA|WAGA|UBIJAK|SZUMOWK|STOLNIC|DZIADEK DO|SIEKACZ|MATEWK|WIROWK|SOKOWNIK|PIEROGOWNIC|PIEROZNIC|MAKUTR|PRZECIERAK|MENAZK|SHAKER|WINOMIERZ|NICI WEDLIN|KSZTALTOWNIK|KOSZYCZEK DO|ZAPARZ|DOZOWNIK DO OLIW|DOZOWNIK DO OCT|BUTELKA NA OLIW|MLYNEK DO|PODSTAWKA NA JAJ|KOSZYK DO SMAZ|SIATKA DO|PATYCZKI DO SZASZ|PATYCZKI DO JEDZ|PALECZKI|NARZEDZIA KUCH|PRZYBORY KUCH|RECZNIK DO NACZYN|WIESZAK NA RECZNIK KUCH|RELING|ROLKA DO"],
  ["przechowywanie", "POJEMNIK|POJEMNICZEK|POJEMNICZK|SLOIK|SLOIKI|SLOJ|SLOJE|BUTELK|BUTELECZK|CHLEBAK|ZAKRETK|ZAKRETEK|WIECZK|WIEKO|WIECZKA|ORGANIZER|TERMOS|LUNCH|BIDON|SNIADANIOW|KOSZYK|KOSZYKI|KOSZYCZEK|PUSZKA|PUSZKI|KORK|KOREK|GASIOR|BALON SZKL|BECZK|BECZULK|SKRZYNK|KUFER|KUFEREK|PUDLO|PUDELKO|PUDELK|SZKATULK DO PRZECH|FOLIA|WORECZKI|WORECZEK|TOREBKI|CLIP|KLIPS DO|SPINACZ DO TOREB|DOZOWNIK|PIERSCIEN|ETYKIET|KOSZ"],
  ["obrusy", "OBRUS|OBRUSY|BIEZNIK|SERWET|SERWETK|SERWETNIK|CERAT|PODKLADK|PODKLADKI|NAKRYCIE|MATA SLOMK|MATA NA STOL|MATA STOL|MATA POD TALERZ|MATY STOL|OSLONA NA STOL|FOLIA NA STOL|KOSZULKA NA STOL"],
  ["posciele", "POSCIEL|POSZEW|POSZW|KOC|KOCE|KOCYK|PODUSZK|PODUSZEK|KOLDR|KOLDER|PRZESCIERADL|NARZUT|RECZNIK|RECZNIKI|RECZNIKOW|SZLAFROK|PLED|NAKLADKA NA MATER|OCHRANIACZ NA MATER|MATERAC|FIRANK|FIRANA|ZASLON|DYWAN|CHODNIK|DYWANIK|MATA LAZIENK|MATA DO WANNY|MATA ANTYPOSLIZG|MATA POD PRYSZNIC|KOMPLET LAZIENK|DYWANIK LAZIENK|POKROWIEC NA KANAP|POKROWIEC NA FOTEL|POKROWIEC NA KRZESL|NARZUTA|JASIEK|KAPA|ZASLONA PRYSZNIC|ZASLONA LAZIENK|MOSKITIER"],
  ["chemia", "PLYN|PLYNY|PROSZEK|PROSZKI|MLECZKO|ODKAMIEN|WYBIELACZ|ODPLAM|ODSWIEZACZ|KAPSULKI|KAPSULK|PLUKAN|KROCHMAL|IMPREGNAT|NABLYSZCZ|BARWNIK|FARBA DO TKANIN|ODTLUSZCZ|UDRAZNIACZ|ODRDZEWIACZ|PASTA DO|PIANKA DO|SPRAY|AEROZOL|PERSIL|ARIEL|LENOR|FAIRY|AJAX|CIF|VANISH|SIDOLUX|TYTAN|FROSCH|SIMPLICOL|NANOMAX|VOIGT|DOMESTOS|PRONTO|KRET|BREF|PERWOLL|SILAN|COCCOLINO|DOSIA|VIZIR|BONUX|LUDWIK|BECKMANN|BECCMANN|HEITMANN|CILLIT|GENERAL FRESH|AIR WICK|AIRWICK|GLADE|BRAVO|SOFIN|ORO|MELT|KALA|CLIN|MR MUSCLE|MR PROPER|MR. PROPER|DUCK|HARPIC|FINISH|SOMAT|CALGON|GALAX|PUR|YPLON|SAMA|GOSIA|KULKA|WC |LAKMA|STARWAX|EMULSJA|POLISH|PIELEGNACJ|CZYSZCZ|MYCIA|PRANIA|PRANIE|PIORA|ZMYWAR|SWIEZOSC|ZAPACH DO"],
  ["agd", "ZELAZKO|MIKSER|BLENDER|TOSTER|OPIEKACZ|GOFROWNIC|ROBOT|EKSPRES|FRYTKOWNIC|ODKURZACZ|GRZEJNIK|GRZALK|TERMOWENTYLATOR|WENTYLATOR|ZAROWK|ZAROWKA|ZAROWEK|BATERI|LATARK|PRZEDLUZACZ|LAMPK|LAMPA|LAMPKA|LADOWARK|KABEL|ROZGALEZIACZ|AKUMULATOR|GNIAZDO|GNIAZDK|WTYCZK|ZEGAR|ZEGAREK|BUDZIK|RADIO|SLUCHAWK|PILOT|SWIETLOWK|LED|KALKULATOR|LOKOWK|PROSTOWNIC|GOLARK|DEPILATOR|SOKOWIRÓWK|SOKOWIROWK|WYCISKARK|MALAKSER|MASZYNKA DO|CZAJNIK ELEK|PRALK|LODOWK|KUCHENKA|PLYTA INDUK|PIEKARNIK|MIKROFAL|NAWILZACZ|OCZYSZCZACZ POW|SUSZARKA ELEK|ELEKTRYCZN|USB|PHILIPS|PANASONIC|DURACELL|MAXELL|ENERGIZER|VARTA|GP |CAMELION|ESPERANZA|TADAR ELEK|ADLER|CAMRY|MESKO|ZELMER|BOSCH|PRINCESS|SENCOR|ELDOM|AMICA"],
  ["sprzatanie", "MOP|MOPA|MOPY|SZCZOTK|SZCZOTECZKA DO|MIOTL|MIOTEL|ZMIOTK|SZUFELK|WIADR|GABK|ZMYWAK|ZMYWAKI|DRUCIAK|SCIERK|SCIERECZK|SCIERKA|SCIEREK|CZYSCIK|REKAWICE|KIJ|TRZONEK|VILEDA|YORK|KLAMERK|SPRYSKIWACZ|ZAPAS DO|WKLAD DO MOP|WKLAD MOP|SKROBAK|SKROBACZK|ODKURZ|SCIAGACZKA|SCIAGACZ|MYJKA|PAPIER|RECZNIK|SERWETY PAPIER|CHUSTECZKI HIGIENICZNE|WORKI|WOREK|STELLA|PACLAN|JAN |SPONTEX|GOSPODARCZY|ZMIOTKA|ZAMIATAN|ODPYLACZ|MIOTELKA|PIORKO DO KURZU|SUSZAR|DESKA DO PRAS|SZNUREK DO BIEL|LINKA DO BIEL|SPINACZE DO BIEL"],
  ["kosmetyki", "MYDLO|MYDELK|MYDLA|SZAMPON|ODZYWK|DEZODORANT|ANTYPERSPIRANT|PODPASK|WKLADKI|TAMPON|PIELUCH|PIELUSZ|KREM|KREMY|BALSAM|BALSAMY|ZEL |ZELE |ZELU |MASECZK|MASKA DO|SERUM|TONIK|LAKIER|ZMYWACZ|OLIWKA|PUDER|SZMINK|POMADK|TUSZ DO RZES|KREDKA DO|CIENIE|PILNIK|COMBI|NOZYCZKI DO PAZN|CAZKI|PESETA|GRZEBIEN|SPINK|SPINKI|OPASK|GUMKA|GUMKI|WSUWK|WALKI DO WLOS|LOKOWKI|FARBA DO WLOS|HENNA|ROZJASNIACZ|PERFUM|WODA|CHUSTECZKI|PATYCZKI|WACIK|WATA|PLATKI|NICI DENT|SZCZOTECZKA|PASTA|PLYN DO PLUK|GOLENIA|GOLARK|MASZYNKA|MASZYNKI|OSTRZA|PRYSZNIC|KAPIEL|KAPIELI|SOL|PEELING|DEMAKIJ|ZIAJA|NIVEA|JOANNA|VIANEK|MIRACULUM|GILLETTE|REXONA|LUKSJA|DOVE|PALMOLIVE|COLGATE|ELMEX|LACALUT|BLEND|AQUAFRESH|SENSODYNE|PARODONTAX|ORAL|GARNIER|LOREAL|L'OREAL|ISANA|CLEANIC|BELLA|ALWAYS|NAOMI|TAMPAX|KOBO|SYOSS|SCHAUMA|HEAD &|HEAD&|CARMEX|BAMBINO|EVELINE|DELIA|MARION|VENITA|BIELENDA|FARMONA|SORAYA|PERFECTA|HERBAL|OLD SPICE|AXE|BRUT|SEPTONA|DERMOMED|FLOS|EVREE|SAWEN|TOLPA|CEDMED|CZTERY PORY|LUKSJA|PURE|FA |ADIDAS|NIVEA|PROTEX|LIFEBUOY|BABYDREAM|HIGIEN|KOSMETYCZ|INTYMN|DO TWARZY|DO RAK|DO CIALA|DO STOP|DO WLOSOW|DO ZEBOW|DO PAZNOKCI|MASECZKA"],
  ["dekoracje", "SWIECA|SWIECE|SWIECZK|SWIECZNIK|SWIECZNIKI|ZNICZ|ZNICZE|FIGURK|FIGURA|WAZON|WAZONIK|ZAWIESZK|KARTKA|KARTKI|KARNET|WSTAZK|WSTAZECZK|BOMBK|BOMBEK|OZDOB|OZDOBA|STROIK|LANCUCH|LAMPION|KWIAT|KWIATY|KWIATEK|GALAZK|GALAZKA|RAMK|RAMKA|TOREBK|TOREBKA|KOKARD|KOKARDA|AUREOL|ANIOL|ANIOLEK|ANIOLK|CHOINK|CHOINKA|SZOPK|PISANK|JAJKO|JAJKA|JAJO|ZAJAC|ZAJACZ|KURCZACZ|KURKA|KOGUT|BARANEK|BARANK|DZWONECZ|DZWONEK|SERDUSZ|SERCE|SZKATULK|LUSTER|LUSTRO|DEKORAC|KOMINEK|PODGRZEWACZ|TEALIGHT|DYFUZOR|KADZIDL|BALON|BALONY|BALONIK|SERPENTYN|KONFETTI|GWIAZDK|GWIAZDA|SNIEZYNK|MIKOLAJ|BALWAN|RENIFER|SKRZAT|KRASNAL|KRASNOL|SOPEL|SOPLE|LAMETA|LANCUSZ|GIRLAND|GIRLANDA|STOJAK NA SWIEC|KOSZYCZEK WIELKAN|KOSZYK WIELKAN|WIELKAN|SWIATECZN|BOZE NARODZ|WALENTYN|KOMUNI|CHRZEST|URODZIN|SWIETEGO|MATKA BOSKA|MADONN|KRZYZ|ROZANIEC|OBRAZ|OBRAZEK|PLAKIETK|MAGNES|ZAKLADKA|BREL|BRELOK|SKARBONK|ZYTKA|STATUETK|SZKLANA KULA|KULA SNIEZ|KULA"],
  ["dom-i-ogrod", "DONIC|DONICZK|OSLONK|ZIEMIA|PODLOZE|NAWOZ|BIOPON|KONEWK|NASION|NASIONA|SADZON|CEBULK|PARASOL|WIESZAK|WIESZAKI|POLKA|POLKI|POLECZK|STOJAK|MATA|MATY|TORBA|TORBY|TORB|UCHWYT|HACZYK|HACZYKI|TASMA|TASM|KLEJ|OWAD|MUCH|KOMAR|MROWK|PULAPK|BROS|SIATKA|TRUTK|MOL|MOLE|ODSTRASZ|LEP|TERMOMETR|NOZYCZK|ZESZYT|DLUGOPIS|OLOWEK|KREDKI|FLAMASTR|KLUCZ|KLODK|WKRET|GWOZDZ|SZNUR|SZNUREK|LINKA|WAZ|ZRASZ|SEKATOR|GRABI|LOPAT|PIKNIK|TERMICZN|KRZESL|STOL|TABORET|ZAPALNICZK|ZAPALKI|PODPALKA|ROZPALK|WEGIEL|GRILL|KOMINOW|ZNACZEK|KOPERT|PAPIER KSERO|SPINACZ|ZSZYWACZ|NOTES|BLOK|KALENDARZ|ALBUM|ETUI|PORTFEL|PORTMONETK|PLECAK|WALIZK|KOSMETYCZK|LAWK|POSCIELOWE|WYCIERACZK|SLUP|DRABIN|SCHODK|PODNOZEK|NAKLEJK|KLAMR|ZACISK|LINIJK|NOZYK DO TAP|TAPET|FARBA|PEDZEL MAL|WALEK MAL|SILIKON|PIANKA MONT|FILC|ODBOJ|PODKLADKI FILC|ZAWIAS|KOLEK|KOLKI|KOLKO|KOLA|RURA|KRAN|SLUCHAWKA PRYSZN|WAZ PRYSZN|DESKA SEDES|DESKA WC|SEDES|LAZIENK|TOALET|DOZOWNIK MYDL|MYDELNICZK|KUBEK LAZIENK|ZESTAW LAZIENK|PODSTAWKA|PODSTAWKI|DOPLATEK"],
];

const keyOf = (s: string) => norm(s).toUpperCase();
const key = keyOf;
const RULE_RE: [string, RegExp][] = RULES.map(([slug, pats]) => [slug, new RegExp(`(?:^|[^A-Z0-9])(?:${pats.split("|").map((p) => p.replace(/[.*+?^${}()[\]\\]/g, "\\$&")).join("|")})`)]);

const GENERIC_FROM = RULES.findIndex(([, p]) => p.startsWith("RAJSTOP"));
const LEAD = /^(KPL\.?|KOMPLET|ZESTAW|SET|NOWY|NOWA|NOWE|DUZY|DUZA|MALY|MALA)$/;

/**
 * Kategoria na podstawie nazwy towaru (zob. RULES): najpierw wyjatki w calej nazwie, potem slowa ogolne
 * w poczatku nazwy (rzeczownik: "Pojemnik z pokrywą" to pojemnik, nie garnek; po marce/"Kpl" - kolejne slowa),
 * na koncu slowa ogolne w calej nazwie. Bez dopasowania: "dom-i-ogrod" (artykuly do domu).
 */
export function guessCategory(name: string) {
  const k = keyOf(name);
  for (let i = 0; i < GENERIC_FROM; i++) if (RULE_RE[i][1].test(k)) return RULE_RE[i][0];
  const w = k.split(/\s+/);
  const lead = LEAD.test(w[0]) || BRANDS.has(w[0].charAt(0) + w[0].slice(1).toLowerCase());
  const head = w.slice(0, lead ? 3 : 1).join(" ");
  for (let i = GENERIC_FROM; i < RULE_RE.length; i++) if (RULE_RE[i][1].test(head)) return RULE_RE[i][0];
  for (let i = GENERIC_FROM; i < RULE_RE.length; i++) if (RULE_RE[i][1].test(k)) return RULE_RE[i][0];
  return "dom-i-ogrod";
}

/** Towary, ktorych nie sprzedajemy online (doladowania telefonow, karty, opakowania zwrotne). */
const SKIP = /(?:^|[^A-Z])(DOLADOWANIE|DOLADOWANIA|KAUCJA|OPAKOWANIE ZWROTNE|BON PODAR|KARTA PODAR|TOREBKA FOLIOWA REKLAM|REKLAMOWKA)/;

/** Jednostka z eksportu ("SZT", "szt.", "KPL", "M") w jednolitym zapisie. */
function unitOf(raw: string) {
  const u = norm(raw).replace(/\.$/, "");
  return ({ szt: "szt.", kpl: "kpl.", op: "op.", klp: "kpl.", rol: "rol.", m: "m", kg: "kg", l: "l", para: "para", pary: "para" } as Record<string, string>)[u] ?? (u ? u + "." : "szt.");
}

/** Marki pisane z wielkiej litery w srodku nazwy (reszta po przerobieniu WIELKICH LITER na zwykle zdanie). */
const BRANDS = new Set(
  "York Jan Bros Ludwik Valdinox Ziaja Nivea Lenor Persil Ariel Fairy Ajax Cif Vanish Sidolux Tytan Joanna Vileda Frosch Simplicol Nanomax Voigt Heitmann Beckmann Gillette Rexona Luksja Tadar Altom Flor Tragar Berlinger Browin Zenker Starke Ibili Biopon Vianek Miraculum Stella Domestos Pronto Dove Palmolive Colgate Elmex Lacalut Blend-a-med Aquafresh Sensodyne Garnier Isana Cleanic Bella Always Naomi Tampax Syoss Schauma Carmex Bambino Eveline Delia Marion Venita Bielenda Farmona Soraya Perfecta Septona Philips Panasonic Duracell Maxell Energizer Varta Konighoffer Ambition Galicja Wołomin Kamille Florina Lamart Orion Gerlach Tefal Zwieger Mondex Kinghoff Klausberg Botti Dragon Paclan Spontex Kret Bref Perwoll Silan Coccolino Dosia Vizir Bonux Cillit Glade Bravo Sofin Somat Finish Calgon Harpic Galax Pur Yplon Gosia Lakma Starwax Melt Kala Oro Clin Bolsius Polsoft Krosno Lubiana Ćmielów Chodzież Wawel Termisil Polmlek Moretti Ballarini Fiskars Zassenhaus Westmark Leifheit Curver Tontarelli Plast Team Hega Hega Hobby Gatta Knittex Bonas Marilyn Mewa Pretty Polly Adrian Wola Steven Bross Konsimo Lux Bobini Babydream Dermomed Hipp Pampers Huggies Dada Velvet Foxy Regina Mola Tento Almusso Delikato Kleenex Cien Batiste Elseve Fructis Pantene Wellaflex Taft Glemo Dax Lirene Isana Eva Natura Cztery Pory Roku".split(" "),
);

/**
 * "FIGURKA ZAJĄC ZE ZŁOTYM JAJKIEM 11x6.5x12.5CM" -> "Figurka zając ze złotym jajkiem 11x6.5x12.5cm".
 * Kody (PT-893, 6LR61) i skróty zostaja wielkimi literami, znane marki z wielkiej litery, podwojne spacje znikaja.
 */
export function prettyName(raw: string) {
  const s = raw.replace(/\s+/g, " ").trim();
  const lower = (s.match(/[a-ząćęłńóśźż]/g) ?? []).length;
  const letters = (s.match(/[a-ząćęłńóśźżA-ZĄĆĘŁŃÓŚŹŻ]/gi) ?? []).length;
  if (!s || lower > letters * 0.3) return s; // juz zapisana normalnie (nie WIELKIMI LITERAMI) - zostawiamy
  const unitRe = /^[\d.,x×/+-]*\d[\d.,x×/+-]*(cm|mm|ml|l|g|kg|m|szt|el|w|p|dni|st|cl|dag|mb|pak|op|kpl|°c|c)?\.?$/i;
  const words = s.split(" ").map((w, i) => {
    const low = w.toLowerCase();
    if (/\d/.test(w)) return unitRe.test(w) ? low : w; // 500ML -> 500ml, PT-893 zostaje
    const cap = low.charAt(0).toUpperCase() + low.slice(1);
    if (BRANDS.has(cap)) return cap;
    if (/^[A-ZĄĆĘŁŃÓŚŹŻ]{1,3}$/.test(w) && !/^(I|W|Z|ZE|DO|NA|OD|PO|ZA|DLA|BEZ|NAD|POD|PRZY|LUB|ORAZ|SZT|EL|CM|MM|ML|KG|G|L|M|LED|NDZ|SZKL|PLAST|DREW|BIAŁ|CZARN|DUŻ|MAŁ|NOW|AŻ|TO|SIĘ|JAK|NIE|TAK|MIX|KPL|OK|ART|NR|II|III|IV)$/.test(w) && i > 0)
      return w; // skroty typu AGD, WC, UV, PVC
    return i === 0 ? cap : low;
  });
  return words.join(" ").replace(/\bwc\b/g, "WC").replace(/\bled\b/g, "LED").replace(/\bndz\b/g, "ndz.");
}
