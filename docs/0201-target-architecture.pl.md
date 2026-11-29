---
brief: 'Plan Next.js na Lightsail Container Service z agentem AgentCore Harness i Qwen3 Next 80B A3B przez Mantle.'
tags: [architecture, nextjs, lightsail, agentcore, qwen]
---

# Docelowa architektura

## Status projektu

Aktualny wybór użytkownika: **Lightsail Container Service bez osobnego load balancera** oraz **Qwen3 Next 80B A3B (MoE) przez Bedrock Mantle Chat Completions we Frankfurcie**. [Pierwszy root Terraform](0211-agent-terraform.pl.md) jest wdrożony; rzeczywista inferencja i narzędzia działają przez bezpośrednie OAuth/JWT. [Drugi root](0213-lightsail-container.pl.md) zarządza hostingiem i wydaniami obrazu. Szczegóły tych implementacji mają pierwszeństwo nad wcześniejszym opisem otwartych decyzji poniżej.

Poniższy opis określa architekturę docelową. Działa Next.js, endpoint zdrowia oraz integracja asystenta z wdrożonym Harness; obraz działa w lokalnym QA. Odczyty i karty akcji używają fixtures. Wyniki odbioru publicznego hostingu są w runbooku, a rzeczywiste integracje domenowe pozostają do wykonania. [Wdrożony zakres](0212-llm-application-integration.pl.md). Elementy wymagające wyboru są oznaczone jako propozycje lub decyzje otwarte.

Next.js znajduje się w `app/`, a `infra/` obejmuje miejsca na niezależną warstwę Harness/Terraform oraz warstwę kontenera i Lightsail. DEV, QA i PROD mają docelowo używać tego samego API Harness; QA jest lokalnym testem obrazu, a nie osobnym wdrożeniem AWS. Kanoniczny podział: [struktura i środowiska](0202-repository-environments.pl.md).

## Topologia

Komponenty regionalne mają być umieszczone we Frankfurcie (`eu-central-1`). Backend Next.js pośredniczy między przeglądarką a AgentCore. AgentCore korzysta z Qwen przez Bedrock; na Lightsail nie jest potrzebny serwer inferencji GPU.

```mermaid
flowchart TD
    browser["Przeglądarka"]
    lb["Container Service · endpoint HTTPS i wbudowany LB"]
    app["Lightsail Container Service · Next.js WEB + SERVER"]
    agent["AgentCore · agent i narzędzia"]
    model["Bedrock Mantle · Qwen3 Next 80B A3B"]
    state["Magazyn stanu aplikacji · wybór otwarty"]

    browser --> lb
    lb --> app
    app -->|"API agenta"| agent
    agent -->|"Inferencja w regionie"| model
    app --> state
```

Diagram pokazuje ścieżkę rozmowy i właściciela stanu. Transport narzędzi do Next.js jest już zaimplementowany przez inline handoff/toolResult i strumień SDK; opisuje go [integracja aplikacji](0212-llm-application-integration.pl.md). Współdzielony magazyn stanu wielu instancji pozostaje do wykonania.

## Odpowiedzialności

| Komponent | Odpowiedzialność |
| --- | --- |
| Przeglądarka | Ekrany, formularze, karty, zgoda lub anulowanie, prezentacja postępu |
| Endpoint Container Service | Wejście HTTPS i wbudowane kierowanie do zdrowych kontenerów; bez osobnego Lightsail LB |
| Next.js WEB | Interfejs React, obsługa błędów, dostępność i responsywność |
| Next.js SERVER | Sesja aplikacji, walidacja wejścia, limity, autoryzacja operacji, stan domenowy, pośrednictwo do AgentCore |
| AgentCore | Pętla agenta, instrukcje, wybór narzędzi i kontekst sesji agenta |
| Amazon Bedrock Mantle | Wywołanie modelu `qwen.qwen3-next-80b-a3b-instruct` przez Chat Completions |
| Magazyn stanu | Rozmowy aplikacji, sprawy, oczekujące akcje, wyniki i ochrona przed powtórzeniem |

Pamięć agenta nie zastępuje rejestru potwierdzonych operacji aplikacji. LLM proponuje działanie; reguły serwera decydują, czy i kiedy może ono zostać wykonane.

## AgentCore i model

W bazowym demo wspólne dane person, dokumentów i przykładowych spraw oraz wyniki symulowanych operacji pochodzą ze stałych, wersjonowanych mocków. Rzeczywisty model generuje wypowiedzi i dobiera narzędzia w granicach scenariusza; nie tworzy faktów o obywatelu i nie zmienia źródłowego katalogu. Stany rozmów, zgód i wymian QR pozostają oddzielne. Dane statyczne mogą być plikami repozytorium, a trwałość stanu sesji jest osobną decyzją. Doprecyzowanie D-33: [sesje i wspólne mocki](0207-multi-session-qr.pl.md).

