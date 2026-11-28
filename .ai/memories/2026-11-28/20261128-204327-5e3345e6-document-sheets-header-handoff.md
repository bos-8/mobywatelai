---
file: .ai/memories/2026-11-28/20261128-204327-5e3345e6-document-sheets-header-handoff.md
brief: 'Szczegóły wszystkich kart, stałe dane dokumentów, kompaktowy nagłówek obok godła i wyniki sprawdzeń.'
created: 2026-11-28T20:43:27.6518502+01:00
updated: 2026-11-28T20:43:27.6518502+01:00
tags: [handoff, ui, documents, animation, accessibility, validation]
---

# Szczegóły kart i wspólny nagłówek

## Uzgodnione i wykonane

- Kliknięcie każdej przypisanej karty otwiera szczegóły z informacjami właściwymi dla dokumentu i profilu. Użytkownik wybrał wysuwanie szczegółów od dołu; nie animować stosu kart na stronie głównej.
- Obsługiwane są wszystkie 12 rodzajów kart: mDowód, prawo jazdy, pojazd, szkoła, studia, duża rodzina, świadczenie emerytalne/rentowe, niepełnosprawność, uprawnienia lekarza, kwalifikacje zawodowe, zdrowie i ochrona czasowa. Katalog 18 osób zawiera łącznie 41 przypisań dokumentów.
- Po otwarciu dokumentu jego nazwa jest obok godła w jednym nagłówku z powrotem; poniżej 768 px pozostaje też hamburger. Nie powtarzać dużego tytułu nad danymi. Wysokość nagłówka wynosi 56 px, godło 28 px, obszary przycisków 44 x 44 px; nazwa zajmuje maksymalnie dwie linie. Lista dokumentów zachowuje własne przyciski skanera, skrzynki i powiadomień.
- Szczegóły mają animację wejścia 280 ms i własne przewijanie. Preferencja ograniczonego ruchu wyłącza animację. Interfejs i nowe pola mają tłumaczenia PL/EN/DE.

## Implementacja i reguły utrzymania

- [PhoneScreen](../../../app/src/ui/components/phone-screen.tsx) utrzymuje documentKind oraz wspólne documentTitleId. [PhoneHeader](../../../app/src/ui/components/phone/header.tsx) renderuje i fokusuje tytuł, a sekcje danych wskazują go przez aria-labelledby. Back/Escape przywracają fokus wybranej karcie.
- [PhoneDocumentDetails](../../../app/src/ui/components/phone/document-details.tsx) składa animowany widok, dane konkretnego rodzaju oraz przyciski QR. mDowód zachowuje osobny [PhoneIdentityDetails](../../../app/src/ui/components/phone/identity-details.tsx). Geometria i animacja są w [phone-screen.css](../../../app/src/ui/components/phone/phone-screen.css).
- [demo-document-details.ts](../../../app/src/schema/demo-document-details.ts) zawiera niezmienne fikcyjne dane pozostałych dokumentów, z polami właściwymi dla typu. Nieprzypisany dokument zwraca null, bez zastępowania go danymi innej osoby. A02 ma tymczasowe prawo jazdy; A08 inne kategorie. Daty i numery są stałymi danymi scenariusza, bez gwarancji prawnej poprawności terminów.
- Dane mDowodu i jego ważność nadal pochodzą z demo-documents.ts; dane zdrowotne z emergency-cards.ts. Data scenariusza pochodzi z DEMO_REFERENCE_DATE, a wyświetlanie dat używa UTC i języka interfejsu. Nie zastępować dat scenariusza bieżącą datą urządzenia.
- mDowód ma przycisk „Pokaż kod QR”, zdrowie „Pokaż kod ratunkowy”. Powrót z QR zachowuje otwarty dokument i fokusuje tytuł w nagłówku. A17 nadal ma wyłączone udostępnianie, A16 włączone. Są to publiczne fixture i reguły pokazu, bez rzeczywistej autoryzacji lekarza.
- Zmiana osoby lub blokady przebudowuje PhoneScreen przez istniejący klucz i zamyka szczegóły oraz QR. Zachować jeden stan blokady w HomeWorkspace i ikony react-bootstrap-icons.
- Opis działania zaktualizowano w [strukturze Next.js](../../../docs/0206-nextjs-source-structure.pl.md) oraz [dokumencie QR/Bielik](../../../docs/0112-qr-emergency-bielik-tools.pl.md). Dane pozostają wspólnymi mockami; rzeczywiste integracje LLM, urzędów, służb i bezpiecznej wymiany danych są nadal planowane.

## Sprawdzenia wykonane przed zapisem pamięci

- Przeszły pnpm check, produkcyjny pnpm build i 14 testów danych w demo-documents.test.mjs oraz document-details.test.mjs. Testy obejmują m.in. przypisania, stabilność i unikalność danych, daty, odrębne pola dokumentów oraz tłumaczenia.
- Gotowy build przeszedł 156 sprawdzeń nagłówków w Edge: 12 rodzajów kart oraz wariant tymczasowego prawa jazdy, PL/EN/DE i szerokości 1280/768/390/320 px. Potwierdzono brak powielonego tytułu, etykiety sekcji, fokus, brak obcięcia nazw i przepełnień, położenie obok godła, obszary przycisków, menu oraz powrót z własnych QR.
- Istniejący identity-details.browser.mjs przeszedł dla PL/EN/DE przy czterech szerokościach oraz wszystkich 18 osób: dane, ważność, klawiatura, strefa czasowa, kontrast i reset szczegółów po zmianie osoby. Obejrzano zrzuty PL przy 390 px i DE przy 320 px. Smoke nagłówków nie zgłosił wyjątków runtime ani ostrzeżeń proporcji next/image.
- Przeszły kontrole Markdown, linków, taksonomii i git diff --check. Lokalny endpoint DEV HTTPS zwrócił 200. To nie stanowi testu fizycznego aparatu telefonu ani integracji backendowej.
- Tymczasowe skrypty i zrzuty w .next są ignorowane i build może je usunąć. W testach współrzędnych niższych kart klikać widoczny .ui-card-header. Dialog menu sprawdzać przez [open], a podczas oczekiwania na animacje pomijać nieskończoną animację kropki DEMO. Sprawdzenia pamięci nie wymagają ponawiania builda aplikacji.

## Stan Git i dalsza praca

- Aktualna gałąź to main, HEAD fceec5ed126d6fd69e8c329f8fead00a33700018: merge wcześniejszych szczegółów mDowodu ze skanerem QR i blokadą telefonu. Zastępuje historyczne wskazanie HEAD 8458332 w poprzednich notatkach.
- Powyższe rozszerzenie szczegółów, nowy nagłówek, tłumaczenia, testy i dokumentacja pozostają niezatwierdzone. Ten zapis pamięci nie wykonuje commita, pobierania zmian ani pusha; zachować pozostałe zmiany użytkownika.
- Pozostałe wymagania i ograniczenia QR, SOS, Bielika, Harness, QA Docker oraz Lightsail pozostają w istniejącej dokumentacji i backlogu. Wcześniejszy pojedynczy timeout workera QR oraz akceptacja fizycznego aparatu nie zostały rozstrzygnięte przez test nagłówków.
