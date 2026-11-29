---
brief: 'Mapa architektury Next.js, Lightsail Container Service, AgentCore Harness, Qwen MoE i Terraform.'
tags: [architecture, aws, integration]
---

# Architektura

[Kontener Next.js na Lightsail](0213-lightsail-container.pl.md) opisuje osobny Terraform hostingu, build i upload do ECR, aktualizację obrazu ze stałym URL HTTPS oraz bezpośrednie połączenie OAuth z Harness.

[Asystent w aplikacji](0212-llm-application-integration.pl.md) opisuje integrację Next.js z działającym Harness: env, strumień odpowiedzi, dziesięć narzędzi, potwierdzanie akcji i ograniczenia stanu sesji w jednym procesie.

[Terraform agenta — Frankfurt](0211-agent-terraform.pl.md) zawiera wykonany root infrastruktury, polecenia deploy/update/destroy, tagi, IAM oraz granice lokalnej weryfikacji. Aktualny model to Qwen3 Next 80B A3B przez Mantle; hosting aplikacji to Container Service bez osobnego LB.

[Docelowa architektura](0201-target-architecture.pl.md) opisuje komponenty, przepływ żądania, granice odpowiedzialności, potwierdzanie akcji i warunki odbioru wdrożenia.

[Struktura repozytorium i środowiska](0202-repository-environments.pl.md) opisują `app/`, dwie warstwy `infra/`, tryby DEV/QA/PROD oraz wspólne API Harness.

[Lokalny TLS](0203-local-tls.pl.md) opisuje wygenerowany certyfikat wildcard DEV/QA, ścieżki, zaufanie CA i ochronę materiałów przez Git.

[Konfiguracja środowiskowa](0204-environment-configuration.pl.md) opisuje pliki env i env.example, pochodzenie stylu, właścicieli zmiennych i mapowanie runtime.

[Szkielet Next.js](0205-nextjs-bootstrap.pl.md) opisuje rzeczywiste pliki aplikacji, skrypty, endpoint zdrowia i wykonane sprawdzenia DEV/production.

[Struktura kodu Next.js](0206-nextjs-source-structure.pl.md) opisuje podział UI, katalog `schema/` oraz wspólne i przypisane do URL słowniki `i18n/` na wzór `modulon-poc`.

[Równoległe sesje i QR](0207-multi-session-qr.pl.md) opisują wiele aktywnych person na komputerze i telefonie, niezależne konteksty kart, zakres udostępnienia, zgodę oraz proponowane endpointy wymiany danych.

[Routing telefonu i szczegóły kart](0208-phone-routing-document-details.pl.md) opisują wdrożone adresy osoby, ekranów i etapów QR, wspólny layout Next.js, statusy dokumentów, tabelki danych i akcje kart oraz wyniki testów.

Wiążące decyzje technologiczne oraz elementy pozostawione do wyboru znajdują się w [założeniach](0101-assumptions.pl.md). Kolejność realizacji określa [backlog](9999-backlog.pl.md).

[Mapa dokumentacji](0000-overview.md)
