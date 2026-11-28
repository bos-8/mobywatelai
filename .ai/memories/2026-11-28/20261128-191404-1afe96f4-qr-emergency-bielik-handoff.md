---
file: .ai/memories/2026-11-28/20261128-191404-1afe96f4-qr-emergency-bielik-handoff.md
brief: 'Skaner QR, karta ratunkowa na fixture, HTTPS/HMR i favicon oraz zakres narzędzi Bielika i granice testów.'
created: 2026-11-28T19:14:04.5658410+01:00
updated: 2026-11-28T19:14:04.5658410+01:00
tags: [handoff, qr, emergency, bielik, development, validation]
---

# QR ratunkowy, Bielik i stan aplikacji

## Decyzje i zakres

- D-33 pozostaje bazą: dane person i wyniki procesów są stałymi, wspólnymi mockami; model ma generować odpowiedzi na ich podstawie. Rozmowa LLM i Harness nadal nie są podłączone.
- Każda osoba A01–A18 ma mDowód. Wybór osoby pozostaje lokalny dla widoku; skanowanie cudzej karty nie zmienia tożsamości czytającego.
- Jedyny podpis DEMO pozostaje przy godzinie. Nowe ekrany QR nie dodają etykiet demonstracji. Blokada WEB jest ekranem aplikacji, bez PIN i bez dostępu z systemowej blokady Android/iOS.
- Kierunek Bielika: mniejszy model wybierający wąskie narzędzia, a procedury, uprawnienia i walidacja w kodzie. Wystarczalność modelu wymaga pomiaru. Bazowy Qwen3 32B i wspólne API Harness nie zostały zmienione; endpoint Bielika nie jest potwierdzony.

## Wykonany QR

- Dodano qr-scanner 1.4.2 i qrcode.react 4.2.0, przypięte w app/package.json i rootowym lockfile. Skanowanie z aparatu lub pliku do 10 MB; aparat dopiero po kliknięciu, z preferencją tylnej kamery i opcją zdjęcia po odmowie.
- Format jest zamknięty: mobywatelai:1 z rodzajem identity/emergency i znaną personą. Nie otwiera zewnętrznych URL i nie obsługuje rzeczywistych kodów oficjalnego mObywatela. QR nie zawiera danych medycznych ani poświadczenia; jest jawną referencją do publicznych fixture.
- Główne pliki: [parser QR](../../../app/src/schema/qr.ts), [karty ratunkowe](../../../app/src/schema/emergency-cards.ts), [ekran i blokada](../../../app/src/ui/components/phone/qr-panel.tsx), [aparat i zdjęcie](../../../app/src/ui/components/phone/qr-capture.tsx), [wynik odczytu](../../../app/src/ui/components/phone/qr-result.tsx).
- A16 ma udostępnioną fikcyjną kartę: choroba, lek, deklarowana grupa krwi i osoba ICE. Brak danych alergii i numeru telefonu jest oznaczony jako nieuzupełniony, bez wymyślania faktów. A17 ma wyłączone udostępnienie. Reszta nie dostaje automatycznie diagnoz.
- Kartę A16 może odczytać A14, A15 lub właścicielka. To reguła scenariusza po stronie klienta, nie zabezpieczenie prawdziwych danych ani potwierdzenie zawodu. Nie podmieniać fixture na dane rzeczywistych pacjentów.
- Próba pokazu: A16 na komputerze, kłódka i karta ratunkowa; A14/A15 na telefonie, skaner i zgoda na aparat. Możliwy odczyt zdjęcia. mDowód otwiera własny QR, karta zdrowia wariant ratunkowy; powrót z QR blokady nadal prowadzi do blokady.
- Aparat zatrzymuje ścieżki po wyniku, wyjściu, ukryciu strony, zmianie trybu/persony i anulowaniu. Każda próba ma własny element wideo: spóźniona zgoda starej próby nie zatrzymuje nowszej kamery. Nowy odczyt czyści poprzedni wynik.

## DEV i interfejs

- Poprawiono Next Image: rzeczywiste wymiary portretu 256 x 336; miniatury ze stałą szerokością i height:auto; dokument zachowuje kadrowanie 74 x 96 z object-fit:cover.
- DEV nasłuchuje na 0.0.0.0. Użytkownik potwierdził HTTPS z telefonu w sieci lokalnej; pozostawić HTTPS jako wariant domyślny. dev:http jest opcjonalny, bez zmiany prywatnego env.
- allowedDevOrigins obejmuje nazwę DEV, jawny loopback 127.0.0.1/[::1] i adresy IPv4 komputera. Pominięcie 127.0.0.1 blokowało HMR; poprawka zwróciła rzeczywisty handshake 101. Bez globalnego wildcardu. Komunikat launchera wyjaśnia HTTPS/DNS/CA zamiast kierować obowiązkowo do HTTP.
- Dodano SVG i ICO ikony strony; favicon.ico i icon.svg zwracają 200. Nie zmieniano zaufania CA, zapory ani routera.

