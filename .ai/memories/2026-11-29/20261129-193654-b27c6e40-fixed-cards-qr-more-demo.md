---
file: .ai/memories/2026-11-29/20261129-193654-b27c6e40-fixed-cards-qr-more-demo.md
brief: 'Stały rozmiar kart z odsłanianiem danych, wynik QR zamiast skanera, ekran Więcej i nowe oznaczenia DEMO.'
created: 2026-11-29T19:36:54+01:00
updated: 2026-11-29T19:36:54+01:00
tags: [handoff, phone, cards, qr, more, routing, validation]
---

# Telefon — stan po routingu i zmianach UI

Ta notatka uzupełnia zapis routingu z godziny 01:40. Zastępuje historyczne informacje o braku commita tamtych zmian, rozszerzaniu karty przy pokazaniu danych, dolnym Więcej otwierającym panel projektu i oznaczeniu DEMO wyłącznie przy godzinie.

## Git i zakres

- Zweryfikowany lokalny HEAD: `937e008` — `UI: add persona and screen URLs with document details`. Wcześniej commit został wypchnięty do origin/main; wtedy potwierdzono zdalny hash, 0/0 i czyste drzewo. Teraz nie wykonano fetch ani nowego porównania ze zdalnym serwerem.
- Wszystkie późniejsze zmiany opisane poniżej i ten zapis są lokalne, niezatwierdzone. Nie wykonywać nowego commita/pusha bez polecenia użytkownika.
- Dane nadal są fikcyjnymi fixture. Nie dodano backendu tożsamości, rejestrów, LLM ani operacji AWS. Zachowano wcześniejsze zmiany i podgląd kalendarza bez rzeczywistej synchronizacji Google.

## Karta nie może rosnąć

- Użytkownik jawnie skorygował pierwszy wariant odsłaniania danych: **dane mają mieścić się na karcie jak w oryginale; karta nie może się powiększać**.
- Otwarty DocumentHero zachowuje proporcje **358:234**. Przycisk z Eye/EyeSlash „Pokaż dane” / „Ukryj dane” odsłania lokalny panel umieszczony absolutnie obok zdjęcia. Nie zmienia wysokości karty ani pozycji dalszej zawartości. Kontrolka ma pole dotyku 44 px i aria-expanded/controls.
- `phone/document-card-data.tsx` używa istniejących fixture i tłumaczeń. mDowód pokazuje datę urodzenia, numer, ważność i miejscowość; pozostałe karty mają ograniczony zestaw najważniejszych pól. Zdrowie pokazuje grupę krwi i choroby. Pełne pola pozostają w tabelce poniżej.
- Podsumowania emerytury/niepełnosprawności to numer i rodzaj świadczenia/stopień; zawód ma numer i profesję, bez zdublowanego PWZ. Ograniczenie liczby pól rozwiązało kolizje długich tłumaczeń w wysokim kontraście, bez zwiększania karty.
- `document-layouts.css` ogranicza ten układ do hero. Zwykłe karty główne zachowują dotychczasowy widok. Klucz persona/kind w `document-details.tsx` resetuje odsłonięcie przy zmianie osoby lub dokumentu. Odsłonięcie nie trafia do URL.

## Wynik QR zastępuje skaner

- Po rozpoznaniu obrazu/aparatu lub poprawnym kodzie cyfrowym PhoneQrPanel usuwa capture/manual z DOM i pokazuje wynik. Na dole panelu jest osobny, przypięty **„Zeskanuj ponownie”** z ikoną skanowania.
- Wynik dostaje fokus i przewija się na początek. Powrót do skanowania usuwa poprzedni wynik; po kodzie ręcznym przechodzi do trasy skanera. Capture odmontowuje się, a jego kamera jest zwalniana.
- Dane dotyczą zeskanowanego subject; persona czytającego pozostaje bez zmian. mDowód w wyniku pokazuje też istniejące pola tożsamości przez DocumentCardData.
- Odmowa dostępu, wyłączone udostępnianie i nieobsługiwany kod pokazują błąd z możliwością ponownego skanu. Zachowano pełny odczyt zdrowia tylko dla uprawnionych fixture i publiczny kontakt A12 bez danych medycznych. Nie zmieniono zasad QR ani nie wprowadzono autoryzacji serwerowej.
- Wynik odczytu jest lokalny, bez payloadu, cyfr i danych zdrowotnych w URL. Główne pliki: `phone/qr-panel.tsx`, `qr-result.tsx`, `qr.css` oraz słowniki PL/EN/DE.

## Nagłówek i ekran Więcej

