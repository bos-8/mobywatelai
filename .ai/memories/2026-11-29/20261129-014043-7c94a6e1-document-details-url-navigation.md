---
file: .ai/memories/2026-11-29/20261129-014043-7c94a6e1-document-details-url-navigation.md
brief: 'Szczegóły kart według wzorca oraz routing osoby, ekranów i etapów QR we wspólnym layoucie Next.js.'
created: 2026-11-29T01:40:43+01:00
updated: 2026-11-29T01:40:43+01:00
tags: [handoff, phone, cards, routing, personas, qr, validation]
---

# Szczegóły kart i adresowalne widoki telefonu

Zapis uzupełnia poprzednią notatkę usług/spraw/QR. Zastępuje jej stwierdzenia, że ekran spraw nie ma trasy URL i że główny stan nawigacji należy do lokalnego useState w PhoneScreen.

## Git i zakres

- Zweryfikowany HEAD: `2e541da` — `UI: add service catalogue, task screen and QR document selection`. Ten commit został wcześniej wypchnięty. Przy tym zapisie nie wykonywano fetch ani nowej weryfikacji zdalnego HEAD.
- Późniejsze szczegóły kart, routing i niniejsza pamięć pozostają lokalnymi zmianami. Nie wykonano kolejnego commita ani pusha.
- Zachowano dotychczasowe usługi, scenariusze, QR, Google Calendar, motywy i kontrast. Dane nadal są fikcyjnymi fixture; brak nowych operacji AWS, LLM, urzędowych lub medycznych backendów.

## Szczegóły dokumentów

- Układ inspirowany wcześniejszym projektem: pełna karta, osobny pasek statusu, cztery okrągłe przyciski i wiersze z etykietą po lewej oraz wartością po prawej. Zachowane dane wybranej osoby, ikony Bootstrap oraz PL/EN/DE.
- Status wynika z istniejących danych i `getDocumentValidity`, względem stałej daty scenariusza `DEMO_REFERENCE_DATE = 2026-11-28`. Obsługiwane ważny, wygasa dzisiaj, wygasły i nieznany. Nie dopisywać ważności dokumentom bez daty; daty OC/przeglądu pojazdu nie są datą ważności dokumentu.
- Zdrowie pokazuje deklarację lub potrzebę uzupełnienia danych, zamiast urzędowej ważności. Istniejące komunikaty o brakach i publicznym kontakcie A12 pozostają czynne.
- Przyciski: QR potwierdzający dane; szczegóły z przewinięciem i fokusem na danych; ochrona PESEL/zgubiony portfel lub udostępnianie zdrowia; asystent. QR i nawigacja działają. Ochrona/portfel/udostępnianie pokazują istniejący komunikat niedostępności; przycisk AI otwiera ekran asystenta, bez wywołania LLM.
- Główna implementacja: `app/src/ui/components/phone/document-details.tsx`, `phone-screen.css`, podłączenie w `phone-screen.tsx` i tłumaczenia `i18n/{pl,en,de}/home.json`.

## Kontrakt URL

Użytkownik zaakceptował odtwarzanie osoby oraz odpowiedniego widoku z adresu. Każdy adres ma prefiks języka i parametr fikcyjnego ID, np. `?persona=A12`.

| Ścieżka po prefiksie języka | Widok |
| --- | --- |
| pusty, np. `/pl?persona=A04` | Dokumenty główne |
| `/documents/{kind}` | Szczegóły przypisanej karty |
| `/services`, `/tasks`, `/ai` | Usługi, sprawy, asystent |
| `/qr` | Ekran startowy Kod QR |
| `/qr/scan`, `/qr/manual` | Skaner lub panel ośmiu cyfr |
| `/qr/show/{kind}` | Własny QR z wyborem dokumentu |
| `/qr/document/{kind}` | Bezpośredni QR z karty/nagłówka |
| `/documents/{kind}/qr` | QR otwarty ze szczegółów |

- `kind` to istniejący identyfikator schematu, np. `identity`, `medical`, `driving`, `professional`. Nie nazwa tłumaczona ani dane osobowe.
- Nieznane ID osoby jest normalizowane do A04. Nieprzypisana karta wraca do głównej wybranej osoby. Niepoprawny kształt trasy daje 404. W selektorze własnego QR niedostępne zdrowie wraca do mDowodu; A17 nie udostępnia zdrowia, publiczny kontakt A12 pozostaje dostępny.
- Zmiana osoby zachowuje zgodny widok. Wszystkie dane pochodzą już od nowej osoby. Gdy brak danej karty, następuje powrót do jej dokumentów głównych.
- Odświeżenie, link bezpośredni, Wstecz/Dalej oraz zmiana języka odtwarzają adresowalny widok. QR jest generowany na nowo według aktualnego okna czasu, a nie utrwalany jako token w URL.
- Adres nie zawiera danych zdrowotnych, wyniku skanowania ani cyfr/payloadu QR. Modale, rozwinięcia, aparat, wpisane cyfry i animacje pozostają lokalne. Blokada, rozmiar aside i układ stos/siatka/karuzela nie są zapisane w URL; nie obiecywać ich odtworzenia po pełnym przeładowaniu.

