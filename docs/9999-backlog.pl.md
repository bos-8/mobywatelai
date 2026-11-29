---
brief: 'Backlog realizacji aplikacji Next.js na Lightsail z AgentCore i Qwen MoE, zależnościami oraz kryteriami odbioru.'
tags: [backlog, delivery, acceptance, priorities]
---

# Backlog

## Jak czytać status

- `[x]` oznacza wykonanie poparte ustaleniami lub wynikami sprawdzeń z tej sesji.
- `[ ]` oznacza zadanie do wykonania; opis docelowego zachowania nie jest implementacją.
- **P0**: konieczne przed publiczną demonstracją podstawowego procesu.
- **P1**: kolejne rozszerzenia; wchodzą do P0 tylko po wyborze do zakresu pierwszego pokazu.
- **P2**: dalszy rozwój poza bazową demonstracją.

Repozytorium zawiera Next.js w `app/`, dokumentację, szablony env i lokalny certyfikat DEV/QA. Działają responsywny podgląd telefonu, wysuwany aside, języki i preferencje, endpoint zdrowia oraz DEV HTTPS. Wdrożone są osobne warstwy Terraform agenta i hostingu Lightsail. Rozmowy Qwen, dziesięć narzędzi i potwierdzanie akcji na mockach korzystają z bezpośredniego OAuth/JWT. Rzeczywisty streaming sprawdzono w DEV, lokalnym Docker QA i na publicznym HTTPS. Historia i zgody pozostają w pamięci jednego procesu. Rzeczywiste procesy urzędowe, współdzielony magazyn wielu instancji i pełny odbiór eksploatacyjny pozostają do wykonania. [Integracja](0212-llm-application-integration.pl.md), [hosting](0213-lightsail-container.pl.md).

## Wykonane

- [x] **DONE-01 — Analiza kopii referencyjnej.** Rozpoznano backend Python, frontend JavaScript, 66 narzędzi, 1861 kart i 22 769 fragmentów wiedzy. Oddzielono symulacje od integracji. Dowód: [analiza](0102-reference-analysis.pl.md).
- [x] **DONE-02 — Sprawdzenia offline referencji.** Składnia 8 plików Python i 9 JS, obsługa 27 akcji, parsowanie JSONL, zapytanie BM25 i lokalne endpointy przeszły sprawdzenia. Test potwierdził przyjęcie spreparowanej demonstracyjnej akcji; nie jest to zaliczenie zabezpieczeń.
- [x] **DONE-03 — Wybór technologii bazowych.** Next.js WEB + SERVER, Lightsail z load balancerem, Frankfurt, AgentCore i Qwen3 32B `qwen.qwen3-32b-v1:0` uzgodniono z użytkownikiem.
- [x] **DONE-04 — Weryfikacja katalogowa AWS.** Dokumentacja potwierdza Qwen3 32B i AgentCore we Frankfurcie. Dostępność na konkretnym koncie, limity i inferencja pozostają zadaniami P0.
- [x] **DONE-05 — Dokumentacja i backlog.** Przygotowano README, mapę, założenia, analizę, architekturę i ten backlog. Wyniki walidacji dokumentacji należy odczytywać z raportu bieżącej sesji; samo utworzenie plików nie oznacza poprawnego wdrożenia aplikacji.
- [x] **DONE-06 — Struktura i podział środowisk.** Utworzono `app/`, dwie warstwy `infra/aws/`, `infra/docker/` i katalogi DEV/QA/PROD z pustymi `.gitkeep`. Zapisano wspólne API Harness i oddzielne sesje. Dowód: [struktura i środowiska](0202-repository-environments.pl.md). Nie utworzono kodu ani konfiguracji uruchomieniowej.
- [x] **DONE-07 — Certyfikat DEV/QA i ignorowanie plików lokalnych.** WSL2 mkcert wygenerował `*.mobywatelai.local` oraz domenę bazową. Sprawdzono zgodność klucza, nazwy DEV/QA i istniejące zaufanie Windows do CA. `.gitignore` wyklucza TLS, lokalne sekrety i artefakty; żaden prywatny klucz nie jest śledzony. Dowód: [lokalny TLS](0203-local-tls.pl.md). Konfiguracja serwerów HTTPS i hosts pozostaje do wykonania.
- [x] **DONE-08 — Env i env.example w stylu źródłowym.** Przygotowano cztery szablony i cztery ignorowane kopie: Web DEV w `app/` oraz DEV/QA/PROD w `infra/environments/`. Zachowano sekcje, angielskie komentarze i istotne nazwy `modulon-poc`; dostosowano hosty, cookies, certyfikaty i kontrakt Harness. Brakujące endpointy i poświadczenia są puste. Dowód: [konfiguracja środowiskowa](0204-environment-configuration.pl.md). Nie zaimplementowano loaderów ani launcherów.
- [x] **DONE-09 — Szkielet Next.js w app.** Next.js 16.4.6, React 19.3.1, TypeScript 6.0.3, App Router, server-only branding, `/api/health` i DEV HTTPS z istniejącym certyfikatem. Lint, typy, build i smoke runtime przeszły. Prywatny env zachowano bez zmian. Dowód: [szkielet Next.js](0205-nextjs-bootstrap.pl.md). Nie oznacza to działania klienta Harness, sesji, Docker lub AWS.
- [x] **DONE-10 — Rootowy workspace i polecenia pnpm.** Na wzór `modulon-poc` dodano `package.json`, workspace z `app/`, wspólny lockfile i `pnpm dev`, `check`, `build`, `start` oraz aliasy komponentu `:web`. Obsługują obecny Web; lifecycle infrastruktury pozostaje osobnym zadaniem. Env i certyfikaty zachowują swoje dotychczasowe ścieżki.
- [x] **DONE-11 — Struktura UI, schema i i18n.** Na wzór `modulon-poc` rozdzielono `src/ui/{basic,components,layout}`, `src/schema/` i `src/i18n/`. Wspólne teksty są w `common.json`, a `/` korzysta z `home.json`; kolejne pliki mają odwzorowywać URL. Dowód: [struktura kodu Next.js](0206-nextjs-source-structure.pl.md). Późniejszy navbar, footer i PL/EN opisuje DONE-12; kontrakty domenowe pozostają do wykonania.
- [x] **DONE-12 — Navbar, footer i preferencje z Modulonu.** Przeniesiono publiczny układ, style, logo i kontrolki. Przeszły lint, typy, build i test Edge dla szerokości 320/390/768/1280 px, zapisu preferencji, nawigacji i Escape. Późniejsze zmiany języków i usunięcie przycisku logowania opisuje DONE-13. Nie dodano sesji ani backendu logowania. Dowód: [layout i sprawdzenia](0206-nextjs-source-structure.pl.md).
- [x] **DONE-13 — Kompaktowe dropdowny PL/EN/DE i tooltipy.** Dodano niemiecki, zastąpiono cykliczną zmianę języka dropdownem na wzór `TablePageSize` Modulonu, wyśrodkowano menu 128 px i ustawiono otwieranie w dół/górę. Szewrony respektują stan otwarcia i ograniczenie ruchu; tooltipy działają myszą i klawiaturą i chowają się przy otwartym menu. Usunięto przycisk logowania i jego okno. Build, lint, typy oraz test Edge wymiarów, pozycjonowania, wyboru języka, trwałości cookies, klawiatury i tooltipów przeszły. Dowód: [struktura kodu](0206-nextjs-source-structure.pl.md).
- [x] **DONE-14 — Routing `[locale]` jak w Modulonie.** Przeniesiono główny layout i strony do `src/app/[locale]/`, dodano proxy i konfigurację routingu `next-intl`. Działają `/pl`, `/en`, `/de`, lokalizowane linki oraz zmiana prefiksu z zachowaniem dalszej ścieżki, query i hash. URL rozstrzyga język przed cookie; wejścia bez prefiksu przekierowują do polskiej wersji. Health i zasoby publiczne zachowały adresy. Lint, typy, build, test HTTP przekierowań/404/zasobów i test Edge dropdownów przeszły. Dowód: [routing i struktura kodu](0206-nextjs-source-structure.pl.md).
- [x] **DONE-15 — Jednowierszowy navbar bez subnavbaru.** Ikony i tekst są obok siebie, między pozycjami dodano separatory. Usunięto komponent, konfigurację, CSS i tłumaczenia subnavbaru oraz chowanie etykiet przy przewijaniu. Menu mobilne i routing językowy działają. Lint, typy, build oraz test Edge wyrównania, separatorów, przewijania, trzech języków i widoków mobilnych przeszły. Dowód: [navbar i sprawdzenia](0206-nextjs-source-structure.pl.md).
- [x] **DONE-16 — Strona Zespół `/team`.** Dodano trzecią pozycję głównego menu z ikoną osób i separatorami. Strona działa jako `/pl/team`, `/en/team` i `/de/team`, ze słownikami `team.json`. Poprzednie adresy `/[locale]/about/team` przekierowują na nową stronę. Treść opisu pozostaje do uzupełnienia. Lint, typy, build i testy Edge/HTTP tras, przekierowań, aktywnej nawigacji, zmiany języka i menu mobilnego przeszły. Dowód: [struktura kodu](0206-nextjs-source-structure.pl.md).

