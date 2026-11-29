# mObywatel.ai — koncepcja i plan realizacji

Projekt klikalnej aplikacji demonstracyjnej inspirowanej mObywatel Challenge. W `app/` działa aplikacja Next.js z podglądem telefonu, backendowym `/api/health` i launcherem DEV HTTPS. Repozytorium zawiera dokumentację, backlog, szablony env oraz niezależne Terraformy agenta i hostingu. Asystent łączy się bezpośrednio z AgentCore Harness przez OAuth/JWT. Lokalny kontener Docker i streaming rzeczywistego modelu są sprawdzone; zakres publicznego hostingu opisuje [runbook](docs/0213-lightsail-container.pl.md).

Uzgodniony kierunek: **Next.js WEB + SERVER w Lightsail Container Service → AgentCore Harness → Qwen3 Next 80B A3B przez Bedrock Mantle**, region Frankfurt (`eu-central-1`). Container Service zapewnia własny endpoint HTTPS i równoważenie ruchu; nie tworzymy osobnego Lightsail Load Balancera.

Link odtwarza wybraną osobę i ekran telefonu, np. `/pl/documents/medical?persona=A12`. Działają odświeżanie, Wstecz/Dalej i zmiana języka; wspólny layout zachowuje workspace podczas nawigacji. Szczegóły kart pokazują status, dane i przyciski akcji. [Adresy, zakres działania i testy](docs/0208-phone-routing-document-details.pl.md).

Strona główna pokazuje demonstrację w ramce telefonu w stylu Samsung S25 Ultra. Od 1024 px prawy panel jest rozwinięty, przy 768–1023 px zwinięty, a poniżej 768 px sam ekran aplikacji wypełnia okno. Hamburger udostępnia nawigację i preferencje. Jedyne oznaczenie trybu w UI to czerwone `• DEMO` przy godzinie, z lekko pulsującą kropką i obsługą ograniczonego ruchu. Karty i przypomnienia są przykładowe; asystent odpowiada przez Qwen i wykonuje kontrolowane narzędzia na tych samych fixtures.

Panel zawiera selektor 18 fikcyjnych osób z wyszukiwaniem oraz podglądem informacji po najechaniu, z klawiatury i przyciskiem informacji na ekranie dotykowym. Wybór aktualizuje imię, nowy portret i przypisane karty telefonu; każda osoba ma mDowód. Karty dokumentów nie mają szewronów. [Opisy osób, prompty i małe portrety WebP](docs/0111-avatar-portraits.pl.md) oraz [struktura komponentów](docs/0206-nextjs-source-structure.pl.md) opisują wykonany zakres.

Podstawowe dane [18 awatarów](docs/0107-avatar-catalog.pl.md) działają w lokalnym stanie widoku. Dodano skaner QR z aparatu lub zdjęcia, własny QR mDowodu i fikcyjną kartę ratunkową dostępną z blokady aplikacji. Próbę A16 → lekarka A14 oraz wymagania dla Bielika opisuje [QR ratunkowy i asystent z narzędziami](docs/0112-qr-emergency-bielik-tools.pl.md). [Równoległe sesje i bezpieczna wymiana QR](docs/0207-multi-session-qr.pl.md), [zgłaszanie zagrożeń i SOS](docs/0106-danger-reporting-sos.pl.md), pełne [scenariusze i Obywatel Check](docs/0108-scenarios-citizen-check.pl.md) oraz [moduły zdrowotne](docs/0109-health-card-modules.pl.md) pozostają do implementacji. Odczyt QR fixture nie tworzy sesji serwerowej, nie potwierdza zawodu lekarza i nie daje dostępu z systemowej blokady telefonu.

W bazowym demo persony, dokumenty i wyniki symulowanych operacji są stałymi mockami wspólnymi dla urządzeń. LLM generuje odpowiedzi na ich podstawie. Rozmowy, zgody i stan bezpiecznej wymiany QR będą osobne; dane fikcyjnego obywatela nie zmieniają się przez wypowiedź modelu.

## Podział repozytorium

- `app/` — Next.js 16.4.6, React 19.3.1, TypeScript 6.0.3, App Router; WEB i SERVER w jednej aplikacji.
- `infra/aws/harness/` — warstwa 1: wspólny AgentCore Harness zarządzany przez Terraform, niezależnie od aplikacji.
- `infra/aws/lightsail/` — warstwa 2: hosting w Lightsail Container Service z własnym endpointem oraz build i deploy kontenera.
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
# Po wdrożeniu wspólnego agenta; zapisuje wyłącznie prywatne env:
pnpm infra:agent:env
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

Dostępne są też polecenia komponentu: `pnpm dev:web`, `pnpm build:web`, `pnpm start:web` i `pnpm dev:check:web`.

