---
file: .ai/memories/2026-11-29/20261129-010931-920d6e3e-services-tasks-qr-choice-handoff.md
brief: 'Aktualny ekran spraw, katalog usług, tła kart, stałe odblokowanie i wybór dokumentu pod własnym QR.'
created: 2026-11-29T01:09:31.0421509+01:00
updated: 2026-11-29T01:09:31.0421509+01:00
tags: [handoff, phone, services, tasks, qr, cards, lock-screen, validation]
---

# Telefon — sprawy, usługi, grafiki i wybór QR

Ten zapis uzupełnia poprzednią notatkę QR/layout i zastępuje jej historyczny stan Git oraz później wycofane warianty UI.

## Stan Git i zakres

- W tej sesji wykonano commit `c4a2252`, fetch, scalenie Google Calendar i push `b79272d` do origin/main. Rozwiązany konflikt w phone-screen.tsx zachował QR/layout oraz kalendarz. Zdalny hash potwierdzono po pushu.
- Przy obecnym zapisie HEAD/main nadal `b79272d`; lokalny ref origin/main ma porównanie 0/0, bez kolejnego fetch. Późniejsze zmiany opisane poniżej pozostają lokalne, niezatwierdzone. Ten zapis nie wykonuje nowego commita ani pusha.
- Zachować podłączoną funkcję podglądu wydarzenia Google Calendar. Link otwiera edytor wydarzenia, nie potwierdza zapisu i nie jest synchronizacją konta/OAuth.

## Główna i osobny ekran spraw

- Pod kartami jest wyszarzony, natywnie disabled przycisk **Dodaj dokument**, wyrównany do prawej.
- Szeroki przycisk **Sprawy do załatwienia** ma jeden czerwony licznik spraw wymagających uwagi. Nie dodano nieuzgodnionego podziału pilne/mniej pilne.
- Kliknięcie otwiera **osobny wewnętrzny ekran telefonu z jednokolumnową listą**, nie akordeon pod kartami i nie nową trasę URL Next.js. Usunięto tekst „Twoje dokumenty i sprawy w jednym miejscu” z głównej.
- PhoneTaskSummary i PhoneReminders używają wspólnego useReminders w phone/reminders.tsx. PhoneScreen przechowuje tasksOpen. Nagłówek pokazuje godło, tytuł i powrót; Back/Escape przywracają fokus na przycisku głównej. Dokumenty/Home wracają do głównej.
- Karta zdrowia otwierana ze spraw wraca na listę i właściwy przycisk. Podgląd Google Calendar zachowuje ekran spraw i fokus. Zmiana persony resetuje ekran/modal. Test przeglądarkowy kalendarza dostosowano do tego przepływu.

## Katalog usług

- Dodano 36 wskazanych pozycji, w dziesięciu sekcjach i tej kolejności: Ochrona danych (fiolet), Bezpieczeństwo (czerwień), Zdrowie (czerwono-pomarańczowy), Sprawy urzędowe (biały), Kierowca i pojazd (niebieski), Płatności i podatki (cyjan), Przedsiębiorstwo (brąz), Środowisko (zieleń), Podróż (żółty), Inne (błękit).
- schema/services.ts to metadane katalogu; phone/services.tsx mapuje Bootstrap Icons i etykiety PL/EN/DE. PhoneActionRow/action-row.css współdzieli układ **ikona — tekst — szewron** z ekranem startowym QR.
- Ikony usług i oznaczenia sekcji korzystają z dokładnie tego samego akcentu, także w jasnym, ciemnym i systemowym motywie. Białe i żółte ikony mają ciemniejsze podkłady. Wysoki kontrast stosuje czytelną paletę monochromatyczną.
- Nowe pozycje są katalogiem makiety i pokazują obecny komunikat niedostępności; nie wywołują rzeczywistych usług. Zachowano działające wejście **Karta zdrowia** w sekcji Zdrowie tylko dla przypisanych person (wtedy 37 wierszy zamiast 36).

## Tła kart i narożniki — ważna korekta użytkownika

- **Nie przywracać kółek/rozet ani dodatkowych wielkich znaków wodnych.** Użytkownik je odrzucił; chodziło o delikatne kreski jak w istniejącym tle zdrowia. mDowód już ma zarys godła.
- Zachowano istniejące grafiki mDowodu, zdrowia, prawa jazdy, legitymacji, KDR i pojazdów. Nowe public/demo/card-linework.svg dodaje otwarte równoległe linie tylko wcześniej gładkim kartom: emerytalnej, dostępności, zawodowej, kwalifikacji i ochrony czasowej.
- document-face.tsx współdzieli grafikę między widokiem głównym i hero szczegółów. Opcjonalne cornerColor dopasowano do prawej części istniejących PNG: mDowód 0088e9, prawo jazdy b54755, szkoła/student 2aa488, KDR 703fb3; pozostałe używają koloru bazowego. Róg ma subtelnie przyciemniony odcień palety, nie przypadkową kontrastową łatę.
- Wysoki kontrast nadal usuwa dekoracyjne tła kart, zachowuje czytelne powierzchnie i tapetę blokady.