## Sprawdzenia i ograniczenia

- TypeScript, ESLint i końcowy produkcyjny build przeszły. Parser: 36 par kodowania/odczytu i odrzucenie nieznanych wersji, person oraz URL; polityka udostępnienia sprawdzona dla 18 profili.
- Edge DEV: rzeczywiste dekodowanie wygenerowanych obrazów, wymuszony fallback workera bez BarcodeDetector, A16 do A14 z zachowaniem czytającego, odmowy A17 i zwykłego profilu, blokada aplikacji, PL/EN/DE oraz 320 px.
- Kamera była kontrolowanym MediaStream z canvas, bez fizycznego aparatu: klatki QR, zatrzymanie po wyniku, odmowa, spóźniona zgoda po wyjściu i wyścig anuluj/uruchom ponownie. Zatrzymanie starej próby zachowuje aktualny strumień.
- Produkcyjny smoke odczytał kartę w workerze i potwierdził trasy językowe, health oraz ikony. Jedna końcowa próba miała timeout bez wyjątku JS; po dodaniu diagnostyki dwie świeże sesje przeszły bez zmiany aplikacji. Przyczyna jednostkowego timeoutu pozostaje nieustalona; nie przedstawiać tego jako dowodu pełnej niezawodności.
- Aparat fizycznego telefonu, prawdziwe uprawnienia lekarza, systemowa blokada, secure QR/sesje, offline SOS i realne zgłoszenia nie są zweryfikowane ani wdrożone. Samo potwierdzenie wejścia przez HTTPS nie jest testem aparatu.
- Kontrole dokumentacji i whitespace przeszły. Skrypty/zrzuty były tymczasowe w ignorowanym .next; build może je usuwać. Nie istnieje na tej podstawie trwały zestaw CI/E2E.
- Tymczasowe serwery i profile Edge zatrzymano/usunięto; DEV użytkownika pozostawiono uruchomiony, health 200. Prywatny env i certyfikaty zachowano bez zmian. next-env.d.ts jest generowany przez Next i może zmieniać importy typów DEV/PROD.

## Dalsza praca i dokumentacja

- [QR ratunkowy i Bielik z narzędziami](../../../docs/0112-qr-emergency-bielik-tools.pl.md) jest główną specyfikacją bieżącego zakresu. [Architektura bezpiecznej wymiany](../../../docs/0207-multi-session-qr.pl.md) nadal opisuje przyszłe sesje, tokeny i zgody backendowe.
- [Backlog](../../../docs/9999-backlog.pl.md): DONE-30 do DONE-32, IDEA-18/19; [założenia](../../../docs/0101-assumptions.pl.md): D-45 do D-50. Opisane narzędzia Bielika nie są działającymi wywołaniami modelu.
- Do realizacji: pomoc seniorom przy PESEL i utracie dowodu, oszustwa na wnuczka/policjanta, zmiana motywu po potwierdzeniu, przygotowanie zgłoszenia zagrożenia. Operacje urzędowe mają dawać stały wynik mocka, motyw rzeczywistą zmianę preferencji; anulowanie nie wykonuje akcji.
- Zagrożenie na torach ma gotową procedurę i kontakt niezależne od generowania; numer naklejki, zdjęcie i 15-sekundowy hold nie blokują pomocy. Nie deklarować zgłoszenia służbom, zatrzymania ruchu czy powiadomienia lekarza bez odbiorcy i potwierdzenia. Przed implementacją odczytać źródła podlinkowane w dokumentacji.
- Nadal otwarte: fizyczne kamery Android/iOS i zimny start workera, audyt dostępności, backendowa tożsamość i zgody, natywna blokada, wybór pierwszego procesu i retencji sesji, integracja Harness, Terraform, QA Docker i Lightsail. Nie wykonano operacji AWS.
- HEAD to 8458332 (wcześniej wypchnięty na origin/main). Późniejsze poprawki DEV, QR i dokumentacji pozostają niezatwierdzone; zachować je. Ten zapis pamięci nie wykonuje commita ani pusha.