Asystent używa bezpośredniego OAuth/JWT. Sekret pozostaje na serwerze; po uzupełnieniu env DEV nie wymaga aktywnego SSO. Odpowiedź modelu pojawia się stopniowo podczas generowania.

Hosting ma osobny Terraform i zachowuje URL HTTPS przy aktualizacji obrazu:

```powershell
pnpm qa:build
pnpm infra:web:deploy -Profile bosit
pnpm infra:web:update -Profile bosit
pnpm infra:web:status -Profile bosit
pnpm infra:web:destroy -Profile bosit
```

[Build, ECR, stały URL i granice wdrożenia](docs/0213-lightsail-container.pl.md).

## Agent AWS — Terraform

Z katalogu głównego, z istniejącym profilem SSO `bosit`:

```powershell
aws sso login --profile bosit
pnpm infra:agent:plan -Profile bosit
pnpm infra:agent:deploy -Profile bosit
pnpm infra:agent:update -Profile bosit
pnpm infra:agent:destroy -Profile bosit
```

Helper sprawdza sesję przez STS, przekazuje ten sam profil do Terraform i przy pierwszym uruchomieniu zapisuje numer konta w ignorowanym `infra/aws/harness/terraform.tfvars`. Istniejącego pliku nie nadpisuje. Zamiast `-Profile` można ustawić `$env:AWS_PROFILE = "bosit"`; samo logowanie SSO nie wybiera profilu dla następnych poleceń.

`deploy` i `update` wykonują `terraform apply` z potwierdzeniem `yes`; `destroy` usuwa zasoby tej warstwy z osobnego stanu. `update`, `destroy` i `status` wymagają istniejącego stanu oraz zgodnego konta. Zasoby tagowalne mają `Project=mobywatelai` i `Layer=agent`. Po początkowym wdrożeniu czterech zasobów dodano cztery zasoby Cognito i uwierzytelnianie OAuth, zachowując Harness. Sprawdzono rzeczywistą inferencję i narzędzia; końcowy plan nie wykazał zmian. Przeszły walidacja, 7 testów Terraform i 14 sprawdzeń helpera. [Konfiguracja, zakres usuwania i sprawdzenie API](docs/0211-agent-terraform.pl.md).

Asystent działa w zakładce AI: strumień odpowiedzi, dziesięć narzędzi, osobne rozmowy person i przyciski potwierdzenia. Zmiana motywu/kontrastu rzeczywiście zmienia interfejs. Dyspozycje PESEL/dowodu i szkice pozostają procesami na mockach, bez wysyłki do rejestrów lub służb. [Uruchomienie, sesje i granice integracji](docs/0212-llm-application-integration.pl.md). Testy: `pnpm test`.

## Dokumentacja

- [Mapa dokumentacji](docs/0000-overview.md)
- [Założenia i otwarte decyzje](docs/0101-assumptions.pl.md)
- [Analiza pobranego prototypu](docs/0102-reference-analysis.pl.md)
- [Co wykorzystać z pakietu mObywatel NEXT](docs/0104-mobywatel-next-review.pl.md)
- [Pomysły: SOS, dostępność, kalendarz, Bielik i MCP](docs/0103-feature-ideas.pl.md)
- [Docelowa architektura](docs/0201-target-architecture.pl.md)
- [Terraform agenta i serwerowe OAuth](docs/0211-agent-terraform.pl.md)
- [Rozmowy, streaming, narzędzia i potwierdzenia](docs/0212-llm-application-integration.pl.md)
- [Hosting Lightsail, aktualizacje i stały URL](docs/0213-lightsail-container.pl.md)
- [Struktura repozytorium, warstwy i środowiska](docs/0202-repository-environments.pl.md)
- [Certyfikat DEV/QA i lokalny TLS](docs/0203-local-tls.pl.md)
- [Pliki env: sekcje, nazwy i właściciele konfiguracji](docs/0204-environment-configuration.pl.md)
- [Next.js: uruchomienie, backend i sprawdzenia](docs/0205-nextjs-bootstrap.pl.md)
- [Next.js: warstwy UI, schematy i tłumaczenia według URL](docs/0206-nextjs-source-structure.pl.md)
- [Backlog i kryteria odbioru](docs/9999-backlog.pl.md)

Wyniki rzeczywistych wywołań i granice weryfikacji są zapisane przy odpowiednich modułach dokumentacji; niezrealizowane procesy domenowe pozostają mockami.

Demonstracja ma korzystać z fikcyjnych danych i wyraźnie wskazywać swój charakter. Nie jest oficjalną aplikacją mObywatel ani usługą administracji publicznej.