- [x] **DONE-17 — Branding powłoki.** Usunięto logo, nazwę i link marki z navbaru oraz ich nieużywane style. Footer pokazuje `for mObywatel.ai project` w PL/EN/DE. Dowód: [layout i sprawdzenia](0206-nextjs-source-structure.pl.md).
- [x] **DONE-18 — Telefon i responsywny aside na stronie głównej.** Dodano ekran 390 × 844 px z okrągłą kamerką i ramką w stylu S25 Ultra, skalowany do wolnego miejsca. Od 1024 px panel jest domyślnie rozwinięty; przy 768–1023 px zwinięty z możliwością otwarcia nakładki. Poniżej 768 px sam ekran wypełnia okno, a hamburger otwiera nawigację i ustawienia. Przeszły typy, lint, build oraz test Edge trzech trybów, zwijania, fokusu, Escape, języków i przejścia na `/team`. Karty, przypomnienia i komunikaty są demonstracyjne; API asystenta i rzeczywiste operacje pozostają do implementacji. Dowód: [widok telefonu i aside](0206-nextjs-source-structure.pl.md).

- [x] **DONE-19 — Wysuwany aside obejmujący całą powłokę.** Panel desktopowy zajmuje domyślnie 50% okna i pełną wysokość; wysuwa się z prawej, rezerwując miejsce także dla navbaru i footera. Zwijanie pozostawia szynę 48 px. Uchwyt obsługuje przeciąganie, strzałki, Shift, Home/End i dwuklik przywracający 50%. Build, typy i lint przeszły; Edge potwierdził wspólną zmianę szerokości powłoki, przeciąganie, strzałki, zwijanie i ponowne otwarcie oraz działanie menu tabletowego/mobilnego. Nie sprawdzano osobno każdej kombinacji klawiszy. Dowód: [aside i sprawdzenia](0206-nextjs-source-structure.pl.md).
- [x] **DONE-20 — Wykończenie panelu i uchwytu.** Wyśrodkowano kropki wewnątrz uchwytu i lekko przyciemniono powierzchnie panelu, szyny oraz nakładki. Edge potwierdził zerowe przesunięcie środka ikony w obu osiach; sprawdzono jasny i ciemny motyw oraz build. Dowód: [wygląd aside](0206-nextjs-source-structure.pl.md).
- [x] **DONE-21 — Godzina i oznaczenie DEMO.** Pasek Androida pokazuje lokalną godzinę HH:mm po lewej, odświeżaną co sekundę i po zmianie widoczności karty. Zaraz po niej czerwone, nietłumaczone `• DEMO`. Typy i lint przeszły, późniejszy build również; osobny test czasu w przeglądarce pozostaje do wykonania.
- [x] **DONE-22 — Kursor dotyku w podglądzie telefonu.** Dodano własny okrągły kursor nad ramką i jej zawartością, również przyciskami i inputem. Reguła ograniczona do myszy z hover/fine pointer; nie zmienia obsługi zdarzeń. Build przeszedł; wizualny odbiór kursora pozostaje do wykonania.

- [x] **DONE-23 — Komponenty telefonu i konfigurowalna karta.** Wydzielono `Card`/`CardFields` z kolorami, grafiką i slotami treści oraz osobne komponenty nagłówka, paska Androida, dokumentów, przypomnień, formularza i komunikatu. Rozdzielono CSS ramki, wnętrza aplikacji i powłoki; współdzielono treść aside i usunięto zdublowany nasłuch ruchu wskaźnika. Zachowano układ, warianty języka i demonstracyjne zachowanie. Typy, lint, build, render dodatkowej konfiguracji karty i testy Edge responsywności, interakcji, fokusu oraz zmiany szerokości panelu przeszły. Dowód i API: [komponenty UI](0206-nextjs-source-structure.pl.md).

- [x] **DONE-24 — Jedno oznaczenie trybu i pulsująca kropka.** Usunięto dodatkowe etykiety i objaśnienia demonstracji z UI PL/EN/DE; czerwone `• DEMO` pozostaje przy godzinie. Sama kropka pulsuje co 2,2 s, przy ograniczonym ruchu jest statyczna. Zachowano naturalny komunikat niedostępności dla niewdrożonych funkcji. Typy, lint i build przeszły; Edge sprawdził jedno oznaczenie na stronie głównej, brak powtórzeń na kartach, w komunikacie i stronach informacyjnych, animację samej kropki bez przesuwania tekstu oraz wyłączenie animacji przy reduced motion. Szczegóły: [pasek telefonu](0206-nextjs-source-structure.pl.md).

- [x] **DONE-25 — Godło, portrety i grafiki referencyjne.** Skopiowano 16 nowych plików do `public/demo/`, sprawdzono SHA-256 wszystkich 19 zasobów. Godło zastępuje tarczę w nagłówku telefonu, portret działa w mDowodzie i prawie jazdy; mDowód jest z przodu stosu jak w referencji. Pozostałe zdjęcia, paski i tła są przygotowane do przyszłych kart. Pominięto plik udający SVG oraz gotowy ekran z wpisanymi danymi, zachowano informacje o pochodzeniu i wyłączenia MIT. Typy, lint, build oraz Edge przeszły: HTTP/MIME wszystkich grafik, odczyt obrazów i widoczność portretu na desktopie/tablecie/telefonie, pozostałe interakcje i brak błędów runtime. Dowód: [grafiki i użycie](0206-nextjs-source-structure.pl.md).

