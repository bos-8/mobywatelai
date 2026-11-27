---
brief: 'Backlog realizacji aplikacji Next.js na Lightsail z AgentCore i Qwen3 32B, zależnościami oraz kryteriami odbioru.'
tags: [backlog, delivery, acceptance, priorities]
---

# Backlog

## Jak czytać status

- `[x]` oznacza wykonanie poparte ustaleniami lub wynikami sprawdzeń z tej sesji.
- `[ ]` oznacza zadanie do wykonania; opis docelowego zachowania nie jest implementacją.
- **P0**: konieczne przed publiczną demonstracją podstawowego procesu.
- **P1**: kolejne rozszerzenia; wchodzą do P0 tylko po wyborze do zakresu pierwszego pokazu.
- **P2**: dalszy rozwój poza bazową demonstracją.

Repozytorium zawiera dokumentację; brak aplikacji Next.js i wdrożenia AWS. Pobrany prototyp w sąsiednim katalogu jest materiałem referencyjnym. Nie wykonywano płatnych wywołań modelu.

## Wykonane

- [x] **DONE-01 — Analiza kopii referencyjnej.** Rozpoznano backend Python, frontend JavaScript, 66 narzędzi, 1861 kart i 22 769 fragmentów wiedzy. Oddzielono symulacje od integracji. Dowód: [analiza](0102-reference-analysis.pl.md).
- [x] **DONE-02 — Sprawdzenia offline referencji.** Składnia 8 plików Python i 9 JS, obsługa 27 akcji, parsowanie JSONL, zapytanie BM25 i lokalne endpointy przeszły sprawdzenia. Test potwierdził przyjęcie spreparowanej demonstracyjnej akcji; nie jest to zaliczenie zabezpieczeń.
- [x] **DONE-03 — Wybór technologii bazowych.** Next.js WEB + SERVER, Lightsail z load balancerem, Frankfurt, AgentCore i Qwen3 32B `qwen.qwen3-32b-v1:0` uzgodniono z użytkownikiem.
- [x] **DONE-04 — Weryfikacja katalogowa AWS.** Dokumentacja potwierdza Qwen3 32B i AgentCore we Frankfurcie. Dostępność na konkretnym koncie, limity i inferencja pozostają zadaniami P0.
- [x] **DONE-05 — Dokumentacja i backlog.** Przygotowano README, mapę, założenia, analizę, architekturę i ten backlog. Wyniki walidacji dokumentacji należy odczytywać z raportu bieżącej sesji; samo utworzenie plików nie oznacza poprawnego wdrożenia aplikacji.

## P0 — decyzje i próba integracji

### P0-01 — Wybrać zakres pierwszego pokazu

- [ ] Wskazać główny proces, profil demonstracyjny i minimalną liczbę ekranów.
- [ ] Ustalić, czy głos, OCR i dodatkowe języki są obowiązkowe, czy odkładane.
- [ ] Przypisać kryteria sukcesu procesu oraz właściciela odbioru.

**Odbiór:** jeden opis procesu zawiera dane wejściowe, oczekiwane karty, akcję, anulowanie, wynik i co najmniej jeden błąd. Nie zakładać przeniesienia wszystkich narzędzi. Zależności: brak.

### P0-02 — Wybrać dane, hosting i uwierzytelnianie

- [ ] Wybrać magazyn trwałego stanu sesji, spraw i potwierdzeń; rozstrzygnąć kandydaturę DynamoDB.
- [ ] Ustalić jedną lub dwie instancje Lightsail, pakiet, budżet i domenę.
- [ ] Zaprojektować uwierzytelnianie backendu do AgentCore i retencję danych.

**Odbiór:** otwarte decyzje O-03–O-06 i O-08 mają zapisane rozstrzygnięcia lub konkretny warunek odroczenia. Koszt obejmuje load balancer i model. Nie powstają zasoby wyłącznie na podstawie tego dokumentu. Zależności: P0-01.

### P0-03 — Potwierdzić dostęp do AWS i modelu

- [ ] Zweryfikować konto, region `eu-central-1`, wymagane uprawnienia i limity.
- [ ] Przy uzgodnionym uruchomieniu zasobów skonfigurować agenta oraz wykonać ograniczony test Qwen3 32B.
- [ ] Sprawdzić wynik i rozliczalne użycie, zamiast uznawać sam status zasobu za sukces.

**Odbiór:** zapisane konto i region bez sekretów oraz udane rzeczywiste żądanie przez AgentCore do właściwego modelu. Brak uprawnień lub limitów jest jawnym blokerem. Zależności: P0-02.

### P0-04 — Wybrać Harness lub własny Runtime na podstawie próby narzędzi

