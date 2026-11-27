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

Repozytorium zawiera dokumentację, katalogi, `.gitignore` i szablony env; lokalnie utworzono certyfikat DEV/QA i prywatne kopie env poza Git. Brak kodu aplikacji Next.js, konfiguracji Terraform i wdrożenia AWS. Użytkownik rozszerzył etap folderów o certyfikat, reguły ignorowania i wymagane env w stylu `modulon-poc`. Pobrany prototyp w sąsiednim katalogu jest materiałem referencyjnym. Nie wykonywano płatnych wywołań modelu.

## Wykonane

- [x] **DONE-01 — Analiza kopii referencyjnej.** Rozpoznano backend Python, frontend JavaScript, 66 narzędzi, 1861 kart i 22 769 fragmentów wiedzy. Oddzielono symulacje od integracji. Dowód: [analiza](0102-reference-analysis.pl.md).
- [x] **DONE-02 — Sprawdzenia offline referencji.** Składnia 8 plików Python i 9 JS, obsługa 27 akcji, parsowanie JSONL, zapytanie BM25 i lokalne endpointy przeszły sprawdzenia. Test potwierdził przyjęcie spreparowanej demonstracyjnej akcji; nie jest to zaliczenie zabezpieczeń.
- [x] **DONE-03 — Wybór technologii bazowych.** Next.js WEB + SERVER, Lightsail z load balancerem, Frankfurt, AgentCore i Qwen3 32B `qwen.qwen3-32b-v1:0` uzgodniono z użytkownikiem.
- [x] **DONE-04 — Weryfikacja katalogowa AWS.** Dokumentacja potwierdza Qwen3 32B i AgentCore we Frankfurcie. Dostępność na konkretnym koncie, limity i inferencja pozostają zadaniami P0.
- [x] **DONE-05 — Dokumentacja i backlog.** Przygotowano README, mapę, założenia, analizę, architekturę i ten backlog. Wyniki walidacji dokumentacji należy odczytywać z raportu bieżącej sesji; samo utworzenie plików nie oznacza poprawnego wdrożenia aplikacji.
- [x] **DONE-06 — Struktura i podział środowisk.** Utworzono `app/`, dwie warstwy `infra/aws/`, `infra/docker/` i katalogi DEV/QA/PROD z pustymi `.gitkeep`. Zapisano wspólne API Harness i oddzielne sesje. Dowód: [struktura i środowiska](0202-repository-environments.pl.md). Nie utworzono kodu ani konfiguracji uruchomieniowej.
- [x] **DONE-07 — Certyfikat DEV/QA i ignorowanie plików lokalnych.** WSL2 mkcert wygenerował `*.mobywatelai.local` oraz domenę bazową. Sprawdzono zgodność klucza, nazwy DEV/QA i istniejące zaufanie Windows do CA. `.gitignore` wyklucza TLS, lokalne sekrety i artefakty; żaden prywatny klucz nie jest śledzony. Dowód: [lokalny TLS](0203-local-tls.pl.md). Konfiguracja serwerów HTTPS i hosts pozostaje do wykonania.
- [x] **DONE-08 — Env i env.example w stylu źródłowym.** Przygotowano cztery szablony i cztery ignorowane kopie: Web DEV w `app/` oraz DEV/QA/PROD w `infra/environments/`. Zachowano sekcje, angielskie komentarze i istotne nazwy `modulon-poc`; dostosowano hosty, cookies, certyfikaty i kontrakt Harness. Brakujące endpointy i poświadczenia są puste. Dowód: [konfiguracja środowiskowa](0204-environment-configuration.pl.md). Nie zaimplementowano loaderów ani launcherów.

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
- [ ] Ustalić niezależne stany Terraform dla Harness i hostingu aplikacji oraz podział danych i sesji DEV/QA/PROD.

**Odbiór:** otwarte decyzje O-03–O-06 i O-08 mają zapisane rozstrzygnięcia lub konkretny warunek odroczenia. Koszt obejmuje load balancer i model. Nie powstają zasoby wyłącznie na podstawie tego dokumentu. Zależności: P0-01.

### P0-03 — Potwierdzić dostęp do AWS i modelu

- [ ] Zweryfikować konto, region `eu-central-1`, wymagane uprawnienia i limity.
- [ ] Zaimplementować samodzielną warstwę Terraform w `infra/aws/harness/`, z jawnymi limitami, uprawnieniami i danymi wyjściowymi wspólnego API.
- [ ] Sprawdzić formatowanie, walidację i plan Terraform przed uzgodnionym utworzeniem zasobów.
- [ ] Przy uzgodnionym uruchomieniu zasobów utworzyć Harness bez aplikacji i Lightsail oraz wykonać ograniczony test Qwen3 32B.
- [ ] Sprawdzić wynik i rozliczalne użycie, zamiast uznawać sam status zasobu za sukces.