- [x] **DONE-26 — Nowe portrety i pionowa karuzela 18 osób.** Najpierw zapisano szczegółowe opisy i osobne prompty; potem wygenerowano 18 nowych twarzy bez zdjęć źródłowych. WebP 256 × 336 px zajmują łącznie około 146 KiB. Sześć postaci ma okulary, A16 przezroczyste soczewki. Karuzela z lekkim 3D zmienia imię, zdjęcie i jawnie przypisane karty telefonu, działa w obu wersjach aside i respektuje ograniczony ruch. Wycofano stare portrety. Typy, lint, build i testy Edge wyboru wszystkich profili, przewijania/klawiatury, zamknięcia nakładki, responsywności i PL/EN/DE przeszły. Pełne procesy i sesje pozostają w IDEA-11/P0-06. [Opisy, prompty i eksport](0111-avatar-portraits.pl.md).

- [x] **DONE-27 — Wyszukiwany selektor i tabelka informacji o osobie.** Karuzelę zastąpiono kompaktową listą rozwijaną. Dodano wyszukiwanie bez diakrytyki, słowa kluczowe ról i brak wyników. Hover/fokus lub przycisk „i” pokazują imię, nazwisko, wiek i krótki opis, bez zmiany profilu. Dopiero kliknięcie wyboru/Enter zatwierdza osobę. Podgląd jest hoverable, mieści się w oknie i działa wewnątrz mobilnego panelu. Typy, lint, build i Edge przeszły dla klawiatury, Escape/fokusu, dotyku, kontrastu oraz PL/EN/DE. [Kontrakt selektora](0111-avatar-portraits.pl.md).
- [x] **DONE-28 — mDowód we wszystkich profilach.** Każda osoba A01–A18 ma kartę mDowodu, także niepełnoletnia A01 i A18 z ochroną czasową. Pozostałe karty pozostają zależne od profilu. Wyrównano katalog aplikacji i dane dokumentacji, usunięto specjalny wariant ogólnego dokumentu A18. Edge potwierdził mDowód i poprawne nazwisko po wyborze wszystkich 18 osób. To założenie mockupu D-43.
- [x] **DONE-29 — Karty dokumentów bez szewronów.** `PhoneDocuments` nie przekazuje ikony do slotu `trailing`; kliknięcie i pozostała treść kart pozostają dostępne. Wspólny `Card` zachowuje opcjonalny slot. Po tej zmianie przeszły typy, lint i kontrola whitespace; przed publikacją ponownie przeszły `pnpm check` i `pnpm build`. Testu Edge po usunięciu szewronów nie powtarzano. Kontrakt i granice sprawdzeń: [komponenty kart](0206-nextjs-source-structure.pl.md).

- [x] **DONE-30 — Proporcje portretów i DEV w sieci lokalnej.** `Image` deklaruje rzeczywiste 256 × 336 px; miniatury mają stałą szerokość i automatyczną wysokość, dokument zachowuje kadrowanie. DEV nasłuchuje na `0.0.0.0`; dozwolone źródła obejmują konkretne adresy komputera. Użytkownik potwierdził HTTPS z telefonu. Typy, lint i test Edge portretów przeszły.
- [x] **DONE-31 — Skaner i ratunkowy QR na fixture.** Aparat lub zdjęcie, własny QR mDowodu, osobny ratunkowy QR A16, blokada wewnątrz aplikacji i odczyt przez A14/A15 bez zmiany tożsamości czytającego. A17 bez zgody i profil bez uprawnień dostają odmowę. Typy, lint, build, parser/polityka oraz Edge DEV/produkcyjny przeszły, w tym dekoder w workerze i zatrzymanie testowego strumienia kamery. Fizyczna kamera i bezpieczny backend pozostają do odbioru. [Zakres i testy](0112-qr-emergency-bielik-tools.pl.md).
- [x] **DONE-32 — HMR loopback i ikona strony.** Dodano `127.0.0.1` do `allowedDevOrigins`, poprawiono komunikat HTTPS/LAN oraz utworzono SVG/ICO ikony. Rzeczywisty handshake HMR z Origin `127.0.0.1` zwrócił 101; strona, zasób JS i obie ikony zwracają 200. Build produkcyjny także serwuje ikony poprawnie.

- [x] **DONE-33 — Szczegóły kart ze statusem i akcjami.** Pełna karta, osobny pasek statusu, tabelka danych i cztery okrągłe przyciski według wzorca. Status oparty na fixture; zdrowie pokazuje deklarację/braki, a brak daty nie oznacza ważności. QR, przewinięcie do danych i przejście do AI są czynne; zastrzeganie/portfel/udostępnianie pozostają komunikatem makiety. Sprawdzono 58 kart, trzy języki, mobile/kontrast, typy, lint, build i testy danych. [Zakres i dowody](0208-phone-routing-document-details.pl.md).
- [x] **DONE-34 — URL osoby i widoków telefonu.** Dodano `?persona=Axx`, ścieżki szczegółów, usług, spraw, AI oraz etapów i wyboru dokumentu QR. Wspólny layout `(phone)` zachowuje workspace podczas przejść routerem Next.js. Sprawdzono bezpośrednie linki, reload, Wstecz/Dalej, zmianę języka i osoby, fallbacki oraz 404. Trzy nowe testy Node i regresja Edge dla 19 osób/PL/EN/DE przeszły. Payload QR, dane medyczne i stan blokady nie trafiają do URL; nie jest to wdrożenie bezpiecznych sesji. [Kontrakt](0208-phone-routing-document-details.pl.md).

## P0 — decyzje i próba integracji

Katalog [awatarów](0107-avatar-catalog.pl.md) ma nowe portrety i selektor z wyszukiwaniem podstawowych danych w UI. Działa skaner aparatu/zdjęcia i odczyt publicznych fixture QR. [Sesje z bezpieczną wymianą QR](0207-multi-session-qr.pl.md) nadal są specyfikacją; nie wdrożono poświadczeń, zgód ani endpointów wymiany serwerowej.

### P0-01 — Wybrać zakres pierwszego pokazu

- [ ] Wskazać główny proces, profil demonstracyjny i minimalną liczbę ekranów.
- [ ] Ustalić, czy głos, OCR i dodatkowe języki są obowiązkowe, czy odkładane.
- [ ] Przypisać kryteria sukcesu procesu oraz właściciela odbioru.

**Odbiór:** jeden opis procesu zawiera dane wejściowe, oczekiwane karty, akcję, anulowanie, wynik i co najmniej jeden błąd. Nie zakładać przeniesienia wszystkich narzędzi. Zależności: brak.

### P0-02 — Wybrać dane, hosting i uwierzytelnianie

- [ ] Ustalić trwałość rozmów, zgód i wymian QR oraz dobrać ich magazyn; rozstrzygnąć kandydaturę DynamoDB tylko dla potrzebnego stanu runtime. Stałe mocki person i dokumentów nie wymagają bazy danych.
- [x] Ustalić pojemność i skalę Lightsail Container Service: Micro 1 GB, jedna instancja, bazowo 10 USD/mies. i wygenerowany endpoint HTTPS; bez osobnego Lightsail LB. Własna domena pozostaje opcjonalna.
- [x] Wdrożyć uwierzytelnianie backendu do AgentCore: Cognito M2M OAuth/JWT, sekret serwerowy i wspólny cache tokenu, bez mostu Lambda.
- [ ] Domknąć politykę retencji telemetrii i przyszłych plików; bieżące rozmowy procesu mają TTL 30 minut, a własna grupa logów Runtime 7 dni.
- [x] Ustalić niezależne lokalne stany Terraform dla Harness i hostingu; osobne namespace/cookies DEV/QA/PROD, wspólny agent i tymczasowe rozmowy procesu.