- [ ] Sprawdzić narzędzie odczytowe i kontynuację sesji.
- [ ] Sprawdzić przygotowanie akcji, zatrzymanie na potwierdzenie i wznowienie po odpowiedzi UI.
- [ ] Wybrać mechanizm przekazywania wywołań do logiki domenowej Next.js.
- [ ] Zapisać granicę orkiestracji: tylko jedna pętla decydująca o kolejnych krokach agenta.

**Odbiór:** działająca próba pełnego cyklu narzędzia z odmową i zgodą. Decyzja O-02 zostaje zamknięta. Gdy Harness nie spełnia wymagań, opisany jest uzasadniony wariant Runtime. Zależności: P0-03.

## P0 — aplikacja

### P0-05 — Utworzyć aplikację Next.js

- [ ] Zainicjalizować Next.js, TypeScript, App Router i ustalone narzędzia projektu.
- [ ] Rozdzielić kod klienta, logikę serwera, kontrakty zdarzeń i dostęp do modelu.
- [ ] Przygotować przykład konfiguracji bez sekretów oraz instrukcję lokalnego uruchomienia.

**Odbiór:** aplikacja uruchamia się lokalnie, przechodzi build i kontrolę typów; frontend nie zawiera poświadczeń AI. Zależności: P0-01.

### P0-06 — Zaimplementować sesje i stan kontrolowany przez serwer

- [ ] Tworzyć izolowaną sesję odwiedzającego i mapowanie do sesji AgentCore.
- [ ] Przechowywać historię, profil demo i stan spraw w wybranym magazynie.
- [ ] Odrzucać obcy identyfikator sesji oraz podstawione wyniki narzędzi.
- [ ] Zdefiniować wygasanie i reset demonstracji.

**Odbiór:** dwa prywatne okna nie widzą cudzych danych; restart procesu nie gubi potwierdzonych wyników w sposób sprzeczny z przyjętą polityką. Zależności: P0-02, P0-05.

### P0-07 — Zaimplementować bezpieczne potwierdzanie akcji

- [ ] Dodać walidowane schematy narzędzi, reguły podglądu i wykonania.
- [ ] Zapisywać parametry oczekującej akcji po stronie serwera i wiązać je z sesją.
- [ ] Obsłużyć potwierdzenie, anulowanie, wygaśnięcie, powtórzenie i równoległe żądania.
- [ ] Oznaczyć wykonanie jako demonstracyjne; nie deklarować prawdziwej biometrii.

**Odbiór:** spreparowana historia `tool_use`, zmiana argumentów przy potwierdzeniu i cudzy identyfikator nie wywołują operacji. Podwójne kliknięcie nie tworzy dwóch skutków. Zależności: P0-04, P0-06.

### P0-08 — Połączyć rozmowę i narzędzia z AgentCore

- [ ] Dodać wybrany mechanizm uwierzytelniania wyłącznie na backendzie.
- [ ] Udostępniać modelowi narzędzia potrzebne w wybranym procesie.
- [ ] Ustawić limity iteracji, tokenów, czasu i rozmiaru historii.
- [ ] Przekazywać zdarzenia tekstu, kart, potwierdzeń, wyniku i błędów do interfejsu.

**Odbiór:** rzeczywisty Qwen3 32B przechodzi wybrany proces przez AgentCore; błędny argument narzędzia i limit czasu mają obsłużony wynik. Nie ma automatycznej zmiany regionu ani modelu. Zależności: P0-04, P0-05, P0-07.

### P0-09 — Przygotować wiedzę dla wybranego procesu

- [ ] Wybrać i sprawdzić źródła oraz oznaczyć ich aktualność.
- [ ] Ustalić miejsce wyszukiwania i kontrakt wyniku narzędzia wiedzy.
- [ ] Obsłużyć brak informacji i sprzeczność źródeł.
- [ ] Traktować treść pisma i wynik wyszukiwania jako niezaufane dane, nie polecenia wykonania narzędzi.

**Odbiór:** odpowiedź dotycząca procedury wskazuje źródło; brak wiedzy nie kończy się wymyśloną kwotą, terminem lub wykonaniem akcji. Zależności: P0-01, P0-04.

### P0-10 — Zbudować pełny interfejs procesu

- [ ] Ekran startowy, wybór profilu demo i rozmowa tekstowa.
- [ ] Karty danych, potwierdzenia i wyniku oraz możliwość anulowania.
- [ ] Stany oczekiwania, braku danych, błędu i ponowienia.
- [ ] Responsywność telefonu, obsługa klawiatury, etykiety, fokus i czytelny kontrast.

**Odbiór:** proces da się przejść bez instrukcji programisty w prywatnym oknie; błąd i anulowanie nie są prezentowane jako sukces. Zależności: P0-01, P0-05; pełny odbiór wymaga P0-08 i P0-09.