## Blokada telefonu

- Rozwinięte powiadomienie mObywatela **przykrywa Odblokuj, zamiast przesuwać je**.
- phone-lock-unlock jest absolutnie przypięty do phone-app, bottom 20 px/z-index 1. phone-lock-screen pozostaje scrollerem bez position:relative; powiadomienie jest relative/z-index 2, menu ma z-index 3. Nie dodawać z powrotem pozycjonowanego rodzica unlock bez zachowania tego podziału.
- Pozycja odblokowania nie zmienia się przy rozwijaniu, zwijaniu ani przewijaniu; po zwinięciu przycisk działa. QR/cyfry/odliczanie i reguły medyczne pozostają te same.

## Wybór dokumentu w Pokaż kod QR

- Pod QR, ośmioma cyframi i odliczaniem jest **lista radio dostępnych dokumentów**. Domyślnie zaznaczony mDowód, także po powrocie do startu i ponownym otwarciu Pokaż kod QR.
- Wybranie pozycji aktualizuje QR i cyfry dla tego samego rodzaju dokumentu/persony. qr-panel.tsx rozdziela selectedOwnKind/effectiveDocumentKind/activeMode; qr-document-selector.tsx renderuje przypisane dostępne opcje i etykiety PL/EN/DE, w tym tymczasowe prawo jazdy A02.
- A17 z wyłączonym udostępnianiem nie ma opcji ratunkowej; A12 może pokazać kod z publicznym kontaktem. Pełne odczyty nadal podlegają dotychczasowej regule właściciel/A14/A15/A19 i zgody fixture.
- Selektor jest **wyłącznie w Pokaż kod QR**. Nie dodawać go do kodu otwieranego bezpośrednio z rogu karty, szczegółów lub blokady. Te wejścia zachowują własny dokument.
- Reguła rozmiaru QR SVG dotyczy tylko bezpośredniego dziecka phone-qr-own; ikony opcji mają 22 px. Native radio wspiera klawiaturę i etykiety dotykowe.
- Rotacja nadal używa wspólnych przedziałów 120 s, a nie pełnych 2 minut od otwarcia. Obowiązują ograniczenia publicznego demo: zegar urządzenia, do 64 przypisań i powtarzalna przestrzeń cyfr po 10000 przedziałów. Produkcyjna autoryzacja i losowe tokeny wymagają backendu.

## Sprawdzenia i ograniczenia dowodów

- W kolejnych iteracjach przeszły pnpm check, produkcyjny build, lint i diff --check. Po scaleniu przeszły 34 testy Node; po najnowszym wyborze QR ponowiono 12 testów QR/zdrowia.
- Edge/CDP: osobny ekran spraw i powroty zdrowie/kalendarz, PL/EN/DE/320 px; pełny test mDowodu/kalendarza dla 19 person i 1280/768/390/320 px, bez nawigacji do Google.
- Katalog usług: wszystkie 36 pozycji, 10 grup, etykiety, ikony/szewrony, fokus, karta zdrowia, przepełnienie i wysoki kontrast. Oddzielna próba potwierdziła równość kolorów ikon/sekcji w sześciu wariantach motywu/kontrastu.
- Tła: 58 kart i hero, brak kołowych nakładek, zgodne narożniki, natywne kliknięcia QR dla 12 rodzajów. Blokada: stała geometria także przy 320×500 i rzeczywiste zasłonięcie przycisku przez powiadomienie.
- Wybór QR: 57 dostępnych opcji u 19 osób, reset mDowodu, zgodność cyfr i odczyt rzeczywistych obrazów QR wszystkich 12 rodzajów; PL/EN/DE/320 px, radio klawiaturą i kontrast.
- To doraźne testy zbudowanej aplikacji w Edge. Harnessy/zrzuty w ignorowanym .next są nietrwałe. Nie jest to nowy test fizycznego Androida/iOS, kamery lub klawiatury urządzenia. Nie kopiować cache ani logów do pamięci.
- [Kontrakt QR i ograniczenia](../../../docs/0112-qr-emergency-bielik-tools.pl.md), [struktura Next.js](../../../docs/0206-nextjs-source-structure.pl.md). UI w kodzie i ta notatka mają pierwszeństwo przed starszymi opisami akordeonu spraw, dwóch selectów w menu lub statycznych kodów.