**Odbiór:** otwarte decyzje O-03–O-06 i O-08 mają zapisane rozstrzygnięcia lub konkretny warunek odroczenia. Koszt obejmuje load balancer i model. Nie powstają zasoby wyłącznie na podstawie tego dokumentu. Zależności: P0-01.

### P0-03 — Potwierdzić dostęp do AWS i modelu

- [ ] Zweryfikować konto, region `eu-central-1`, wymagane uprawnienia i limity.
- [x] Zaimplementować samodzielną warstwę Terraform w `infra/aws/harness/`, z jawnymi limitami, uprawnieniami i danymi wyjściowymi wspólnego API. Wykonano root, tagi, logi, polecenia deploy/update/destroy i testy mockowane. [Zakres i sprawdzenia](0211-agent-terraform.pl.md).
- [x] Sprawdzić formatowanie i walidację Terraform; przejść sześć testów mockowanego providera i czternaście sprawdzeń helpera, w tym SSO, zgodność konta i bootstrap konfiguracji. Nie jest to test utworzonych zasobów AWS.
- [x] Sprawdzić rzeczywisty plan Terraform na właściwym koncie przed utworzeniem zasobów. Wykonano po SSO profilem `bosit`: 4 do utworzenia, 0 zmian, 0 usunięć, region `eu-central-1`.
- [x] Utworzyć Harness bez Lightsail oraz wykonać ograniczony test Qwen3 Next 80B A3B przez Mantle. Użytkownik wykonał apply; integracja wykryła i naprawiła wymagane uprawnienie bearer token oraz selektory `@` funkcji inline. SDK potwierdził rzeczywisty handler odczytu i cykl potwierdzenia/anulowania.
- [ ] Sprawdzić wynik i rozliczalne użycie, zamiast uznawać sam status zasobu za sukces.

**Odbiór:** zapisane konto i region bez sekretów, samodzielny stan warstwy Harness oraz udane rzeczywiste żądanie przez AgentCore do właściwego modelu. Dostęp do tego samego API jest przewidziany dla DEV/QA/PROD. Brak uprawnień lub limitów jest jawnym blokerem. Zależności: P0-02.

### P0-04 — Sprawdzić cykl narzędzi w wybranym Harness

- [x] Sprawdzić narzędzie odczytowe i kontynuację sesji. Rzeczywisty test SDK sprawdził wykonanie handlera A04, nie tylko tekst odpowiedzi.
- [x] Sprawdzić przygotowanie akcji, zatrzymanie na potwierdzenie i wznowienie po odpowiedzi. SDK i Edge: karta PESEL, anulowanie, potwierdzenie zmiany motywu i faktyczna zmiana UI; testy serwera: zgoda, odmowa, wygaśnięcie, replay i izolacja operacji.
- [x] Wybrać mechanizm przekazywania wywołań do logiki domenowej Next.js: inline functions z walidacją i własnymi handlerami, odpowiedź przez dopasowany `toolResult`.
- [x] Zapisać granicę orkiestracji: Harness prowadzi rozumowanie, aplikacja obsługuje wyłącznie handoff i zgodę, bez drugiego agenta. [Implementacja i ograniczenia](0212-llm-application-integration.pl.md).

**Odbiór:** działająca próba pełnego cyklu narzędzia z odmową i zgodą w zarządzanym Harness. Wybór wariantu bazowego O-02 został już rozstrzygnięty przez użytkownika. Jeżeli test wykaże ograniczenie, zapisać je i uzgodnić zmianę zamiast samodzielnie zastępować Harness własnym Runtime. Zależności: P0-03.

## P0 — aplikacja

### P0-05 — Utworzyć aplikację Next.js

- [x] Zainicjalizować Next.js, TypeScript, App Router i ustalone narzędzia projektu w `app/`.
- [x] Utworzyć podstawowy podział `src/app/` i `src/server/` oraz niezależny endpoint zdrowia.
- [x] Ustalić i udokumentować `ui/{basic,components,layout}`, `schema/` oraz `i18n/` ze wspólnym `common.json`, `home.json` dla `/` i konwencją pozostałych URL. Zasady: D-15 i D-16; wykonanie: DONE-11.
- [x] Dodać kontrakty zdarzeń rozmowy i warstwę dostępu do modelu: `/api/assistant`, bezpośredni OAuth/JWT, NDJSON delta/state/error/ping, dziesięć narzędzi. Sekret wyłącznie na serwerze, cache tokenu i rzeczywisty streaming sprawdzone w DEV i QA.
- [x] Przygotować potrzebne szablony konfiguracji bez sekretów oraz prywatne kopie startowe.
- [x] Zaimplementować odczyt env aplikacji, walidację portu i dostępności plików DEV TLS oraz instrukcję uruchomienia.
- [x] Dodać walidację konfiguracji modelu i wdrożonych narzędzi: ARN/region/model/timeout, Origin, rozmiar i schemat JSON, dopasowanie zgody do sesji; przyszłe integracje wymagają własnych kontraktów.
- [x] Dodać reguły ignorowania lokalnych certyfikatów, dotenv i artefaktów Next.js/Terraform; `.gitkeep` sam nie jest zabezpieczeniem.
- [ ] Przy implementacji Docker dodać `.dockerignore` i sprawdzić, że kontekst build nie zawiera kluczy ani sekretów.

**Odbiór:** aplikacja uruchamia się lokalnie, przechodzi build i kontrolę typów; frontend nie zawiera poświadczeń AI. Zależności: P0-01.

### P0-06 — Zaimplementować sesje i stan kontrolowany przez serwer

- [x] Tworzyć izolowaną sesję odwiedzającego i mapowanie do sesji AgentCore. Cookie HttpOnly, kontekst karty przeglądarki, persona, język i namespace; stan jednego procesu z TTL 30 minut. Magazyn wielu instancji pozostaje do wykonania.
- [ ] Rozdzielić wzorzec persony od konkretnego kontekstu karty/urządzenia. Kilka osób działa równocześnie, także w kartach jednej przeglądarki i przy wspólnych cookies technicznych.
- [ ] Obsłużyć odświeżenie, zduplikowanie karty i zmianę persony bez mieszania danych, zgód, zaproszeń QR ani odpowiedzi modelu. Zamknięcie kontekstu nie zamyka pozostałych urządzeń.
- [ ] Oddzielić kontekst DEV/QA/PROD mimo wspólnego API, również w pamięci długoterminowej agenta, jeżeli będzie włączona.
- [ ] Udostępniać wspólne, wersjonowane mocki person, dokumentów i wyników scenariuszy tylko do odczytu. Ta sama persona ma te same dane na wszystkich urządzeniach.
- [ ] Przechowywać osobno historię rozmowy oraz zgody i stan procesu/QR; odpowiedź LLM nie zmienia danych źródłowych ani nie generuje nowego dokumentu osoby.
- [ ] Odrzucać obcy identyfikator sesji oraz podstawione wyniki narzędzi.
- [ ] Zdefiniować wygasanie i reset demonstracji.

