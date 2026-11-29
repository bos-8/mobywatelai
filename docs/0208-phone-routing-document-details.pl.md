---
brief: 'Adresy osoby i ekranów telefonu, wspólny layout Next.js oraz statusy, dane i akcje szczegółów kart.'
tags: [nextjs, routing, phone, personas, documents, qr, validation]
---

# Routing telefonu i szczegóły kart

## Stan implementacji

Telefon jest klikalną aplikacją demonstracyjną ze stałymi, fikcyjnymi danymi 19 osób i 58 przypisanych kart. Wybrana osoba i ekran wynikają z URL. Link bezpośredni, odświeżenie, Wstecz/Dalej oraz zmiana języka odtwarzają ten widok. Nie są to sesje tożsamości ani dostęp do rejestrów urzędowych.

Opis rozwija [strukturę kodu](0206-nextjs-source-structure.pl.md). Bezpieczną wymianę między urządzeniami opisuje osobno [projekt sesji i QR](0207-multi-session-qr.pl.md); sam routing jej nie implementuje.

## Adresy i wybór osoby

Każdy adres ma prefiks `pl`, `en` lub `de` i parametr `persona`, np. `/pl/documents/medical?persona=A12`. Parametr wskazuje wyłącznie fikcyjny profil pokazu. Nazwy segmentów są stałe dla wszystkich języków.

| Ścieżka po prefiksie języka | Ekran |
| --- | --- |
| pusty, np. `/pl?persona=A04` | Dokumenty główne |
| `/documents/{kind}` | Szczegóły karty |
| `/services` | Usługi |
| `/tasks` | Sprawy do załatwienia |
| `/ai` | Asystent |
| `/qr` | Start funkcji Kod QR |
| `/qr/scan` | Skanowanie aparatem lub ze zdjęcia |
| `/qr/manual` | Dolny panel wpisania ośmiu cyfr |
| `/qr/show/{kind}` | Własny QR z wyborem dokumentu pod kodem |
| `/qr/document/{kind}` | Bezpośredni QR otwarty z rogu karty lub nagłówka |
| `/documents/{kind}/qr` | QR otwarty ze szczegółów karty |

`kind` przyjmuje istniejące identyfikatory: `identity`, `driving`, `vehicle`, `school`, `student`, `family`, `pension`, `disability`, `professional`, `qualification`, `protection`, `medical`.

Przykłady:

```text
/pl/documents/medical?persona=A12
/de/documents/professional?persona=A19
/en/qr/show/identity?persona=A04
```

Reguły normalizacji:

- Brak lub nieznane `persona` oznacza A04. URL zostaje ujednolicony przez `replace`, bez dodawania osobnego wpisu historii.
- Zmiana osoby zachowuje zgodny ekran. Jeżeli nowa osoba nie ma wskazanej karty, widok wraca do jej dokumentów głównych.
- W selektorze własnego QR brak przypisanego dokumentu lub niedostępne udostępnianie zdrowia przełącza wybór na mDowód. A17 nie udostępnia zdrowia; publiczny kontakt A12 pozostaje dostępny.
- Bezpośredni ratunkowy QR z wyłączonym udostępnianiem pokazuje istniejący komunikat ograniczenia. URL nie nadaje uprawnień.
- Nieznane segmenty i nieprawidłowy kształt ścieżki zwracają 404.

## Co odtwarza link

URL przechowuje osobę, główny ekran, rodzaj karty oraz etap i wybrany dokument QR. Nie zawiera chorób, leków, danych kontaktowych, wyniku skanowania, payloadu QR ani wpisanych cyfr. Po wejściu na link własny kod jest generowany według aktualnego dwuminutowego okna demonstracji, a nie odczytywany jako utrwalony token z adresu.

Lokalne pozostają rozwinięcia menu, modale, aktywny aparat, tekst wiadomości, wynik skanowania i cyfry formularza. Blokada telefonu, szerokość aside i układ kart nie są zapisane w URL. Wspólny layout zachowuje ustawienia workspace podczas przejść w aplikacji; pełne przeładowanie może przywrócić ich wartości początkowe. Zmiana języka zachowuje dalszą ścieżkę i osobę, ale nie gwarantuje zachowania tych lokalnych ustawień.

## Podział odpowiedzialności

| Element | Odpowiedzialność |
| --- | --- |
| `schema/phone-navigation.ts` | Parser i serializer tras, dozwolone karty i osoby, bezpieczne wartości domyślne |
| `ui/components/phone/use-phone-navigation.ts` | Odczyt URL przez hooki Next.js, przejścia `router.push/replace/back`, powrót w bieżącym workspace |
| `app/[locale]/(phone)/layout.tsx` | Wspólne słowniki `common`/`home` i jeden HomeWorkspace |
| `(phone)/page.tsx` | Pusta strona dokumentów głównych; UI dostarcza layout |
| `(phone)/[...phone]/page.tsx` | Walidacja ścieżki i 404; bez drugiej kopii workspace |
| `ui/layout/home-workspace.tsx` | Wybrana osoba i route przekazane do telefonu; lokalne ustawienia podglądu i aside |
| `ui/components/phone-screen.tsx` | Składanie ekranów, nawigacja akcji i przywracanie fokusu po przejściu |
| `ui/components/phone/qr-panel.tsx` | Kontrolowany etap QR i wybór dokumentu; wynik odczytu pozostaje lokalny |

