---
brief: 'Mapa docelowej architektury Next.js, Lightsail, AgentCore i Qwen3 32B.'
tags: [architecture, aws, integration]
---

# Architektura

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
