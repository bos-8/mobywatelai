# mObywatel.ai — koncepcja i plan realizacji

Projekt klikalnej aplikacji demonstracyjnej inspirowanej mObywatel Challenge. Repozytorium zawiera obecnie dokumentację i backlog; aplikacja Next.js oraz infrastruktura AWS pozostają do wykonania.

Uzgodniony kierunek: **Next.js WEB + SERVER → Lightsail + load balancer Lightsail → AgentCore → Qwen3 32B w Amazon Bedrock**, region Frankfurt (`eu-central-1`).

## Dokumentacja

- [Mapa dokumentacji](docs/0000-overview.md)
- [Założenia i otwarte decyzje](docs/0101-assumptions.pl.md)
- [Analiza pobranego prototypu](docs/0102-reference-analysis.pl.md)
- [Docelowa architektura](docs/0201-target-architecture.pl.md)
- [Backlog i kryteria odbioru](docs/9999-backlog.pl.md)

Pobrany prototyp źródłowy znajduje się w sąsiednim katalogu `../mobywatel-ai`. Jego analiza nie oznacza migracji do tego repozytorium. Dokumentacja nie jest potwierdzeniem utworzenia zasobów AWS ani działania modelu na koncie użytkownika.

Demonstracja ma korzystać z fikcyjnych danych i wyraźnie wskazywać swój charakter. Nie jest oficjalną aplikacją mObywatel ani usługą administracji publicznej.
