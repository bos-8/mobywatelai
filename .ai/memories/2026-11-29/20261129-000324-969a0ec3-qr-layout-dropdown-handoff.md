---
file: .ai/memories/2026-11-29/20261129-000324-969a0ec3-qr-layout-dropdown-handoff.md
brief: 'Aktualny QR z rotacją, nagłówek i układy dokumentów, animowany dropdown, blur i krótkie opisy osób.'
created: 2026-11-29T00:03:24.0792487+01:00
updated: 2026-11-29T00:03:24.0792487+01:00
tags: [handoff, phone, qr, expiry, layouts, personas, accessibility, validation]
---

# QR, karty i menu telefonu — stan końcowy

Ten zapis zastępuje starsze opisy wejścia do QR, statycznych kodów, nagłówka, układów kart i zawartości dropdownu. Zachować poprzednie notatki jako historię.

## QR i wpisywanie cyfr

- Dolna zakładka **Kod QR** otwiera ekran startowy z opisem użytkownika i akcjami **Zeskanuj kod** / **Pokaż kod QR** (ikona, tekst, szewron). Druga pokazuje mDowód wybranej osoby. Opis o logowaniu jest treścią makiety, nie wdrożeniem logowania do usług zewnętrznych.
- Skaner: aparat, odczyt zdjęcia i niżej **Wpisz kod**. Wpisywanie to osobny ekran: osiem pól z automatycznym przejściem dalej, Backspace, strzałkami i wklejaniem pełnego kodu. Cały panel cyfr i przycisk odczytu jest przy dolnej krawędzi, nad nawigacją; wynik przewija się nad nim, także na krótkim ekranie.
- Powrót/Escape: cyfry → skaner → ekran startowy → dokumenty; własny mDowód → ekran startowy. Zmiana widoku zatrzymuje kamerę/anuluje oczekujący odczyt i czyści poprzedni wynik.
- Niezależny prawy róg każdej z 58 przypisanych kart otwiera jej QR. Główna część karty nadal otwiera szczegóły, przytrzymanie odsłania kartę. QR zachowuje właściwą osobę i rodzaj dokumentu; nie ma zagnieżdżonych przycisków.
- Symbol dokumentu i QrCodeScan (ten sam co w dolnej nawigacji) przenikają bez zmiany pozycji/skali: 1,5 s pełnej widoczności + 0,5 s przejścia, pełny cykl 4 s. Tylko dla dostępnego QR; ograniczony ruch daje statyczny symbol QR.
- Pod dostępnym QR jest osiem cyfr w grupach 4+4 i wspólne odliczanie. QR i cyfry rotują w 120-sekundowych przedziałach UTC; po otwarciu może pozostać mniej niż 2:00. Działa również na blokadzie i po powrocie z uśpienia/karty tła.

## Granice demonstracyjnej ważności

- `schema/qr.ts`: format v2 z numerem przedziału, odrzucenie starego v1, przeszłego/przyszłego przedziału oraz nieprzypisanych kart. Wariant ogólny nie może wskazywać identity/medical i omijać ścieżki ratunkowej.
- Osiem cyfr zawiera sumę mod97. Jawna deterministyczna mapa fikcyjnych przypisań ma limit 64 kart i powtarza się po 10000 przedziałów. Walidacja używa czasu urządzenia; urządzenia pokazu powinny mieć zsynchronizowane zegary.
- To nie jest sekret, autoryzacja ani produkcyjny token. Produkcja wymaga losowych tokenów i walidacji czasu/uprawnień po stronie serwera oraz limitów prób. Nie przypisywać tej makiecie odporności na zgadywanie lub długoterminowe odtworzenie.
- Reguły medyczne pozostają: właściciel i A14/A15/A19 przy włączonym udostępnianiu; publiczny kontakt A12 bez ujawnienia zdrowia; A17 bez udostępniania nie pokazuje QR ani cyfr. Dane pozostają wspólnymi fikcyjnymi fixture.

## Nagłówek, układy i pełne karty