**Odbiór:** dwa prywatne okna widzą ten sam katalog mocków, ale nie widzą cudzej rozmowy, zgód ani prywatnego wyniku wymiany. Restart zachowuje albo jawnie resetuje stan runtime zgodnie z ustaloną polityką; nie zmienia stałych mocków. Zależności: P0-02, P0-05.

### P0-07 — Zaimplementować bezpieczne potwierdzanie akcji

- [ ] Dodać walidowane schematy narzędzi, reguły podglądu i wykonania.
- [ ] Zapisywać parametry oczekującej akcji po stronie serwera i wiązać je z sesją.
- [ ] Obsłużyć potwierdzenie, anulowanie, wygaśnięcie, powtórzenie i równoległe żądania.
- [ ] Zachować oznaczenie trybu wyłącznie przy godzinie zgodnie z D-37; nie deklarować prawdziwej biometrii ani sukcesu niewykonanego procesu.

**Odbiór:** spreparowana historia `tool_use`, zmiana argumentów przy potwierdzeniu i cudzy identyfikator nie wywołują operacji. Podwójne kliknięcie nie tworzy dwóch skutków. Zależności: P0-04, P0-06.

### P0-08 — Połączyć rozmowę i narzędzia z AgentCore

- [ ] Dodać wybrany mechanizm uwierzytelniania wyłącznie na backendzie.
- [ ] Udostępniać modelowi narzędzia potrzebne w wybranym procesie.
- [ ] Ustawić limity iteracji, tokenów, czasu i rozmiaru historii.
- [ ] Przekazywać zdarzenia tekstu, kart, potwierdzeń, wyniku i błędów do interfejsu.
- [ ] Zasilać narzędzia wspólnymi mockami i ustalonymi wynikami DEMO. Model generuje wypowiedzi na podstawie tych danych; testy nie porównują dosłownego brzmienia, lecz zgodność faktów, dozwolone akcje i izolację kontekstu.

**Odbiór:** rzeczywisty Qwen3 32B przechodzi wybrany proces przez AgentCore; błędny argument narzędzia i limit czasu mają obsłużony wynik. Nie ma automatycznej zmiany regionu ani modelu. Zależności: P0-04, P0-05, P0-07.

### P0-09 — Przygotować wiedzę dla wybranego procesu

- [ ] Wybrać i sprawdzić źródła oraz oznaczyć ich aktualność.
- [ ] Ustalić miejsce wyszukiwania i kontrakt wyniku narzędzia wiedzy.
- [ ] Obsłużyć brak informacji i sprzeczność źródeł.
- [ ] Traktować treść pisma i wynik wyszukiwania jako niezaufane dane, nie polecenia wykonania narzędzi.

**Odbiór:** odpowiedź dotycząca procedury wskazuje źródło; brak wiedzy nie kończy się wymyśloną kwotą, terminem lub wykonaniem akcji. Zależności: P0-01, P0-04.

### P0-10 — Zbudować pełny interfejs procesu

- [x] Przenieść publiczny navbar i footer z `modulon-poc`, z PL/EN i działającymi preferencjami; zakres wykonany w DONE-12.
- [x] Responsywny ekran demonstracyjny telefonu, nawigacja i preferencje PL/EN/DE oraz wysuwany aside; DONE-18–DONE-22 opisują zakres i wykonane sprawdzenia.
- [x] Wybór A01–A18 w selektorze z wyszukiwaniem i podstawowe karty/portret telefonu, bez sesji domenowej.
- [ ] Rzeczywista rozmowa tekstowa po integracji API; obecny composer wyświetla komunikat niedostępności.
- [ ] Karty danych, potwierdzenia i wyniku oraz możliwość anulowania.
- [ ] Stany oczekiwania, braku danych, błędu i ponowienia.
- [ ] Odebrać pełny proces na fizycznym telefonie i tablecie: przewijanie, safe area, otwarta klawiatura ekranowa, etykiety, fokus i kontrast. Dotychczasowe sprawdzenia Edge dotyczą powłoki i demonstracyjnych kontrolek, nie całego procesu domenowego.
- [ ] Sprawdzić zegar przy zmianie minuty, powrocie do karty i innej strefie urządzenia; brak błędów hydratacji, format 24-godzinny oraz stałe czerwone `• DEMO` we wszystkich językach.
- [ ] Odebrać kursor na jasnym i ciemnym ekranie, także nad inputem i przyciskami; poza telefonem pozostaje zwykły kursor, a na urządzeniach dotykowych nie pojawia się sztuczny wskaźnik.
- [ ] Uzupełnić treść `/team` zatwierdzonym opisem zespołu.

**Odbiór:** proces da się przejść bez instrukcji programisty w prywatnym oknie; błąd i anulowanie nie są prezentowane jako sukces. Zależności: P0-01, P0-05; pełny odbiór wymaga P0-08 i P0-09.

## P0 — udostępnienie i odbiór

### P0-15 — Przygotować DEV i lokalne QA kontenera

- [x] Dodać uruchamianie Next.js na localhost i konfigurację DEV.
- [x] Wygenerować wspólny certyfikat `*.mobywatelai.local` przez mkcert w WSL2 i sprawdzić istniejące zaufanie Windows do CA.
- [x] Podłączyć pliki TLS do Next.js DEV i zweryfikować stronę oraz health z prawidłową nazwą certyfikatu.
- [ ] Przygotować mapowanie nazw DEV/QA oraz HTTPS kontenera QA; nie zmieniono hosts automatycznie.
- [ ] Zaimplementować jedną definicję obrazu w `infra/docker/` oraz konfigurację QA w `infra/environments/qa/`.
- [ ] Budować i uruchamiać obraz lokalnie, sprawdzając start, health check, konfigurację runtime i brak sekretów w obrazie.
- [ ] Sprawdzić ten sam adres i kontrakt API Harness w DEV oraz QA, z osobnymi sesjami.

**Odbiór:** DEV uruchamia się lokalnie; QA przechodzi lokalny test obrazu. Jeśli HTTPS w DEV zostanie włączony, certyfikat jest zaufany na urządzeniu przeglądarki, a klucze nie trafiają do Git ani obrazu. Obraz zaakceptowany w QA ma niezmienny identyfikator i jest przeznaczony do wydania w PROD. QA nie tworzy osobnego Harness ani środowiska AWS. Zależności: P0-02, P0-05, P0-08.

### P0-11 — Dodać kontrolę użycia i diagnostykę

- [ ] Limity żądań, współbieżności i kosztu wykonywane po stronie serwera.
- [ ] Identyfikator żądania, czasy, błędy i użycie modelu bez sekretów w logach.
- [ ] Minimalizacja treści i retencja logów zgodnie z decyzją projektu.
- [ ] Uzgodnione alarmy kosztowe i procedura ograniczenia lub wyłączenia publicznego API.
- [ ] Oznaczenie użycia przez DEV/QA/PROD i sprawdzenie wpływu testów na wspólny budżet oraz limity Harness.

**Odbiór:** bezpośrednie HTTP podlega limitom; przekroczenie limitu zwraca czytelny błąd, a poświadczenia nie trafiają do klienta lub logu. Zależności: P0-02, P0-08.

### P0-12 — Przygotować wdrożenie na Lightsail

