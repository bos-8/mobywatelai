# mObywatel.ai — koncepcja i plan realizacji

Projekt klikalnej aplikacji demonstracyjnej inspirowanej mObywatel Challenge. W `app/` działa szkielet Next.js z ekranem startowym, backendowym `/api/health` i launcherem DEV HTTPS. Repozytorium zawiera także dokumentację, backlog i szablony env. Integracja Harness, scenariusze użytkownika, Terraform i Docker pozostają do wykonania.

Uzgodniony kierunek: **Next.js WEB + SERVER → Lightsail + load balancer Lightsail → AgentCore → Qwen3 32B w Amazon Bedrock**, region Frankfurt (`eu-central-1`).

Link odtwarza wybraną osobę i ekran telefonu, np. `/pl/documents/medical?persona=A12`. Działają odświeżanie, Wstecz/Dalej i zmiana języka; wspólny layout zachowuje workspace podczas nawigacji. Szczegóły kart pokazują status, dane i przyciski akcji. [Adresy, zakres działania i testy](docs/0208-phone-routing-document-details.pl.md).

Strona główna pokazuje demonstrację w ramce telefonu w stylu Samsung S25 Ultra. Od 1024 px prawy panel jest rozwinięty, przy 768–1023 px zwinięty, a poniżej 768 px sam ekran aplikacji wypełnia okno. Hamburger udostępnia nawigację i preferencje. Jedyne oznaczenie trybu w UI to czerwone `• DEMO` przy godzinie, z lekko pulsującą kropką i obsługą ograniczonego ruchu. Karty i przypomnienia są przykładowe; asystent czeka na integrację API.

Panel zawiera selektor 18 fikcyjnych osób z wyszukiwaniem oraz podglądem informacji po najechaniu, z klawiatury i przyciskiem informacji na ekranie dotykowym. Wybór aktualizuje imię, nowy portret i przypisane karty telefonu; każda osoba ma mDowód. Karty dokumentów nie mają szewronów. [Opisy osób, prompty i małe portrety WebP](docs/0111-avatar-portraits.pl.md) oraz [struktura komponentów](docs/0206-nextjs-source-structure.pl.md) opisują wykonany zakres.

Podstawowe dane [18 awatarów](docs/0107-avatar-catalog.pl.md) działają w lokalnym stanie widoku. Dodano skaner QR z aparatu lub zdjęcia, własny QR mDowodu i fikcyjną kartę ratunkową dostępną z blokady aplikacji. Próbę A16 → lekarka A14 oraz wymagania dla Bielika opisuje [QR ratunkowy i asystent z narzędziami](docs/0112-qr-emergency-bielik-tools.pl.md). [Równoległe sesje i bezpieczna wymiana QR](docs/0207-multi-session-qr.pl.md), [zgłaszanie zagrożeń i SOS](docs/0106-danger-reporting-sos.pl.md), pełne [scenariusze i Obywatel Check](docs/0108-scenarios-citizen-check.pl.md) oraz [moduły zdrowotne](docs/0109-health-card-modules.pl.md) pozostają do implementacji. Odczyt QR fixture nie tworzy sesji serwerowej, nie potwierdza zawodu lekarza i nie daje dostępu z systemowej blokady telefonu.

W bazowym demo persony, dokumenty i wyniki symulowanych operacji są stałymi mockami wspólnymi dla urządzeń. Po integracji LLM będzie generował odpowiedzi na ich podstawie. Rozmowy, zgody i stan bezpiecznej wymiany QR będą osobne; dane fikcyjnego obywatela nie zmieniają się przez wypowiedź modelu.

## Podział repozytorium

- `app/` — Next.js 16.4.6, React 19.3.1, TypeScript 6.0.3, App Router; WEB i SERVER w jednej aplikacji.
- `infra/aws/harness/` — warstwa 1: wspólny AgentCore Harness zarządzany przez Terraform, niezależnie od aplikacji.
- `infra/aws/lightsail/` — warstwa 2: hosting, load balancer oraz build i deploy kontenera na Lightsail.
- `infra/docker/` — przyszła definicja wspólnego obrazu i konfiguracja kontenerów.
- `infra/certs/` — lokalny certyfikat `*.mobywatelai.local`, klucz i publiczny CA; Git zachowuje wyłącznie `.gitkeep`.
- `infra/environments/dev/`, `qa/`, `prod/` — szablony i lokalne pliki env trybów uruchomienia.

Katalog główny jest workspace'em pnpm: ma `package.json`, `pnpm-workspace.yaml` i jeden `pnpm-lock.yaml`. Polecenia uruchamia się z root, a aplikacja pozostaje w `app/`.