- Model bazowy: **Qwen3 Next 80B A3B**, identyfikator Mantle **`qwen.qwen3-next-80b-a3b-instruct`**, `api_format=chat_completions`.
- Docelowy region wywołań: **`eu-central-1`**.
- Preferować inferencję w regionie, zgodnie z uzgodnieniem Frankfurt; nie włączać automatycznie routingu globalnego lub do innych regionów.
- Uzgodniony wariant bazowy to zarządzany AgentCore Harness, zarządzany przez Terraform w osobnej warstwie infrastruktury.
- Próba nadal musi potwierdzić obsługę narzędzi i zatrzymanie procesu na zgodę. Jeżeli Harness nie spełni wymagań, najpierw zapisać ograniczenie i uzgodnić zmianę wariantu; nie zastępować go automatycznie własnym Runtime.
- Nie utrzymywać dwóch niezależnych pętli decydujących o wykonaniu tej samej akcji w Next.js i AgentCore.
- Ustawić jawne limity iteracji, tokenów, czasu i długości kontekstu; wartości dobrać po pomiarze scenariusza.
- Oddzielnie sprawdzić dostęp modelu na koncie, uprawnienia, limity, wywołanie narzędzia i kontynuację rozmowy.

Instrukcja i wszystkie 66 narzędzi referencji zajmują razem około 41,7 tys. znaków przed historią. Nie jest to liczba tokenów. Dla wybranego scenariusza udostępniać tylko potrzebne narzędzia i kontrolować wzrost historii.

## Sesje i dostęp do API

Proponowany publiczny tryb demonstracyjny nie wymaga konta odwiedzającego. Backend nadal tworzy oddzielną sesję i wiąże ją z dozwoloną sesją AgentCore. Klient nie wybiera dowolnego identyfikatora cudzej sesji.

Next.js wywołuje AgentCore bezpośrednio przez OAuth/JWT. Cognito wydaje token na podstawie sekretu klienta M2M, przechowywanego wyłącznie na serwerze. DEV, QA i PROD używają tego samego kontraktu. Nie ma mostu Lambda, API Gateway ani wymagania roli instancji EC2. Token jest współdzielony i odświeżany w pamięci procesu. [Kontrakt integracji](0212-llm-application-integration.pl.md).

Poświadczenia i tokeny pozostają po stronie serwera, poza repozytorium i zmiennymi `NEXT_PUBLIC_*`. Limity muszą obejmować również bezpośrednie żądania HTTP omijające interfejs.

## Proponowany kontrakt aplikacji

Równoległe persony mają odrębne konteksty, również w kartach jednej przeglądarki. Identyfikator wzorca awatara nie identyfikuje rozmowy ani sesji AgentCore. Skan QR tworzy kontrolowaną wymianę ograniczonych danych między A i B, z zachowaniem ich własnych tożsamości i stanów. Nie łączy całych sesji. Proponowane kontrakty i kryteria odbioru: [równoległe sesje i QR](0207-multi-session-qr.pl.md).

Endpoint zdrowia już istnieje; pozostałe ścieżki pozostają planem:

| Ścieżka | Cel | Główna reguła |
| --- | --- | --- |
| `GET /api/health` | Szybki health check dla load balancera | Bez płatnego wywołania modelu i bez ujawniania konfiguracji |
| `POST /api/chat` | Wiadomość użytkownika i strumień zdarzeń | Backend odtwarza historię; klient nie dostarcza zaufanych wyników narzędzi |
| `POST /api/actions/:id/confirm` | Potwierdzenie przygotowanej operacji | Sprawdzenie sesji, zapisanych parametrów, terminu ważności i powtórzenia |
| `POST /api/actions/:id/cancel` | Anulowanie operacji | Brak wykonania skutku i zapis anulowania |

Nazwy zdarzeń i schematy TypeScript pozostają zadaniem implementacyjnym. Minimalnie rozróżnić tekst, postęp, kartę danych, oczekiwanie na zgodę, wynik i błąd. Nie przyjmować HTML modelu jako zaufanego kodu interfejsu.

## Potwierdzanie akcji

1. Agent proponuje nazwę narzędzia i argumenty.
2. Serwer waliduje je oraz reguły procesu i przygotowuje podgląd.
3. Serwer zapisuje niezmienną oczekującą akcję: identyfikator, sesję, typ, parametry, status i termin ważności.
4. Interfejs pokazuje odbiorcę, zakres danych i skutki działania.
5. Klient przesyła potwierdzenie identyfikatora; nie zastępuje zapisanych parametrów nowymi.
6. Serwer atomowo sprawdza uprawnienie i status, a następnie wykonuje operację najwyżej raz.
7. Wynik trafia do stanu aplikacji i jako wynik narzędzia do kontekstu agenta.

Anulowanie, wygaśnięcie, obca sesja i ponowione żądanie nie mogą uruchamiać operacji ponownie. Przed realnymi integracjami zewnętrznymi trzeba dopracować obsługę niejednoznacznego wyniku i idempotencję także u odbiorcy. W demonstracji operacje pozostają symulowane.

Transport narzędzi musi zachować tę granicę: automatyczne wywołanie narzędzia przez Harness nie może omijać karty i reguł potwierdzenia.

## Hosting Lightsail