- [x] Zaimplementować niezależną warstwę hostingu i deployu w `infra/aws/lightsail/`, bez zarządzania wspólnym Harness przy wydaniu aplikacji. Build, prywatne ECR, niezmienne tagi, osobny stan, kontrola konta i ochrona URL w helperze; siedem testów zabezpieczeń.
- [ ] Wdrożyć ten sam wersjonowany obraz, który sprawdzono w lokalnym QA, oraz przygotować konfigurację reverse proxy i restartu.
- [x] Skonfigurować Lightsail Container Service Micro we Frankfurcie, z własnym endpointem HTTPS i wbudowanym równoważeniem, bez osobnego load balancera.
- [x] Dodać niezależny od modelu `/api/health` i sprawdzić publiczne HTTPS oraz port aplikacji. Health i `/pl` zwracają 200; usługa `RUNNING`, deployment `ACTIVE`.
- [x] Sprawdzić rzeczywisty streaming na pełnej ścieżce publicznej: Edge widział 33 przyrosty tekstu przed końcem odpowiedzi. Limity 30 s na wywołanie i 120 s na wiadomość pozostają jawne; skrajne timeouty i duże obciążenie wymagają osobnego odbioru.
- [x] Zapisać procedurę wdrożenia, aktualizacji, powrotu do zachowanego obrazu i ochrony lokalnego stanu. [Runbook](0213-lightsail-container.pl.md). Wykonany rollback i odtworzenie po utracie stanu pozostają osobnym odbiorem.
- [x] Wykonać aktualizację v1 → v2 bez zmiany URL, ponowić publiczny test streamingu i potwierdzić brak dryfu w obu Terraformach. Restart/aktualizacja nadal zerują rozmowy przechowywane w pamięci procesu.
- [ ] Sprawdzić wspólne API Harness w PROD i izolację sesji od lokalnych DEV oraz QA.

**Odbiór:** HTTPS, health check, restart, kontrolowany błąd AI i poprzednia wersja obrazu zostały sprawdzone. Obraz ma identyfikator zaakceptowany w QA, a deploy i rollback nie zmieniają zasobów ani stanu Terraform Harness. Sama działająca maszyna lub load balancer nie zamykają zadania. Zależności: P0-02, P0-05, P0-08, P0-11, P0-15. Utworzenie płatnych zasobów i publiczne wdrożenie wymagają osobnego uzgodnienia wykonania.

### P0-13 — Wykonać odbiór całego procesu

- [ ] Sprawdzić właściwy proces na telefonie i komputerze przez publiczny load balancer.
- [ ] Potwierdzić izolację dwóch sesji oraz brak realnych danych w profilach i materiałach demo.
- [ ] Sprawdzić zgodę, anulowanie, powtórzenie, wygaśnięcie, przerwę połączenia i błąd modelu.
- [ ] Zapisać wersję aplikacji, model, region i rzeczywiste wyniki kontroli.

**Odbiór:** wszystkie kryteria gotowości z [założeń](0101-assumptions.pl.md) mają dowód wyniku lub jawny brak akceptacji. Zależności: P0-07–P0-12.

### P0-14 — Przygotować materiały zgłoszeniowe

- [ ] Opis problemu, odbiorców i przewagi nad prototypem referencyjnym.
- [ ] Publiczny link sprawdzony bez logowania oraz opis ograniczeń demonstracji.
- [ ] Sprawdzenie zasad, praw do wykorzystanych materiałów i aktualnego terminu.
- [ ] Oddzielne uzgodnienie ewentualnego wysłania zgłoszenia.

**Odbiór:** komplet materiałów gotowy do oceny przez użytkownika. Wysłanie formularza nie jest domyślną częścią przygotowania dokumentacji ani wdrożenia. Zależności: P0-13.

## P1 — rozszerzenia po podstawowym procesie

- [ ] **P1-01 — Głos.** Wybrać STT/TTS, dostawcę i języki; sprawdzić mikrofon, odmowę uprawnienia, transkrypcję, przerwanie oraz koszty. Odbiór: rzeczywiste nagranie i odpowiedź głosowa na urządzeniu docelowym. Zależności: P0-08, P0-10.
- [ ] **P1-02 — OCR i pliki.** Dodać walidowany upload, rzeczywisty odczyt, podgląd do poprawienia i usuwanie plików. Odbiór: wynik pochodzi z dostarczonego dokumentu, a nie stałego tekstu. Jeżeli scenariusz wymaga uploadu, zadanie przechodzi do P0. Zależności: P0-02, P0-06, P0-10.
- [ ] **P1-03 — Kolejne scenariusze i profile.** Rozszerzać zakres narzędzi po odbiorze pierwszego procesu. Odbiór: każdy scenariusz ma osobne kryteria i test błędu. Zależności: P0-13.
- [ ] **P1-04 — Wymiana danych między urządzeniami.** Zaimplementować proponowany przepływ: A wybiera zakres i pokazuje QR, B skanuje, A zatwierdza konkretnego odbiorcę, B widzi ograniczony wynik i zachowuje własną personę. Dodać tokeny z wygaśnięciem, atomowe zajęcie zaproszenia, bezpieczne ponowienia, statusy i aktualizację UI. **Odbiór:** fizyczny komputer i telefon działają przez wspólny backend; trzecia sesja nie otrzymuje danych, równoczesne skany mają jedno rozstrzygnięcie, a zmiana persony i wygasły/cofnięty kod nie mieszają danych. Test obejmuje również dwa procesy backendu oraz przygotowanie dostępnego HTTPS dla telefonu. Minimalna karta ratunkowa i offline mają osobny odbiór IDEA-08. Zależności: P0-06, P0-07. [Projekt protokołu i testy](0207-multi-session-qr.pl.md).
- [ ] **P1-05 — Rozszerzona dostępność i języki.** Ocenić uproszczony tryb, czytnik ekranu i tłumaczenia. Odbiór: kontrola kluczowego procesu w wybranym wariancie bez utraty znaczenia potwierdzenia. Zależności: P0-10.
- [ ] **P1-06 — Odporność na awarię instancji.** Jeśli start jest na jednej instancji, rozważyć drugą w innej strefie i wspólny stan. Odbiór: wyłączenie jednej kopii nie miesza sesji i nie powtarza operacji. Zależności: P0-06, P0-12.

## P2 — dalszy rozwój

- [ ] **P2-01 — Porównanie Bielika lub innych modeli.** Wymienny adapter i ten sam zestaw scenariuszy; pomiar jakości narzędzi, polszczyzny, czasu i kosztu. Nie zmienia uzgodnionego Qwen3 32B bez nowej decyzji.
- [ ] **P2-02 — Aktualizacja wiedzy.** Powtarzalne pobieranie, wersjonowanie źródeł i kontrola zmian po ustaleniu warunków wykorzystania.
- [ ] **P2-03 — Rzeczywiste integracje urzędowe.** Osobny zakres obejmujący dostęp do API, uprawnienia, identyfikację użytkownika, ochronę danych i odbiór z właścicielem systemu.
- [ ] **P2-04 — Automatyzacja CI/CD.** Po sprawdzeniu lokalnych kontraktów build/deploy zautomatyzować je z procedurą wycofania. Terraform dla Harness jest obowiązkiem P0-03, a podział warstw i deploy na Lightsail należą do P0-12; nie są odkładane do P2.

## Pomysły do dopracowania i wyboru zakresu

Szczegóły, scenariusze, proponowane MVP i otwarte pytania zapisano w [pomysłach funkcjonalnych](0103-feature-ideas.pl.md). Poniższe pozycje pozostają propozycjami bez przypisanego priorytetu wykonania; nie zastępują uzgodnionej architektury ani nie oznaczają rozpoczęcia implementacji.

