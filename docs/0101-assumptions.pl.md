---
brief: 'Uzgodnione założenia aplikacji Next.js na Lightsail z agentem AI w AgentCore oraz otwarte decyzje.'
tags: [requirements, scope, decisions, aws]
---

# Założenia projektu

## Cel i kontekst

Przygotować klikalną demonstrację aplikacji, w której użytkownik opisuje potrzebę, otrzymuje dane i propozycję działania, sprawdza kartę potwierdzenia, a następnie widzi wynik sprawy. Punktem odniesienia jest [mObywatel Challenge](https://mobywatel.ai/) i pobrany prototyp.

Według strony konkursu termin zgłoszenia to 30 listopada 2026, koniec dnia czasu polskiego. Wymagany jest działający bez logowania klikalny prototyp. Film lub same grafiki nie zastępują prototypu. Wykorzystanie polskich modeli jest mile widziane, lecz nie jest obowiązkowe. Przed zgłoszeniem należy ponownie sprawdzić aktualne zasady i dostępność formularza.

Termin konkursu jest ograniczeniem planowania. Gotowość aplikacji oraz samo wysłanie zgłoszenia to osobne czynności; zgłoszenia jeszcze nie wykonano.

## Uzgodnione decyzje

| ID | Decyzja | Status |
| --- | --- | --- |
| D-01 | Next.js obsługuje frontend WEB i backend SERVER | Uzgodnione z użytkownikiem |
| D-02 | Hosting aplikacji na Amazon Lightsail | Uzgodnione z użytkownikiem |
| D-03 | Wejście do aplikacji przez load balancer Amazon Lightsail | Uzgodnione z użytkownikiem |
| D-04 | Region docelowy Frankfurt, `eu-central-1` | Uzgodnione w rozmowie |
| D-05 | Warstwa agenta udostępniona przez API Amazon Bedrock AgentCore | Uzgodnione z użytkownikiem |
| D-06 | Model Qwen3 32B z katalogu Amazon Bedrock, `qwen.qwen3-32b-v1:0` | Użytkownik potwierdził dokładny wariant |
| D-07 | Aplikacja Next.js w `app/`, infrastruktura i uruchamianie w `infra/` | Uzgodnione z użytkownikiem |
| D-08 | Dwie niezależne warstwy: Harness przez Terraform oraz build/deploy kontenera na Lightsail | Uzgodnione z użytkownikiem |
| D-09 | DEV na localhost; QA jako lokalny build i test kontenera Docker; PROD jako kontener na AWS | Uzgodnione z użytkownikiem |
| D-10 | To samo API Harness dla DEV, QA i PROD | Uzgodnione z użytkownikiem |
| D-11 | Na obecnym etapie katalogi, dokumentacja, certyfikaty, `.gitignore` oraz env i env.example | Kod aplikacji i Terraform nadal poza bieżącym zakresem |
| D-12 | Certyfikat `*.mobywatelai.local` wspólny dla DEV i QA, poza Git | Wygenerowany zgodnie z prośbą użytkownika |
| D-13 | Potrzebne części env zachowują styl, nazwy i komentarze projektu `modulon-poc` | Przygotowano dostosowane szablony i prywatne kopie |

Wcześniejsza propozycja ECS Fargate została zastąpiona wyborem Lightsail. Bielik nie jest modelem bazowym w uzgodnionym wariancie. Wcześniejsze określenie „Qwen 3.8 32B” zostało wyjaśnione jako Qwen3 32B.

AgentCore uruchamia warstwę agenta i orkiestrację narzędzi. Model jest wywoływany przez Amazon Bedrock; nie planujemy instalowania wag Qwen na serwerze Lightsail.

Wybór zarządzanego Harness zamyka wcześniejsze pytanie O-02 o wariant bazowy. Próba obsługi narzędzi i potwierdzania nadal jest wymagana; ewentualna zmiana na własny Runtime wymaga nowej decyzji. Szczegóły podziału opisuje [struktura i środowiska](0202-repository-environments.pl.md).

Wygenerowano w WSL2 certyfikat mkcert dla `*.mobywatelai.local` i `mobywatelai.local`, do wspólnego użycia w DEV i QA. Sprawdzono dopasowanie klucza, nazwy DEV/QA i zaufanie Windows do istniejącego CA. Nie instalowano CA ponownie. Sam serwer HTTPS i mapowanie nazw lokalnych pozostają do skonfigurowania; szczegóły opisuje [lokalny TLS](0203-local-tls.pl.md).

Szablony env proponują startowo DEV na `https://dev.mobywatelai.local:3000` oraz QA na `https://qa.mobywatelai.local:8443`. Są to wartości konfiguracji do przyszłych launcherów, nie działające adresy. Pozostałe parametry oraz sposób ich mapowania opisuje [konfiguracja środowiskowa](0204-environment-configuration.pl.md).

## Zalecenia projektowe do realizacji

Poniższe punkty są rekomendowanym zakresem pierwszej wersji, a nie dodatkowymi decyzjami użytkownika o zakupie usług:

- Jedna aplikacja Next.js z TypeScript i App Router; backend przez Route Handlers.
- Najpierw jeden kompletny proces, następnie rozbudowa o kolejne scenariusze.
- Tryb publicznej demonstracji bez zakładania konta, z osobną sesją każdego odwiedzającego.
- Wyłącznie fikcyjne profile, pisma, dokumenty i rezultaty operacji urzędowych.
- Stan spraw i oczekujące akcje kontrolowane przez serwer.
- Odpowiedzi strumieniowe oraz jawne stany oczekiwania, błędu i ponowienia.
- Limity żądań, długości rozmowy, tokenów i wykonania agenta.
- Warstwa dostępu do modelu oddzielona od logiki domenowej, aby można było porównać inny model później.

## Kandydaci na pierwszy scenariusz

| Scenariusz | Wartość demonstracji | Status |
| --- | --- | --- |
| Pismo z urzędu: wyjaśnienie, termin, projekt odpowiedzi, potwierdzenie | Pokazuje rozumienie treści, źródła informacji i kontrolę wysyłki | Propozycja; nie została wybrana |
| Zgubiony portfel | Pokazuje sekwencję działań i rozróżnienie skutków operacji | Dostępny w prototypie referencyjnym; wybór otwarty |
| Przypomnienia i sprawy do załatwienia | Pokazuje proaktywne porządkowanie spraw | Kandydat na scenariusz uzupełniający |

Nie zakładamy automatycznie odtworzenia wszystkich 66 narzędzi prototypu przed pierwszym pokazem.

## Granice pierwszej wersji

- Brak potwierdzonych integracji z rejestrami państwowymi, bankami, e-Doręczeniami i płatnościami.
- Wynik demonstracyjny nie jest dowodem złożenia rzeczywistego wniosku, płatności ani zastrzeżenia dokumentu.
- Animacja „Face ID” z referencji nie może być przedstawiana jako działające uwierzytelnienie. Faktyczna biometria wymaga osobnego projektu i weryfikacji.
- Obsługa aparatu nie może deklarować OCR, dopóki nie zostanie wykonany i sprawdzony prawdziwy odczyt pliku lub zdjęcia.
- Zmiana modelu rozmowy nie zapewnia rozpoznawania mowy, syntezy mowy ani tłumaczenia.
- Publiczny prototyp bez logowania nadal wymaga izolacji sesji i ochrony płatnego API.

## Decyzje otwarte

| ID | Pytanie | Punkt rozstrzygnięcia |
| --- | --- | --- |
| O-01 | Jaki proces jest obowiązkowy w pierwszym pokazie? | Przed realizacją scenariuszy |
| O-03 | Jak backend Lightsail uwierzytelnia się do AgentCore? | Przed integracją chmurową |
| O-04 | Gdzie trwale przechowujemy sesje, sprawy i oczekujące akcje? | Przed pierwszym procesem ze zmianą stanu |
| O-05 | Jedna czy dwie instancje Lightsail, jaki pakiet i budżet? | Przed utworzeniem zasobów |
| O-06 | Jaka domena i kto zarządza DNS? | Przed podłączeniem HTTPS |
| O-07 | Czy głos, OCR i dodatkowe języki należą do pierwszego zakresu? | Po uruchomieniu bazowego procesu tekstowego |
| O-08 | Jak długo przechowujemy rozmowy, pliki i logi? | Przed publicznym udostępnieniem |

Rozważany DynamoDB jest propozycją magazynu stanu, nie uzgodnioną usługą. API Gateway i Lambda również nie zostały zamówione jako obowiązkowe komponenty.

## Kryteria gotowości demonstracji

1. Link HTTPS działa w prywatnym oknie przeglądarki bez konta uczestnika.
2. Wybrany proces można przejść od rozpoczęcia do wyniku oraz anulować przed wykonaniem akcji.
3. Dwa niezależne okna lub urządzenia nie współdzielą cudzej rozmowy ani stanu sprawy.
4. Model nie może sam potwierdzić ani wykonać oczekującej operacji domenowej.
5. Błąd modelu nie jest prezentowany jako pomyślne wykonanie działania.
6. Interfejs jasno oznacza dane i operacje demonstracyjne.
7. Limit kosztów, dostęp do API i zachowanie przy przeciążeniu są sprawdzone.
8. Wyniki testów rzeczywistego modelu i pełnej ścieżki przez load balancer są zapisane przed uznaniem wdrożenia za gotowe.

## Stan realizacji

W tym repozytorium przygotowano dokumentację, strukturę katalogów, `.gitignore` i szablony env. Lokalnie utworzono ignorowane pliki env oraz certyfikat DEV/QA i klucz. Nie utworzono kodu aplikacji Next.js, konfiguracji Terraform, Dockerfile, Compose, zasobów Lightsail, load balancera ani agenta w AgentCore. Dostęp do modelu na konkretnym koncie AWS pozostaje niezweryfikowany.

[Projekt](0100-project.pl.md) · [Architektura](0201-target-architecture.pl.md) · [Backlog](9999-backlog.pl.md)