Ścieżki plików w tabeli są względne do `app/src/`. Grupa `(phone)` nie jest widoczna w URL. Strony about/team pozostają poza tą grupą. Wszystkie ekrany telefonu korzystają z `home.json`; adresowalny ekran nie wymaga osobnego słownika.

Nawigacja używa standardowego routera Next.js bez przewijania całej strony. Mapa poprzednich adresów działa w pamięci bieżącego workspace. Po wejściu bezpośrednim przycisk powrotu ma bezpieczny widok zastępczy. Wstecz/Dalej przeglądarki korzysta z jej historii. Normalizacja nie powinna nadpisywać nowszego adresu przez opóźniony efekt.

Nie dublować HomeWorkspace w każdej stronie. Początkowe ręczne przełączanie historii na osobnych stronach nie przeszło regresji powrotów; finalny wariant ze wspólnym layoutem i routerem przeszedł testy. Przy zmianie etapu lub rodzaju QR panel jest montowany ponownie, aby zakończyć poprzedni capture i nie przenosić wyniku na kolejny ekran.

## Szczegóły kart

Każda karta otwiera pełny podgląd, osobny pasek statusu, cztery okrągłe przyciski i dane. Wiersze mają etykietę po lewej oraz wartość po prawej, oddzielone liniami. Dane i portret należą do aktualnej osoby; ekran respektuje język, motyw i wysoki kontrast.

Status pochodzi z istniejących fixture, względem `DEMO_REFERENCE_DATE = 2026-11-28`:

- `valid`, `expires_today`, `expired` i `unknown` rozróżniają termin przyszły, bieżący dzień, datę minioną i brak wiarygodnej daty.
- Brak daty nie oznacza bezterminowej ważności. Terminy OC i badania technicznego nie zastępują daty ważności dokumentu pojazdu.
- Zdrowie pokazuje deklarację albo potrzebę uzupełnienia danych, a nie status urzędowego dokumentu. Zachowane są informacje o brakach i publicznym kontakcie A12.

| Akcja | Zachowanie |
| --- | --- |
| Potwierdź swoje dane / Potwierdź dane | Otwiera QR danej karty zgodnie z istniejącymi ograniczeniami udostępniania |
| Dane dowodu / Szczegóły | Przewija do danych i ustawia fokus na ich obszarze |
| Zastrzeż PESEL / Zgubiony portfel / Udostępnianie danych | Pokazuje obecny komunikat niedostępności; bez zmiany danych lub rejestru |
| Zapytaj asystenta | Przechodzi do AI; bez wywołania modelu |

Implementacja znajduje się w `phone/document-details.tsx`, `identity-details.tsx`, `health-card.tsx`, wspólnym `CardFields` i stylach `phone-screen.css`. Tłumaczenia są w `i18n/{pl,en,de}/home.json`.

## Weryfikacja i granice

Na finalnym wariancie przeszły `pnpm check` i `pnpm build`. Testy Node obejmują parser/serializer wszystkich przypisanych kart, nieznane ID/ścieżki, zgodność dokumentu z osobą oraz dotychczasowe reguły QR i zdrowia. Polecenie z root:

```powershell
node --test app/tests/phone-navigation.test.mjs app/tests/qr.test.mjs app/tests/emergency-cards.test.mjs
```

Przeszło 15 testów z powyższego zestawu. Test przeglądarkowy `app/tests/identity-details.browser.mjs` uruchomiono w Edge na lokalnym buildzie produkcyjnym: PL/EN/DE, 1280/768/390/320 px, 19 osób, fokus, kontrast, kalendarz, deep link/reload, Wstecz/Dalej, skaner/manual i wybór własnego QR, zmiana języka oraz błędne adresy. Dodatkowy przebieg potwierdził zachowanie tego samego węzła workspace podczas przejścia i powrotu. Test kalendarza przechwytuje link, bez dostępu do konta Google.

Dla szczegółów sprawdzono wcześniej wszystkie 58 kart i kliknięcia QR, ochrony oraz przejścia do AI. Testy emulatora nie zastępują odbioru aparatu na fizycznym telefonie. Nie potwierdzają bezpiecznej wymiany serwerowej, weryfikacji zawodu lekarza, uprawnień systemowych Android/iOS ani wdrożenia AWS.

Rzeczywiste zastrzeganie dokumentów, narzędzia LLM, bezpieczne sesje i zgody pozostają w [backlogu](9999-backlog.pl.md).

[Architektura](0200-architecture.pl.md) · [Mapa dokumentacji](0000-overview.md)