## Architektura routingu

- Dawny `app/src/app/[locale]/page.tsx` przeniesiono do `app/src/app/[locale]/(phone)/layout.tsx`: wspólny provider home/common i HomeWorkspace. Layout renderuje także children.
- `(phone)/page.tsx` i `(phone)/[...phone]/page.tsx` nie dublują workspace; strona catch-all waliduje ścieżkę. Grupa `(phone)` nie jest częścią adresu. Statyczne about/team pozostają poza grupą.
- `app/src/schema/phone-navigation.ts`: parser/serializer, dopasowanie kart do osoby i bezpieczne wartości domyślne.
- `app/src/ui/components/phone/use-phone-navigation.ts`: stan wynika z usePathname/useSearchParams, przejścia używają standardowego Next.js router.push/replace/back bez przewijania całej strony. Normalizacja URL ma ochronę przed opóźnionym efektem nadpisującym nowszy adres.
- HomeWorkspace przekazuje osobę, route, navigate i back do PhoneScreen. Mapa poprzednich adresów jest tylko pamięcią bieżącego workspace; po bezpośrednim wejściu dostępny jest powrót do bezpiecznego widoku domyślnego.
- PhoneQrPanel ma kontrolowany etap i wybrany dokument. Zmiana etapu/rodzaju remountuje panel, aby nie przenosić poprzedniego wyniku i zakończyć poprzedni capture. Fokus powrotu jest przywracany po commicie nawigacji przez useLayoutEffect w PhoneScreen.
- Ważne: początkowy wariant z ręcznym native pushState na osobnych stronach nie przeszedł regresji powrotów. Zastąpił go standardowy router i wspólny layout. Nie przywracać kopii HomeWorkspace w każdej stronie ani przekazywania wewnętrznych flag Next.js do ręcznej synchronizacji historii.

## Zweryfikowano

- `pnpm check` i `pnpm build`: zakończone pomyślnie na finalnym wariancie standardowego routera/layoutu.
- Testy Node: trzy nowe przypadki `phone-navigation.test.mjs` obejmują wszystkie przypisane karty i warianty QR, prawidłowe/nieprawidłowe ścieżki, ID i zgodność osoby. Razem z testami QR i emergency-cards przeszło 15 testów. Wcześniej dla szczegółów przeszło także 20 testów dokumentów, danych szczegółowych i zdrowia.
- Pełna regresja Edge na własnym lokalnym serwerze produkcyjnym: PL/EN/DE, szerokości 1280/768/390/320, ważność i dane dokumentów, klawiatura/fokus/kontrast, wszystkie 19 postaci oraz podglądy kalendarza bez wyjścia do Google.
- Rozszerzony `app/tests/identity-details.browser.mjs`: deep link i reload, Wstecz/Dalej, etapy skaner/manual/własny QR, wybór dokumentu, zachowanie języka/osoby i bezpieczne fallbacki; wszystko przeszło.
- Dodatkowy ograniczony przebieg sprawdził te same nowe linki oraz zachowanie tożsamości węzła HomeWorkspace przy przejściu i browser Back. Przeszedł po poprawce serializacji pomocniczej zmiennej testu CDP.
- Dla wcześniejszej zmiany szczegółów przeszły przeglądarkowo wszystkie 58 przypisanych kart oraz kliknięcia QR, komunikatu ochrony i przejścia do AI.
- Pomocnicze launchery, wyniki i grafiki z testów są w ignorowanym `.next` lub katalogu tymczasowym. Build usuwa pomocniki `.next`; nie uznawać ich za trwały interfejs repozytorium. Serwer użytkownika DEV nie był zatrzymywany.

## Dalsza praca

- Brak nowego uzgodnionego zakresu poza zapisaniem pamięci. Commit/push wymaga kolejnego polecenia użytkownika.
- Integracje AI/Harness, prawdziwe operacje dokumentów, urzędów i zdrowia oraz bezpieczne serwerowe uprawnienia pozostają odrębnym backlogiem; obecny routing ich nie realizuje.