- Tytuł strony jest obok godła; brak powtórzonego nagłówka poniżej. Godło wraca do Dokumentów. Szczegóły mają powrót, godło i tytuł karty w jednym wierszu.
- Tytuł Dokumenty otwiera animowany dropdown: pięć wierszy z ikonami (stos, karuzela pozioma, pionowa, lista, siatka), zaznaczenie i wybór osoby. Nie zastępować tych wierszy dwoma natywnymi selectami — użytkownik wycofał taką wersję.
- Natywne powiązanie popoverTarget zapewnia zamykanie ponownym kliknięciem; poprzednie ręczne togglePopover kolidowało z light-dismiss. Ignorować bąbelkujące onToggle z dzieci. Escape i fokus pozostają obsługiwane.
- Rozwijanie/zwijanie: opacity/translate/clip-path oraz dyskretne display/overlay, 220 ms; respektować prefers-reduced-motion.
- `AvatarPicker compact` w tym menu pokazuje zdjęcie, imię i nazwisko, **wiek + dokładnie dwuwyrazowy opis** z `home.personas.briefs` (PL/EN/DE). Wyszukiwanie obejmuje ten opis. Nie ma pełnej charakterystyki, przycisków informacji ani hover/focus preview. Pełny wariant w aside zachowuje dotychczasowe szczegóły.
- Otwarcie menu rozmywa i lekko przyciemnia wyłącznie pozostałą zawartość telefonu (`phone-screen::before`, blur 5 px). Nagłówek i popovery pozostają ostre. Warstwa blokuje kliknięcia pod menu; kliknięcie poza nim zamyka je bez uruchamiania karty/usługi. Nie rozmywać navbaru, footera ani aside strony; dotyczy również ramki telefonu na desktopie.
- Układ przechowuje HomeWorkspace: zachowany przy zmianie osoby, blokadzie i geście Home w bieżącej sesji, bez nowej trwałości serwerowej/URL. Karuzele mają scroll-snap; kliknięcie sąsiedniej karty najpierw centruje, aktywnej otwiera szczegóły. Pozioma obsługuje pan-x/pan-y, pionowa ma maksymalnie **50dvh**.
- W szczegółach każdej karty jest pełny podgląd tej samej karty nad polami, z tą samą osobą/pojazdem i przyciskiem QR. Wspólny wygląd i zawartość są wydzielone do `phone/document-face.tsx`.
- Wysoki kontrast: systemowy ciemny motyw nie nadpisuje już palety telefonu. Karty tracą dekoracyjne tła na rzecz kontrastowych powierzchni/obramowań; ikony, hover, teksty i QR są czytelne. Tapety blokady pozostają.

## Główne punkty kodu i dokumentacji

- `app/src/schema/qr.ts`, `document-layout.ts`; testy QR: `app/tests/qr.test.mjs`.
- `app/src/ui/components/phone/`: `qr-panel`, `qr-start`, `qr-capture`, `qr-manual-entry`, `rotating-qr-code`, `qr-fallback-code`, `qr-result`, `document-qr-fields`.
- Tamże: `header`, `document-layout-selector`, `document-layouts.css`, `document-face`, `documents`, `document-details`.
- `avatar-picker.tsx`: compact; `phone-preview.css`: paleta i blur; `home-workspace.tsx`: osoba i układ.
- [QR i ograniczenia demo](../../../docs/0112-qr-emergency-bielik-tools.pl.md), [struktura i UI Next.js](../../../docs/0206-nextjs-source-structure.pl.md).

## Weryfikacja i Git

- Podczas implementacji przeszły `pnpm check`, produkcyjny `pnpm build`, końcowy `pnpm lint` i `git diff --check`. 26 testów Node obejmowało dokumenty, QR i medyczne reguły fixture; testy granic czasu obejmują wszystkie 58 przypisań.
- Doraźne testy Edge/CDP produkcyjnej aplikacji: pięć układów i hero/QR/powroty PL/EN/DE przy 320 px; podglądy wszystkich 58 kart/19 osób; gesty poziome/pionowe; ponowne kliknięcie myszą i dotykiem; animacje, klawiatura, ograniczony ruch i kontrast. Ostatnia próba potwierdziła phone-only blur, 19 opisów wieku/dwóch słów, wybór osoby i brak kliknięć pod warstwą w PL/EN/DE.
- Rotację sprawdzono kontrolowanym zegarem, a odczyt rzeczywistych obrazów QR również po wygaśnięciu; kamera była symulowana przez canvas/MediaStream. Fizyczny aparat/klawiatura Android/iOS nadal bez nowego testu. Doraźne harnessy w ignorowanym `.next` nie są trwałym zestawem CI i mogą zniknąć po buildzie.
- Przy zapisie pamięci: gałąź main, HEAD `3d25f42`. Zmiany tej sesji pozostają lokalne, niezatwierdzone. Lokalny ref origin/main jest o 2 commity przed HEAD (`0 2`), bez świeżego fetch — nie traktować tego jako audytu zdalnego repo. Nie wykonywano teraz commita, merge ani pusha.
- Harness/LLM, realne zgłoszenia i autoryzacja medyczna nadal pozostają do wdrożenia według backlogu; ta sesja ich nie uruchamiała.
