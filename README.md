# mObywatel.ai — koncepcja i plan realizacji

Projekt klikalnej aplikacji demonstracyjnej inspirowanej mObywatel Challenge. Repozytorium zawiera dokumentację, backlog, katalogi, szablony env i reguły ignorowania lokalnych plików. Lokalnie przygotowano certyfikat DEV/QA oraz prywatne kopie env. Kod aplikacji Next.js, Terraform, Docker i skrypty uruchomieniowe pozostają do wykonania.

Uzgodniony kierunek: **Next.js WEB + SERVER → Lightsail + load balancer Lightsail → AgentCore → Qwen3 32B w Amazon Bedrock**, region Frankfurt (`eu-central-1`).

## Podział repozytorium

- `app/` — przyszła aplikacja Next.js: WEB i SERVER.
- `infra/aws/harness/` — warstwa 1: wspólny AgentCore Harness zarządzany przez Terraform, niezależnie od aplikacji.
- `infra/aws/lightsail/` — warstwa 2: hosting, load balancer oraz build i deploy kontenera na Lightsail.
- `infra/docker/` — przyszła definicja wspólnego obrazu i konfiguracja kontenerów.
- `infra/certs/` — lokalny certyfikat `*.mobywatelai.local`, klucz i publiczny CA; Git zachowuje wyłącznie `.gitkeep`.
- `infra/environments/dev/`, `qa/`, `prod/` — szablony i lokalne pliki env trybów uruchomienia.

**DEV:** Next.js na localhost, opcjonalnie HTTPS z certyfikatem mkcert z WSL2. **QA:** lokalny build i test kontenera Docker. **PROD:** kontener na Lightsail. Wszystkie tryby korzystają z tego samego API Harness, z osobnymi sesjami. Szczegóły: [struktura i środowiska](docs/0202-repository-environments.pl.md).

Certyfikat obejmuje `dev.mobywatelai.local` i `qa.mobywatelai.local`. Sprawdzono jego zgodność z kluczem i zaufanie istniejącemu CA bieżącego użytkownika Windows. Aplikacja nie jest jeszcze uruchomiona; DNS/hosts i konfiguracja TLS serwera pozostają do przygotowania. [Lokalny TLS](docs/0203-local-tls.pl.md).

Konfiguracja zachowuje styl i nazewnictwo potrzebnych części szablonów `modulon-poc`: `app/.env.example` oraz `infra/environments/{dev,qa,prod}/.env.<tryb>.example`. Lokalne odpowiedniki bez `.example` są ignorowane. API/ARN Harness i domena PROD wymagają uzupełnienia. [Konfiguracja środowiskowa](docs/0204-environment-configuration.pl.md).

## Dokumentacja

- [Mapa dokumentacji](docs/0000-overview.md)
- [Założenia i otwarte decyzje](docs/0101-assumptions.pl.md)
- [Analiza pobranego prototypu](docs/0102-reference-analysis.pl.md)
- [Pomysły: SOS, dostępność, kalendarz, Bielik i MCP](docs/0103-feature-ideas.pl.md)
- [Docelowa architektura](docs/0201-target-architecture.pl.md)
- [Struktura repozytorium, warstwy i środowiska](docs/0202-repository-environments.pl.md)
- [Certyfikat DEV/QA i lokalny TLS](docs/0203-local-tls.pl.md)
- [Pliki env: sekcje, nazwy i właściciele konfiguracji](docs/0204-environment-configuration.pl.md)
- [Backlog i kryteria odbioru](docs/9999-backlog.pl.md)

Pobrany prototyp źródłowy znajduje się w sąsiednim katalogu `../mobywatel-ai`. Jego analiza nie oznacza migracji do tego repozytorium. Dokumentacja nie jest potwierdzeniem utworzenia zasobów AWS ani działania modelu na koncie użytkownika.

Demonstracja ma korzystać z fikcyjnych danych i wyraźnie wskazywać swój charakter. Nie jest oficjalną aplikacją mObywatel ani usługą administracji publicznej.
