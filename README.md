# Sklep Grażka – strona i sklep internetowy

Next.js 16.5 (App Router, Cache Components), React 19, Tailwind CSS 4, motion.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Zmienne środowiskowe (`.env.local`)

| Zmienna | Opis |
|---|---|
| `SYMPLEX_TOKEN` | min. 24 znaki; klucz dla programu synchronizacji / integratora (`Authorization: Bearer …`) |
| `AUTH_SECRET` | **wymagane na produkcji**, min. 32 losowe znaki; podpisuje linki do śledzenia zamówień bez konta |
| `ADMIN_EMAILS` | adresy z dostępem do `/panel` (po przecinku); konto musi mieć potwierdzony e-mail |
| `SITE_URL` | adres sklepu do linków w mailach, np. `https://sklepgrazka-wroclaw.pl` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | wysyłka maili (np. skrzynka w domenie sklepu, port 465). Bez `SMTP_HOST` maile lądują w `data/mail-outbox/` |
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | **wymagane na Vercelu**: baza Turso (libsql://…). Bez nich sklep używa lokalnego pliku `data/sklep.db` |
| `DB_FILE` | opcjonalnie inna ścieżka lokalnej bazy (domyślnie `data/sklep.db`) |

## Gdzie co jest

- `lib/site.ts`: dane firmy (adres, telefony, NIP, REGON, data regulaminu).
- `lib/products.ts`: produkty przykładowe. Po imporcie z Symplex sklep bierze listę z `data/products.json`.
- `lib/checkout.ts`: koszty dostawy i płatności, próg darmowej dostawy.
- Baza (libSQL/SQLite): na Vercelu Turso, lokalnie i na VPS plik `data/sklep.db`. Trzyma konta, sesje, zamówienia z historią statusów, katalog z Symplex i wiadomości z formularza. Kopia zapasowa: w Turso z panelu (lub `turso db shell … .dump`), lokalnie kopia pliku.
- Pliki zamówień dla Symplex (CSV/XML) sklep generuje z bazy: `GET /api/symplex/orders/<nr>?format=csv|xml`.
- Wiadomości z formularza kontaktowego: tabela `messages` w bazie.

## Konta klientów i śledzenie

- `/konto`: rejestracja (e-mail + hasło), potwierdzenie e-maila, reset hasła, lista zamówień, zapisane dane (uzupełniają formularz zamówienia), zmiana hasła, usunięcie konta.
- Zakupy bez konta dalej działają. Po potwierdzeniu e-maila zamówienia złożone wcześniej na ten adres pojawiają się w koncie.
- `/sledzenie`: numer zamówienia + e-mail → status (link z maila otwiera go od razu).
- `/panel` (dla `ADMIN_EMAILS`): lista zamówień z filtrami, zmiana statusu, numer przesyłki InPost/DPD, wiadomość dla klienta, mail o zmianie statusu.
- Status paczki InPost pobierany na żywo z publicznego API InPost (bez klucza, odświeżany co ~10 min).
- Maile: potwierdzenie konta, reset hasła, przyjęcie zamówienia, zmiana statusu (w realizacji, gotowe do odbioru, wysłane z numerem przesyłki, anulowane).

## Symplex Small Business (wersja darmowa)

Towary łączą się przez **kod towaru w SB = `sku` w sklepie**. Sklep czyta katalog z `data/products.json` w czasie działania, więc nowe ceny i stany widać od razu, bez przebudowy.

### Program synchronizacji na komputerze w sklepie (`scripts/windows`)
1. Na serwerze ustaw `SYMPLEX_TOKEN` (np. `openssl rand -hex 24`) i zrestartuj sklep.
2. Skopiuj folder `scripts/windows` na komputer z Small Business, np. do `C:\Grazka\sync`.
3. Prawy przycisk na `zainstaluj.ps1` → „Uruchom za pomocą programu PowerShell”. Podaj adres sklepu, klucz i foldery.
4. Harmonogram zadań Windows uruchamia `grazka-sync.ps1` co 5 minut:
   - nowe zamówienia → `C:\Grazka\zamowienia\<nr>.csv` i `.xml` + powiadomienie w rogu ekranu,
   - gdy plik `C:\Grazka\eksport\towary.csv` (eksport kartoteki z SB) się zmieni → wysyłka cen i stanów do sklepu.
5. Dziennik: `grazka-sync.log` obok skryptu. Wyłączenie: `odinstaluj.ps1`.

Zabezpieczenia: bez klucza trasy zwracają 401; plik z mniej niż połową dotychczasowych towarów jest odrzucany (`?force=1` wymusza); towaru ze stanem 0 nie da się zamówić; ten sam kod towaru zachowuje adres strony.

### Eksport z kasy (SKLEP.CSV) i kategorie
- Parser czyta też eksport w formacie osCommerce / Easy Populate (`v_products_model`, `v_products_name_1`, `v_products_price`, `v_products_quantity`, `v_tax_class_title`; tabulator, ISO-8859-2). Wgranie: `npm run symplex:import -- SKLEP.CSV` albo POST na `/api/symplex/products`.
- Towar z gwiazdką na początku nazwy (`*NAZWA`) jest wycofany i nie trafia do sklepu. Doładowania telefonów są pomijane.
- Plik nie ma grup, więc kategoria wynika z nazwy: reguły `RULES` w `lib/symplex/towary.ts` (14 kategorii z `lib/categories.ts`). Ręczna zmiana dla jednego towaru: `data/symplex/opisy.json` → `{ "<kod>": { "category": "garnki" } }`.
- Nazwy pisane WIELKIMI LITERAMI są zamieniane na zwykłe zdanie (kody i znane marki zostają).
- Sklep pokazuje produkty po 24 na stronę (`/api/produkty`), podstrony kategorii po 48 (`/oferta/<kategoria>?strona=2`). Domyślnie tylko dostępne; niedostępne po zaznaczeniu „Pokaż też chwilowo niedostępne”.

### Zdjęcia produktów po EAN (`npm run zdjecia`)
- `npm run zdjecia -- szukaj --limit 500`: Open Food Facts (darmowe, licencja CC BY-SA, podpis pod zdjęciem) i Go-UPC (płatne, klucz `GO_UPC_API_KEY` w `.env.local`). Polskich artykułów domowych w darmowej bazie prawie nie ma.
- `npm run zdjecia -- folder "C:\\Zdjecia\\Altom"`: zdjęcia od hurtowni/producenta nazwane kodem EAN albo kodem towaru (np. `5900942137923.jpg`).
- Przegląd: `data/zdjecia/przeglad.html` (klik = odrzuć, „Zapisz odrzucone” → `data/zdjecia/odrzucone.json`), potem `npm run zdjecia -- zapisz`.
- Wynik: `public/images/produkty/<kod>.webp` (800 px) + wpis w `data/symplex/opisy.json`. Commit obu i wdrożenie – sklep dokłada zdjęcia przy czytaniu katalogu, bez ponownego wgrywania CSV.

### API (nagłówek `Authorization: Bearer <SYMPLEX_TOKEN>`)
- `GET /api/symplex/orders?since=<ISO>`: lista zamówień,
- `GET /api/symplex/orders/<nr>?format=csv|xml`: plik zamówienia do importu w SB,
- `POST /api/symplex/products`: treść = CSV z kartoteki (kolumny: kod, nazwa, cena brutto, VAT, stan, jm, EAN, grupa; UTF-8 albo Windows-1250).

Ręcznie: `npm run symplex:import -- plik.csv`. Opisy, zdjęcia i kategorie, których nie ma w SB: `data/symplex/opisy.json` (klucz = kod towaru).

Faktury VAT (z KSeF) i etykiety kurierskie wystawia się w SB na podstawie zamówienia.
