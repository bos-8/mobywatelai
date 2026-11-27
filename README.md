# mObywatel.ai — koncepcja i plan realizacji

Projekt klikalnej aplikacji demonstracyjnej inspirowanej mObywatel Challenge. Repozytorium zawiera dokumentację, backlog i katalogi z pustymi `.gitkeep`; kod aplikacji Next.js, Terraform i konfiguracje uruchomieniowe pozostają do wykonania.

Uzgodniony kierunek: **Next.js WEB + SERVER → Lightsail + load balancer Lightsail → AgentCore → Qwen3 32B w Amazon Bedrock**, region Frankfurt (`eu-central-1`).

## Podział repozytorium

- `app/` — przyszła aplikacja Next.js: WEB i SERVER.
- `infra/aws/harness/` — warstwa 1: wspólny AgentCore Harness zarządzany przez Terraform, niezależnie od aplikacji.
- `infra/aws/lightsail/` — warstwa 2: hosting, load balancer oraz build i deploy kontenera na Lightsail.
- `infra/docker/` — przyszła definicja wspólnego obrazu i konfiguracja kontenerów.
- `infra/environments/dev/`, `qa/`, `prod/` — przyszłe ustawienia trybów uruchomienia.

**DEV:** Next.js na localhost, opcjonalnie HTTPS z certyfikatem mkcert z WSL2. **QA:** lokalny build i test kontenera Docker. **PROD:** kontener na Lightsail. Wszystkie tryby korzystają z tego samego API Harness, z osobnymi sesjami. Szczegóły: [struktura i środowiska](docs/0202-repository-environments.pl.md).

## Dokumentacja

- [Mapa dokumentacji](docs/0000-overview.md)
- [Założenia i otwarte decyzje](docs/0101-assumptions.pl.md)
- [Analiza pobranego prototypu](docs/0102-reference-analysis.pl.md)
- [Docelowa architektura](docs/0201-target-architecture.pl.md)
- [Struktura repozytorium, warstwy i środowiska](docs/0202-repository-environments.pl.md)
- [Backlog i kryteria odbioru](docs/9999-backlog.pl.md)

Pobrany prototyp źródłowy znajduje się w sąsiednim katalogu `../mobywatel-ai`. Jego analiza nie oznacza migracji do tego repozytorium. Dokumentacja nie jest potwierdzeniem utworzenia zasobów AWS ani działania modelu na koncie użytkownika.

Demonstracja ma korzystać z fikcyjnych danych i wyraźnie wskazywać swój charakter. Nie jest oficjalną aplikacją mObywatel ani usługą administracji publicznej.