W `app/src/` obowiązuje podział `ui/{basic,components,layout}`, `schema/`, `i18n/` i `server/`. Strony i główny layout są w `app/[locale]/`, z adresami `/pl`, `/en` i `/de`; `/` przekierowuje na `/pl`. W `i18n/{pl,en,de}/` plik `common.json` zawiera wspólne tłumaczenia, a `home.json` teksty strony głównej; kolejne słowniki odwzorowują URL bez prefiksu języka i wymagają wpisu w `catalogs.ts`. Navbar i footer udostępniają kompaktowe dropdowny PL/EN/DE, motyw, kontrast, menu mobilne i powrót na górę. Przycisk logowania został usunięty. Przykłady i wyniki sprawdzeń opisuje [struktura kodu Next.js](docs/0206-nextjs-source-structure.pl.md).

**DEV:** Next.js na localhost, opcjonalnie HTTPS z certyfikatem mkcert z WSL2. **QA:** lokalny build i test kontenera Docker. **PROD:** kontener na Lightsail. Wszystkie tryby korzystają z tego samego API Harness, z osobnymi sesjami. Szczegóły: [struktura i środowiska](docs/0202-repository-environments.pl.md).

Certyfikat obejmuje `dev.mobywatelai.local` i `qa.mobywatelai.local`. Sprawdzono zaufanie CA i działanie Next.js przez HTTPS dla nazwy DEV. Mapowanie DNS/hosts i konfiguracja QA pozostają do przygotowania; serwery testowe zatrzymano. [Lokalny TLS](docs/0203-local-tls.pl.md).

Szablony konfiguracji to `app/.env.example` oraz `infra/environments/{dev,qa,prod}/.env.<tryb>.example`. Lokalne odpowiedniki bez `.example` są ignorowane. API/ARN Harness i domena PROD wymagają uzupełnienia. [Konfiguracja środowiskowa](docs/0204-environment-configuration.pl.md).

## Uruchomienie

Z katalogu głównego repozytorium:

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

DEV: `https://dev.mobywatelai.local:3000`. Nazwa musi wskazywać `127.0.0.1`, a pliki certyfikatu istnieć lokalnie. Wariant bez TLS: `pnpm dev:http`, następnie `http://localhost:3000`.

Telefon w tej samej sieci: zatrzymaj dotychczasowy DEV i uruchom `pnpm dev:http`. Launcher nasłuchuje na `0.0.0.0` i wypisuje adresy `LAN URL`; na telefonie otwórz adres IP komputera z portem 3000. Jeśli zapora Windows wyświetli pytanie, dopuść Node.js w sieci prywatnej. HTTPS na telefonie wymaga dodatkowo zaufania publicznemu CA mkcert i lokalnego DNS kierującego `dev.mobywatelai.local` na komputer; sam certyfikat domenowy nie obejmuje adresu IP.

```powershell
pnpm check
pnpm build
pnpm start
```

`start` uruchamia zbudowaną aplikację przez HTTP. Nie jest lokalnym QA Docker ani wdrożeniem na AWS. Szczegóły i wyniki sprawdzeń: [szkielet Next.js](docs/0205-nextjs-bootstrap.pl.md).

Dostępne są też polecenia komponentu: `pnpm dev:web`, `pnpm build:web`, `pnpm start:web` i `pnpm dev:check:web`. Obecnie root obsługuje wyłącznie istniejącą aplikację; pełny lifecycle infrastruktury pozostaje do wykonania.

## Dokumentacja

- [Mapa dokumentacji](docs/0000-overview.md)
- [Założenia i otwarte decyzje](docs/0101-assumptions.pl.md)
- [Analiza pobranego prototypu](docs/0102-reference-analysis.pl.md)
- [Co wykorzystać z pakietu mObywatel NEXT](docs/0104-mobywatel-next-review.pl.md)
- [Pomysły: SOS, dostępność, kalendarz, Bielik i MCP](docs/0103-feature-ideas.pl.md)
- [Docelowa architektura](docs/0201-target-architecture.pl.md)
- [Struktura repozytorium, warstwy i środowiska](docs/0202-repository-environments.pl.md)
- [Certyfikat DEV/QA i lokalny TLS](docs/0203-local-tls.pl.md)
- [Pliki env: sekcje, nazwy i właściciele konfiguracji](docs/0204-environment-configuration.pl.md)
- [Next.js: uruchomienie, backend i sprawdzenia](docs/0205-nextjs-bootstrap.pl.md)
- [Next.js: warstwy UI, schematy i tłumaczenia według URL](docs/0206-nextjs-source-structure.pl.md)
- [Backlog i kryteria odbioru](docs/9999-backlog.pl.md)

Dokumentacja nie jest potwierdzeniem utworzenia zasobów AWS ani działania modelu na koncie użytkownika.

Demonstracja ma korzystać z fikcyjnych danych i wyraźnie wskazywać swój charakter. Nie jest oficjalną aplikacją mObywatel ani usługą administracji publicznej.