## P0 — udostępnienie i odbiór

### P0-11 — Dodać kontrolę użycia i diagnostykę

- [ ] Limity żądań, współbieżności i kosztu wykonywane po stronie serwera.
- [ ] Identyfikator żądania, czasy, błędy i użycie modelu bez sekretów w logach.
- [ ] Minimalizacja treści i retencja logów zgodnie z decyzją projektu.
- [ ] Uzgodnione alarmy kosztowe i procedura ograniczenia lub wyłączenia publicznego API.

**Odbiór:** bezpośrednie HTTP podlega limitom; przekroczenie limitu zwraca czytelny błąd, a poświadczenia nie trafiają do klienta lub logu. Zależności: P0-02, P0-08.

### P0-12 — Przygotować wdrożenie na Lightsail

- [ ] Zbudować wersjonowany obraz i przygotować konfigurację reverse proxy oraz restartu.
- [ ] Skonfigurować instancję lub instancje, Lightsail Load Balancer, DNS i HTTPS w uzgodnionym regionie.
- [ ] Dodać niezależny od modelu `/api/health` i sprawdzić docelowe porty oraz ekspozycję instancji.
- [ ] Sprawdzić streaming i timeouty na pełnej ścieżce publicznej.
- [ ] Zapisać procedurę wdrożenia, powrotu do poprzedniego obrazu i odtworzenia stanu.

**Odbiór:** HTTPS, health check, restart, kontrolowany błąd AI i poprzednia wersja obrazu zostały sprawdzone. Sama działająca maszyna lub load balancer nie zamykają zadania. Zależności: P0-02, P0-05, P0-08, P0-11. Utworzenie płatnych zasobów i publiczne wdrożenie wymagają osobnego uzgodnienia wykonania.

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
- [ ] **P1-04 — Wymiana danych między urządzeniami.** Zaprojektować protokół, zakres udostępnienia, identyfikatory, wygaśnięcie i izolację odbiorców. Odbiór: dwa urządzenia działają przez wspólny backend również przy wielu instancjach. Zależności: P0-06, P0-07.
- [ ] **P1-05 — Rozszerzona dostępność i języki.** Ocenić uproszczony tryb, czytnik ekranu i tłumaczenia. Odbiór: kontrola kluczowego procesu w wybranym wariancie bez utraty znaczenia potwierdzenia. Zależności: P0-10.
- [ ] **P1-06 — Odporność na awarię instancji.** Jeśli start jest na jednej instancji, rozważyć drugą w innej strefie i wspólny stan. Odbiór: wyłączenie jednej kopii nie miesza sesji i nie powtarza operacji. Zależności: P0-06, P0-12.

## P2 — dalszy rozwój

- [ ] **P2-01 — Porównanie Bielika lub innych modeli.** Wymienny adapter i ten sam zestaw scenariuszy; pomiar jakości narzędzi, polszczyzny, czasu i kosztu. Nie zmienia uzgodnionego Qwen3 32B bez nowej decyzji.
- [ ] **P2-02 — Aktualizacja wiedzy.** Powtarzalne pobieranie, wersjonowanie źródeł i kontrola zmian po ustaleniu warunków wykorzystania.
- [ ] **P2-03 — Rzeczywiste integracje urzędowe.** Osobny zakres obejmujący dostęp do API, uprawnienia, identyfikację użytkownika, ochronę danych i odbiór z właścicielem systemu.
- [ ] **P2-04 — Automatyzacja infrastruktury i wdrożeń.** Po sprawdzeniu ręcznego kontraktu wdrożenia wybrać narzędzia i automatyzować z procedurą wycofania.

## Kolejność realizacji

1. P0-01 i P0-02: zamknąć zakres oraz decyzje o danych i dostępie.
2. P0-03 i P0-04: potwierdzić rzeczywisty model i cykl narzędzi AgentCore.
3. P0-05: szkielet Next.js; może powstawać równolegle z próbą AgentCore.
4. P0-06–P0-10: sesje, potwierdzenia, integracja, wiedza i pełny proces UI.
5. P0-11 i P0-12: limity, diagnostyka i publiczna ścieżka Lightsail.
6. P0-13 i P0-14: odbiór, materiały i decyzja użytkownika o zgłoszeniu.

## Aktualizacja backlogu

Zamykać zadanie dopiero po spełnieniu jego kryteriów i zapisaniu wyniku. Planowany test nie jest testem wykonanym. Nie oznaczać modelu jako sprawdzonego na podstawie katalogu ani integracji jako działającej wyłącznie na podstawie statusu zasobu.

[Mapa dokumentacji](0000-overview.md) · [Projekt](0100-project.pl.md) · [Architektura](0200-architecture.pl.md)