Aktualny wariant to **Lightsail Container Service**, z kontenerem Next.js i publicznym endpointem HTTPS usługi. Nie dodawać osobnego Lightsail Load Balancera; nie może on kierować ruchu do Container Service. Warstwa `infra/aws/lightsail/` pozostaje do wykonania.

- Skonfigurować port aplikacji i szybki health check `/api/health`, niezależny od modelu.
- Zapewnić zmienne serwerowe bez sekretów w obrazie i bez `NEXT_PUBLIC_*` dla poświadczeń.
- Sprawdzić streaming przez publiczny HTTPS, zachowanie proxy i czasy długich operacji.
- Zapewnić rollback do wcześniejszego obrazu, logi i identyfikator wydania.
- Dobrać moc i liczbę węzłów po pomiarach; przy wielu kopiach aplikacji utrzymywać wspólne sesje, potwierdzenia i limiter.

Magazyn stanu pozostaje otwarty. DynamoDB jest kandydatem. Nie opierać trwałości spraw na pamięci procesu lub dysku kontenera. Dane i pliki wymagają polityki retencji i planu odtworzenia dobranego do wybranego magazynu.

## Wiedza, głos i OCR

Na pierwszy proces można wykorzystać ograniczony, sprawdzony zbiór wiedzy. Zachować adres źródła i informację o aktualizacji, a tekst pobranego dokumentu traktować jako dane, nie instrukcje dla narzędzi. Aktualizacja źródeł i brak wystarczającej wiedzy muszą mieć określone zachowanie.

Wybór miejsca wyszukiwania BM25 oraz sposobu udostępnienia wyników AgentCore pozostaje do rozstrzygnięcia. Nie zakłada się automatycznie zakupu wektorowej bazy danych lub usługi Knowledge Bases.

STT, TTS, OCR i tłumaczenia to osobne integracje. W pierwszej wersji tekstowej można je odłożyć. Nie wolno uznać ich za działające po samym uruchomieniu Qwen.

## Widoczność działania i koszty

- Wspólny identyfikator żądania między Next.js, wywołaniem agenta i wynikiem narzędzia.
- Pomiar czasu do pierwszej odpowiedzi, całkowitego czasu, błędów i użycia modelu.
- Logi techniczne z domyślną minimalizacją treści rozmów i danych; retencja do ustalenia.
- Limity żądań, tokenów i współbieżności egzekwowane przez backend, nie tylko przyciski UI.
- Budżet i alarmy AWS wspierają kontrolę kosztu, ale nie zastępują limitu wykonania w aplikacji.
- Kosztorys powinien obejmować Lightsail, load balancer, AgentCore, Bedrock i wybrane przechowywanie danych. Cen i rozmiaru instancji jeszcze nie zatwierdzono.

## Warunki odbioru integracji

1. Potwierdzony identyfikator konta i region oraz dostęp do docelowego modelu.
2. Rzeczywiste wywołanie przez API AgentCore i odpowiedź Qwen.
3. Narzędzie odczytowe, narzędzie przygotowania akcji, pauza na kartę i kontynuacja po zgodzie działają w jednej rozmowie.
4. Bezpośrednio spreparowana historia lub potwierdzenie nie uruchamiają obcej albo nieprzygotowanej operacji.
5. Anulowanie, powtórzenie i równoległe żądania mają przewidywalny wynik.
6. Streaming działa przez publiczny HTTPS, load balancer i reverse proxy również przy wolnej odpowiedzi narzędzia.
7. Błąd agenta, limit czasu i przekroczenie limitu ruchu nie dają fałszywego komunikatu sukcesu.
8. Restart aplikacji nie powoduje wykonania oczekującej akcji bez ponownego sprawdzenia stanu.

## Źródła i poziom weryfikacji

| Źródło | Co potwierdza | Czego nie potwierdza |
| --- | --- | --- |
| [Qwen3 Next 80B A3B w Bedrock](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-qwen-qwen3-next-80b-a3b.html) | MoE i dostęp we Frankfurcie przez Mantle, narzędzia po stronie klienta API | Uprawnienia i wydajność na koncie projektu |
| [Regiony AgentCore](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agentcore-regions.html) | Dostępność AgentCore Harness i Runtime we Frankfurcie | Utworzenie lub gotowość agenta projektu |
| [AgentCore Harness](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness.html) | Zarządzaną pętlę agenta i integrację modeli | Gotowy przepływ potwierdzania akcji domenowych tej aplikacji |
| [Lightsail Container Service](https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-faq-containers.html) | Własny endpoint HTTPS i load balancing, bez możliwości podpięcia osobnego Lightsail LB | Poprawność obrazu i streamingu naszej aplikacji |
| [Samodzielny hosting Next.js](https://nextjs.org/docs/app/guides/self-hosting) | Hosting serwera i wymagania proxy dla streamingu | Gotowość docelowego obrazu i konfiguracji Lightsail |

Źródła sprawdzono podczas analizy w rozmowie. Przed wdrożeniem ponowić weryfikację zmiennych informacji. Nie sprawdzano bieżących zasobów konta AWS ani nie wykonano płatnej inferencji.

[Architektura](0200-architecture.pl.md) · [Założenia](0101-assumptions.pl.md) · [Backlog](9999-backlog.pl.md)
