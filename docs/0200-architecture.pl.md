---
brief: 'Mapa docelowej architektury Next.js, Lightsail, AgentCore i Qwen3 32B.'
tags: [architecture, aws, integration]
---

# Architektura

[Docelowa architektura](0201-target-architecture.pl.md) opisuje komponenty, przepływ żądania, granice odpowiedzialności, potwierdzanie akcji i warunki odbioru wdrożenia.

[Struktura repozytorium i środowiska](0202-repository-environments.pl.md) opisują `app/`, dwie warstwy `infra/`, tryby DEV/QA/PROD oraz wspólne API Harness.

[Lokalny TLS](0203-local-tls.pl.md) opisuje wygenerowany certyfikat wildcard DEV/QA, ścieżki, zaufanie CA i ochronę materiałów przez Git.

[Konfiguracja środowiskowa](0204-environment-configuration.pl.md) opisuje pliki env i env.example, pochodzenie stylu, właścicieli zmiennych i mapowanie runtime.

Wiążące decyzje technologiczne oraz elementy pozostawione do wyboru znajdują się w [założeniach](0101-assumptions.pl.md). Kolejność realizacji określa [backlog](9999-backlog.pl.md).

[Mapa dokumentacji](0000-overview.md)