- [ ] **IDEA-01 — mObywatel SOS.** Doprecyzować tryb awaryjny, scenariusz utraty i dostęp z własnego lub innego telefonu.
- [ ] **IDEA-02 — Ograniczone widzenie.** Wybrać zakres uproszczonego interfejsu i test z technologiami asystującymi; powiązać z P1-05.
- [ ] **IDEA-03 — Dowód i PESEL.** Wybrać prowadzony proces, rozdzielić skutki operacji i sprawdzić aktualne źródła.
- [ ] **IDEA-04 — Znaleziony dokument.** Rozdzielić cudzy znaleziony dowód od odnalezienia własnego i ustalić źródło instrukcji przekazania.
- [ ] **IDEA-05 — Kalendarz i terminy.** Wybrać integrację, przypomnienia oraz znaczenie „przedłuż sprawę”.
- [ ] **IDEA-06 — Bielik / „polski AWS”.** Doprecyzować oczekiwanie i kryteria porównania z Qwen; powiązać z P2-01.
- [ ] **IDEA-07 — MCP i dokumenty urzędowe.** Ustalić źródła, narzędzia odczytu, wersjonowanie i uprawnienia do pism użytkownika.
- [ ] **IDEA-08 — SOS medyczny i karta ratunkowa.** Przygotować scenariusze zasłabnięcia, wypadku, padaczki oraz innej karty zdrowia. Zaprojektować dobrowolne minimalne dane/QR, widok bez odblokowania i role poszkodowanego, świadka oraz pomagającego. Wymóg hold 15 sekund dotyczy rozsyłania alarmu, z anulowaniem i dostępną alternatywą; karta i kontakt 112 są dostępne od razu. **Odbiór:** instrukcje zatwierdzone merytorycznie, rozdzielenie zgód i ról, brak ujawnienia pełnej historii, widoczne brak sieci/odbiorcy/błąd i brak duplikatów. Osobna próba dwóch urządzeń musi poprzedzić deklarację prawdziwego offline, blokady ekranu i powiadomień w tle; w WEB dopuszczalny przygotowany przebieg mockowany, z oznaczeniem trybu wyłącznie przy godzinie według D-37. Zależności: P0-06, P0-07, P1-04, P1-05. [Szczegóły](0106-danger-reporting-sos.pl.md).
- [ ] **IDEA-09 — Przejazd kolejowy i Żółta Naklejka PLK.** Obsłużyć rozróżnienie auta/przeszkody na torach oraz awarii infrastruktury bez bezpośredniego zagrożenia. Przygotować ręczne podanie numeru przejazdu, opis i właściwy kontakt; OCR zdjęcia jest osobnym rozszerzeniem P1-02. **Odbiór:** kontakt 112 bez oczekiwania na model lub hold; błędny/nieznany numer nie jest zgadywany, numer techniczny pochodzi z właściwego źródła, a demo nie ogłasza zatrzymania pociągów ani odebrania zgłoszenia przez PLK. Zależności: IDEA-10, P0-09. [Scenariusz i oficjalne źródła](0106-danger-reporting-sos.pl.md).
- [ ] **IDEA-10 — „Zgłoś sytuację niebezpieczną” z LLM.** Zbudować wspólne wejście tekstowe, ręczny wybór awaryjny, klasyfikację i dobór zatwierdzonych narzędzi przez Harness. Backend waliduje dane i kontroluje akcje zewnętrzne; model nie tworzy dowolnych odbiorców. **Odbiór:** scenariusz medyczny, kolejowy, niejasny opis i awaria modelu mają kontrolowany przebieg; 112 dostępny niezależnie od AI; przygotowanie, wysłanie, przyjęcie, brak sieci i błąd mają oddzielne statusy. Rzeczywista integracja dopiero po ustaleniu kontraktu z odbiorcą, wcześniej kontrolowane mocki z naturalnymi komunikatami i oznaczeniem trybu wyłącznie przy godzinie według D-37. Zależności: P0-04, P0-06–P0-10. [Proponowany przepływ i kontrakt](0106-danger-reporting-sos.pl.md).
- [ ] **IDEA-11 — Pełne warianty profili i procesy.** Podstawowy katalog A01–A18, nowe portrety i selektor UI są wykonane. Pozostały warianty zdarzeń kierowcy/świadczeń/zdrowia/dostępności, pełne dane relacji i integracja z sesjami domenowymi. **Odbiór:** wszystkie sześć grup wieku ma pokrycie, 18-latek jest osobnym przypadkiem; dostępność dokumentów wynika z jawnego przypisania; zmiana profilu nie miesza sesji ani prywatnych kart. Zależności: P0-01, P0-06, P0-10; powiązanie: P1-03. [Macierz](0105-demo-personas.pl.md), [portrety i prompty](0111-avatar-portraits.pl.md).

- [ ] **IDEA-12 — Zgłoszenia drogowe i niepokojące zdarzenia.** Rozszerzyć IDEA-10 o ranne/martwe zwierzę, inne zagrożenie i opis obserwowalnego zachowania. Asystent i ręczne wejście używają tej samej karty; odbiorca zależy od pilności i miejsca. **Odbiór:** SC-01–SC-04 mają odrębne wyniki DEMO, odmowa GPS i niejasny opis nie blokują kontaktu; model nie diagnozuje osoby, nie wymyśla odbiorcy ani potwierdzenia służb. Zależności: IDEA-09, IDEA-10, P0-09. [Scenariusze i źródła](0108-scenarios-citizen-check.pl.md).
- [ ] **IDEA-13 — Terminy dokumentów i spraw.** Przygotować stałe warianty SC-05–SC-10/SC-16, jawne daty i reguły przypomnień niezależne od LLM. Rozdzielić prawo jazdy, kategorię, badanie zawodowe, OC i badanie techniczne. **Odbiór:** przed terminem, dzień końcowy, po terminie i brak daty dają poprawne stany w ustalonej strefie; model nie przedłuża terminu i nie tworzy uprawnienia. Zależności: IDEA-05, IDEA-11, P0-09, P0-10. [Katalog terminów](0108-scenarios-citizen-check.pl.md).
- [ ] **IDEA-14 — Urodziny i torcik.** Dodać SC-11/SC-12 z jawną datą wariantu, dekoracją do zamknięcia i opcją wyłączenia. **Odbiór:** zwykły dzień, urodziny i wariant osiemnastki działają bez LLM; wiek wynika z dat, ważne komunikaty pozostają widoczne, respektowany jest ograniczony ruch; brak automatycznego nadawania dokumentów lub świadczeń. Zależności: IDEA-11, P0-10, P1-05. [Reguły urodzin](0108-scenarios-citizen-check.pl.md).
- [ ] **IDEA-15 — Obywatel Check i karta zdrowia/SOS.** Wybrać pierwsze pozycje z CHK-01–CHK-12: PESEL, terminy, grupa krwi z pochodzeniem, kontakt ICE, dobrowolna karta SOS i zakres udostępnienia. **Odbiór:** odrębne „sprawdzone”, „do sprawdzenia”, „brak danych” i „nie dotyczy”; deklaracja nie staje się potwierdzonym wynikiem badania lub rejestru. Brak procentowej gwarancji bezpieczeństwa, niezamówionych zaleceń leczenia i wycieku zdrowia przez zwykły QR. Dane i wyniki są stałymi mockami, wypowiedź generuje LLM. Zależności: IDEA-03, IDEA-08, IDEA-11, IDEA-13, P0-06, P0-10. [Checklista i granice](0108-scenarios-citizen-check.pl.md).