- W nagłówku wewnątrz telefonu lupka **Szukaj** jest bezpośrednio przed kopertą, z Bootstrap Search, etykietą i tooltipem PL/EN/DE. Kliknięcie pokazuje obecny komunikat niedostępności; wyszukiwarka nie jest zaimplementowana.
- Dolna zakładka **Więcej** otwiera `/[locale]/more?persona=Axx`, zamiast uruchamiać panel projektu. Hamburger nagłówka nadal otwiera niezależny aside. Aktywna dolna zakładka odpowiada ekranowi aplikacji.
- `schema/phone-more.ts` określa 3 sekcje i 15 pozycji: Twoje dane — kontaktowe, zameldowania, paszportu; Ustawienia — hasło, biometria, powiadomienia, wygląd, język, certyfikaty; Pozostałe — aktywność, o aplikacji, pomoc, ocena, pomysł, dezaktywacja.
- `phone/more.tsx` używa PhoneActionRow: ikona, tekst i prawy szewron. Na końcu jest osobny czerwony **Wyloguj się**, również z ikoną i szewronem. Style są w `more.css`; tłumaczenia w `home.phone.more`.
- Wszystkie pozycje i wylogowanie pokazują komunikat makiety. Nie wdrożono nowych ustawień, zmiany hasła, biometrii, dezaktywacji ani rzeczywistego wylogowania. Route, nagłówek i dolną nawigację rozszerzono o section more; parser nie przyjmuje dowolnych podstron menu.

## DEMO i preferencje

- **Najnowsza instrukcja użytkownika dopuszcza dodatkowe DEMO**: dwa czerwone napisy kursywą po obu stronach dolnego paska gestu Home. Zmieniono `home-gesture.tsx` i `phone-preview.css`. Są dekoracyjne, aria-hidden, bez zdarzeń wskaźnika; uwzględniają safe area i nie zastępują przycisku Home. Pozostaje wcześniejsze DEMO przy godzinie.
- Rozmowa o przechowywaniu kolejności kart była poradą, bez zgody na implementację. Propozycja: URL dla osoby/ekranu, istniejące cookies języka/motywu/kontrastu, localStorage dla układu, aside i przyszłej kolejności per osoba oraz reset preferencji. **Nie dodano localStorage, przestawiania kart ani resetu demo.**

## Sprawdzenia i ograniczenia dowodów

- Dla odsłaniania i stałego rozmiaru kart przeszły typy/lint/build oraz Edge dla 58 kart i PL/EN/DE. W kontroli 174 widoków przy 320 px znaleziono kolizje dłuższych opisów; po ograniczeniu podsumowań końcowa kontrola 30 widoków wszystkich dotkniętych person przeszła także w wysokim kontraście.
- Rozszerzono `identity-details.browser.mjs`: odsłonięcie numeru/miejscowości, Enter do ukrycia, niezmieniona wysokość i pola nad kontrolką. Pełna regresja 19 osób, PL/EN/DE, 1280/768/390/320, kalendarza, routingu i QR przeszła.
- Wynik QR: rzeczywiste dekodowanie obrazów w trzech językach, kontrolowany strumień aparatu z potwierdzonym zatrzymaniem tracków, odczyt identity/emergency/publicContact i odmowy/niepoprawny kod przeszły. Trwały test obejmuje cyfry → wynik → ponowny skan, zachowanie persony czytającej, brak capture i przypięty przycisk.
- Więcej: pnpm check/build, 3 testy Node nawigacji oraz Edge przy 320 px PL/EN/DE przeszły. Sprawdzono kompletność/kolejność 15 pozycji, ikony/szewrony, 16 komunikatów i zwrot fokusu, czerwone wylogowanie, URL/reload/Back, kontrast oraz niezależny hamburger. Dla lupki przeszły check/build i Edge 320/390/1280 PL/EN/DE.
- **Po ostatnich dwóch napisach DEMO wykonano tylko pnpm check i git diff --check — oba poprawne. Nie ponawiano builda ani testu przeglądarkowego po tej dekoracyjnej zmianie.** Nie przedstawiać wcześniejszych wyników jako nowego testu tych napisów.
- Launchery, zrzuty i wyniki z `.next`/katalogu tymczasowego są artefaktami lokalnymi; build usuwa pomocniki `.next`. Nie zapisywać ich w pamięci ani repo. Kamera kontrolowana nie zastępuje odbioru fizycznego telefonu.
- Dokumentacja `docs/0208-phone-routing-document-details.pl.md` i dotychczasowy backlog powstały przed późniejszym odsłanianiem danych, wynikiem QR, lupką, Więcej i nowymi napisami DEMO. Wymagają aktualizacji przy następnym zleceniu dokumentacji; ten zapis ich nie zmienia.