**Odbiór:** zapisane konto i region bez sekretów, samodzielny stan warstwy Harness oraz udane rzeczywiste żądanie przez AgentCore do właściwego modelu. Dostęp do tego samego API jest przewidziany dla DEV/QA/PROD. Brak uprawnień lub limitów jest jawnym blokerem. Zależności: P0-02.

### P0-04 — Sprawdzić cykl narzędzi w wybranym Harness

- [ ] Sprawdzić narzędzie odczytowe i kontynuację sesji.
- [ ] Sprawdzić przygotowanie akcji, zatrzymanie na potwierdzenie i wznowienie po odpowiedzi UI.
- [ ] Wybrać mechanizm przekazywania wywołań do logiki domenowej Next.js.
- [ ] Zapisać granicę orkiestracji: tylko jedna pętla decydująca o kolejnych krokach agenta.

**Odbiór:** działająca próba pełnego cyklu narzędzia z odmową i zgodą w zarządzanym Harness. Wybór wariantu bazowego O-02 został już rozstrzygnięty przez użytkownika. Jeżeli test wykaże ograniczenie, zapisać je i uzgodnić zmianę zamiast samodzielnie zastępować Harness własnym Runtime. Zależności: P0-03.

## P0 — aplikacja

### P0-05 — Utworzyć aplikację Next.js

- [ ] Zainicjalizować Next.js, TypeScript, App Router i ustalone narzędzia projektu w `app/`.
- [ ] Rozdzielić kod klienta, logikę serwera, kontrakty zdarzeń i dostęp do modelu.
- [x] Przygotować potrzebne szablony konfiguracji bez sekretów oraz prywatne kopie startowe.
- [ ] Zaimplementować odczyt i walidację własnego env aplikacji oraz instrukcję faktycznego uruchomienia.
- [x] Dodać reguły ignorowania lokalnych certyfikatów, dotenv i artefaktów Next.js/Terraform; `.gitkeep` sam nie jest zabezpieczeniem.
- [ ] Przy implementacji Docker dodać `.dockerignore` i sprawdzić, że kontekst build nie zawiera kluczy ani sekretów.

**Odbiór:** aplikacja uruchamia się lokalnie, przechodzi build i kontrolę typów; frontend nie zawiera poświadczeń AI. Zależności: P0-01.

### P0-06 — Zaimplementować sesje i stan kontrolowany przez serwer

- [ ] Tworzyć izolowaną sesję odwiedzającego i mapowanie do sesji AgentCore.
- [ ] Oddzielić kontekst DEV/QA/PROD mimo wspólnego API, również w pamięci długoterminowej agenta, jeżeli będzie włączona.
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

### P0-15 — Przygotować DEV i lokalne QA kontenera

- [ ] Dodać uruchamianie Next.js na localhost i konfigurację DEV.
- [x] Wygenerować wspólny certyfikat `*.mobywatelai.local` przez mkcert w WSL2 i sprawdzić istniejące zaufanie Windows do CA.
- [ ] Skonfigurować lokalizację procesu Next.js, porty i mapowanie nazw DEV/QA oraz podłączyć przygotowane pliki do serwerów HTTPS.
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

- [ ] Zaimplementować niezależną warstwę hostingu i deployu w `infra/aws/lightsail/`, bez zarządzania wspólnym Harness przy wydaniu aplikacji.
- [ ] Wdrożyć ten sam wersjonowany obraz, który sprawdzono w lokalnym QA, oraz przygotować konfigurację reverse proxy i restartu.
- [ ] Skonfigurować instancję lub instancje, Lightsail Load Balancer, DNS i HTTPS w uzgodnionym regionie.
- [ ] Dodać niezależny od modelu `/api/health` i sprawdzić docelowe porty oraz ekspozycję instancji.
- [ ] Sprawdzić streaming i timeouty na pełnej ścieżce publicznej.
- [ ] Zapisać procedurę wdrożenia, powrotu do poprzedniego obrazu i odtworzenia stanu.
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
- [ ] **P1-04 — Wymiana danych między urządzeniami.** Zaprojektować protokół, zakres udostępnienia, identyfikatory, wygaśnięcie i izolację odbiorców. Odbiór: dwa urządzenia działają przez wspólny backend również przy wielu instancjach. Zależności: P0-06, P0-07.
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