- [ ] **IDEA-16 — Choroby i sekcje karty zdrowia.** Rozwinąć IDEA-08/IDEA-15 o wiele rozpoznań: na początek padaczka A16 i cukrzyca A17, kolejne po wyborze z MED-01–MED-09. Rozdzielić choroby, alergie, leki, urządzenia, wyniki, ICE i potrzeby komunikacyjne. **Odbiór:** źródło oraz data każdego wpisu, warianty wielu chorób/braku danych/braku zgody, oddzielny widok prywatny i SOS. Instrukcje wymagają merytorycznego zatwierdzenia; model nie diagnozuje zdarzenia z karty ani nie zmienia terapii. Bez ujawnienia zdrowia przez zwykły QR. Zależności: IDEA-08, IDEA-11, IDEA-15, P0-09. [Katalog i warunki odbioru](0109-health-card-modules.pl.md).
- [ ] **IDEA-17 — Wybrać moduły i ich wejścia w aplikacji.** Wybrać z MOD-01–MOD-12 zakres pierwszego pokazu i kolejnych etapów: start, dokumenty, asystent, Check, zdrowie, SOS, instrukcje, zgłoszenia, terminy, QR, profile i preferencje. **Odbiór:** każdy wybrany moduł ma ręczne wejście, zakres danych i kryterium wyniku; asystent korzysta z tych samych akcji, a katalog funkcji nie oznacza ich wdrożenia lub zamówienia nowych usług AWS. Zależności: P0-01, P0-10; powiązania: IDEA-08–IDEA-16. [Opisy modułów](0109-health-card-modules.pl.md).
- [ ] **IDEA-18 — Ratunkowy QR z prawdziwej blokady i zweryfikowany odbiorca.** Rozwinąć istniejący skaner i blokadę WEB o projekt Android/iOS, uprzednią zgodę właściciela, minimalny zakres leków/chorób/grupy krwi/ICE i backendowe sprawdzenie lekarza/ratownika. **Odbiór:** brak zgody, cofnięte uprawnienie, wygasły kod i brak sieci nie ujawniają danych; powrót nie odblokowuje telefonu. Wybór A14/A15 nie zastępuje weryfikacji zawodu. Zależności: P0-02, P0-06, IDEA-08, IDEA-16. [Zakres i granice](0112-qr-emergency-bielik-tools.pl.md).
- [ ] **IDEA-19 — Bielik z narzędziami, pomoc seniorom i potwierdzanie zmian.** Połączyć kontrolowany katalog narzędzi z modelem: PESEL, utrata dowodu, oszustwo na wnuczka/policjanta, lokalna zmiana motywu po zgodzie oraz szkic zgłoszenia niebezpieczeństwa. **Odbiór:** test jakości mniejszego modelu, poprawnych argumentów, anulowania i jednokrotnego potwierdzenia; realna zmiana motywu, stałe wyniki mocków urzędowych, brak fikcyjnego potwierdzenia służb. Auto na torach ma natychmiastową instrukcję i kontakt niezależne od LLM; numer przejazdu lub zdjęcie nie blokują pomocy. Zależności: P0-04, P0-07, P0-08, P0-09, IDEA-10, IDEA-12. [Narzędzia i przypadki](0112-qr-emergency-bielik-tools.pl.md).

Specyfikacja przyszłych rozmów: [12 scenariuszy LLM i drzewa decyzji](0113-llm-conversation-scenarios.pl.md). Rozwija IDEA-09, IDEA-10, IDEA-12, IDEA-13, IDEA-18 i IDEA-19; spisanie scenariuszy nie zamyka tych zadań implementacyjnych. Odbiór musi obejmować niepewność co do obrażeń, odmowę drugiej strony, przerwanie do alarmu, brak sieci i anulowanie akcji.

## Wnioski do rozważenia z pakietu mObywatel NEXT

Dowody, ograniczenia, różnice względem naszej architektury i rozbieżności danych opisuje [analiza pakietu](0104-mobywatel-next-review.pl.md). To notatki do adaptacji, nie nowa lista zatwierdzonych P0 ani potwierdzenie gotowych komponentów.

- [ ] **NEXT-01 — Nawigacja poza czatem.** Rozważyć pięć głównych sekcji i bezpośrednie wejście w proces SOS; dopracować Wstecz i zachowanie kontekstu. Powiązania: P0-01, P0-10, IDEA-01.
- [ ] **NEXT-02 — Centrum spraw.** Zdefiniować status, następny krok, szkic, wznowienie i dowód wyniku dla wybranego procesu. Powiązania: P0-06, P0-07, P0-10, IDEA-05.
- [ ] **NEXT-03 — Pismo i pochodzenie informacji.** Dodać do kontraktu dokumentu metadane źródła/cytatu i datę doręczenia; oddzielić ustalenie terminu od streszczenia AI. Powiązania: P0-09, P1-02, IDEA-05, IDEA-07.
- [ ] **NEXT-04 — Historia dostępu do danych.** Ocenić demonstracyjny rejestr kto/po co/kiedy, szczegóły i zgłoszenie wątpliwości. Nie przedstawiać fixture jako audytu prawdziwego rejestru. Powiązania: P0-06, IDEA-03, IDEA-07.
- [ ] **NEXT-05 — Tokeny i tryb prosty.** Rozważyć paletę i skalę odstępów, uzupełnić role light/dark, sprawdzić kontrast i zbudować semantyczne komponenty. Powiązania: P0-10, P1-05, IDEA-02.
- [ ] **NEXT-06 — Pełny przebieg i spójne fixtures.** Wybrać jedną ścieżkę od wejścia do wyniku, wyrównać dane JSON z ekranami i dopiero wtedy rozbudowywać katalog. Powiązania: P0-01, P0-10, P0-13.
- [ ] **NEXT-07 — Odporność i macierz odbioru.** Dodać testy powrotu, szkicu, resetu, przerwania, braku źródła i błędu; określić badane motywy, rozmiary i technologie asystujące. Powiązania: P0-07, P0-13, P1-05.

## Kolejność realizacji

1. P0-01 i P0-02: zamknąć zakres oraz decyzje o danych i dostępie.
2. P0-03 i P0-04: przygotować samodzielną warstwę Terraform Harness i potwierdzić rzeczywisty model oraz cykl narzędzi.
3. P0-05: szkielet Next.js; może powstawać równolegle z próbą AgentCore.
4. P0-06–P0-10: sesje, potwierdzenia, integracja, wiedza i pełny proces UI.
5. P0-15 i P0-11: DEV na localhost, lokalne QA obrazu, limity i diagnostyka wspólnego API.
6. P0-12: wydać sprawdzony w QA obraz przez niezależną warstwę Lightsail.
7. P0-13 i P0-14: odbiór, materiały i decyzja użytkownika o zgłoszeniu.

## Aktualizacja backlogu

Zamykać zadanie dopiero po spełnieniu jego kryteriów i zapisaniu wyniku. Planowany test nie jest testem wykonanym. Nie oznaczać modelu jako sprawdzonego na podstawie katalogu ani integracji jako działającej wyłącznie na podstawie statusu zasobu.

[Mapa dokumentacji](0000-overview.md) · [Projekt](0100-project.pl.md) · [Architektura](0200-architecture.pl.md)
