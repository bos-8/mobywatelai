---
brief: 'Plan aplikacji Next.js na Lightsail z load balancerem oraz agentem AgentCore korzystającym z Qwen3 32B w Bedrock.'
tags: [architecture, nextjs, lightsail, agentcore, qwen]
---

# Docelowa architektura

## Status projektu

Poniższy opis określa architekturę docelową. Lokalnie działa szkielet Next.js i endpoint zdrowia; integracje domenowe oraz infrastruktura AWS pozostają do wykonania. Elementy wymagające wyboru są oznaczone jako propozycje lub decyzje otwarte.

Next.js znajduje się w `app/`, a `infra/` obejmuje miejsca na niezależną warstwę Harness/Terraform oraz warstwę kontenera i Lightsail. DEV, QA i PROD mają docelowo używać tego samego API Harness; QA jest lokalnym testem obrazu, a nie osobnym wdrożeniem AWS. Kanoniczny podział: [struktura i środowiska](0202-repository-environments.pl.md).

## Topologia

Komponenty regionalne mają być umieszczone we Frankfurcie (`eu-central-1`). Backend Next.js pośredniczy między przeglądarką a AgentCore. AgentCore korzysta z Qwen przez Bedrock; na Lightsail nie jest potrzebny serwer inferencji GPU.

```mermaid
flowchart TD
    browser["Przeglądarka"]
    lb["Lightsail Load Balancer · HTTPS"]
    app["Lightsail · Next.js WEB + SERVER"]
    agent["AgentCore · agent i narzędzia"]
    model["Bedrock · Qwen3 32B"]
    state["Magazyn stanu aplikacji · wybór otwarty"]

    browser --> lb
    lb --> app
    app -->|"API agenta"| agent
    agent -->|"Inferencja w regionie"| model
    app --> state
```

Diagram pokazuje ścieżkę rozmowy i właściciela stanu. Szczegółowy transport wywołań narzędzi AgentCore do logiki domenowej trzeba ustalić i sprawdzić osobno; strzałka API nie oznacza gotowej integracji narzędzi.

## Odpowiedzialności

| Komponent | Odpowiedzialność |
| --- | --- |
| Przeglądarka | Ekrany, formularze, karty, zgoda lub anulowanie, prezentacja postępu |
| Lightsail Load Balancer | Wejście HTTPS, certyfikat, kierowanie do zdrowych instancji |
| Next.js WEB | Interfejs React, obsługa błędów, dostępność i responsywność |
| Next.js SERVER | Sesja aplikacji, walidacja wejścia, limity, autoryzacja operacji, stan domenowy, pośrednictwo do AgentCore |
| AgentCore | Pętla agenta, instrukcje, wybór narzędzi i kontekst sesji agenta |
| Amazon Bedrock | Wywołanie modelu `qwen.qwen3-32b-v1:0` |
| Magazyn stanu | Rozmowy aplikacji, sprawy, oczekujące akcje, wyniki i ochrona przed powtórzeniem |

Pamięć agenta nie zastępuje rejestru potwierdzonych operacji aplikacji. LLM proponuje działanie; reguły serwera decydują, czy i kiedy może ono zostać wykonane.

## AgentCore i model

W bazowym demo wspólne dane person, dokumentów i przykładowych spraw oraz wyniki symulowanych operacji pochodzą ze stałych, wersjonowanych mocków. Rzeczywisty model generuje wypowiedzi i dobiera narzędzia w granicach scenariusza; nie tworzy faktów o obywatelu i nie zmienia źródłowego katalogu. Stany rozmów, zgód i wymian QR pozostają oddzielne. Dane statyczne mogą być plikami repozytorium, a trwałość stanu sesji jest osobną decyzją. Doprecyzowanie D-33: [sesje i wspólne mocki](0207-multi-session-qr.pl.md).

- Model bazowy: **Qwen3 32B**, identyfikator **`qwen.qwen3-32b-v1:0`**.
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

Sposób uwierzytelnienia Lightsail → AgentCore jest otwarty. Do oceny pozostaje obsługiwany przepływ OAuth/JWT albo pośrednik uwierzytelniający wywołania AWS. Nie zakładać automatycznie identycznego mechanizmu roli instancji jak w EC2. Nie tworzyć dodatkowego API Gateway lub Lambda bez uzasadnienia wybranego kontraktu.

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

Proponowany start to jedna instancja Linux z kontenerem Next.js i reverse proxy oraz load balancer Lightsail przed aplikacją. Pakiet instancji, system, port celu i metoda wdrażania wymagają wyboru po pomiarze pamięci i obciążenia.

- TLS na load balancerze, domena i DNS do ustalenia.
- Health check `/api/health` ma być szybki i niezależny od dostępności modelu.
- Sprawdzić przekazywanie informacji o HTTPS i adresie klienta przez proxy; nie ufać dowolnym nagłówkom z internetu.
- Sprawdzić bezpośrednią ekspozycję instancji, aby nie można było ominąć ochrony i limitów wejścia.
- Dla streamingu sprawdzić brak buforowania i zachowanie połączenia podczas długiego działania narzędzia; nie deklarować zgodności wyłącznie na podstawie działania lokalnego.
- Zapewnić restart aplikacji, dostęp do logów, identyfikator wdrożenia i powrót do poprzedniego obrazu.
- Jedna instancja z load balancerem nie daje odporności na awarię tej instancji.
- Dla odporności rozważyć dwie instancje w różnych strefach dostępności. Wymaga to wspólnego stanu i zgodności konfiguracji obu kopii aplikacji.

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
| [Qwen3 32B w Bedrock](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-qwen-qwen3-32b.html) | Model i dostępność w regionie Frankfurt; obsługę narzędzi | Uprawnienia i wydajność na koncie projektu |
| [Regiony AgentCore](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agentcore-regions.html) | Dostępność AgentCore Harness i Runtime we Frankfurcie | Utworzenie lub gotowość agenta projektu |
| [AgentCore Harness](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness.html) | Zarządzaną pętlę agenta i integrację modeli | Gotowy przepływ potwierdzania akcji domenowych tej aplikacji |
| [Load balancery Lightsail](https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-faq-load-balancers.html) | HTTPS, health check i rozdzielanie ruchu między instancje | Poprawność streamingu naszej aplikacji |
| [Samodzielny hosting Next.js](https://nextjs.org/docs/app/guides/self-hosting) | Hosting serwera i wymagania proxy dla streamingu | Gotowość docelowego obrazu i konfiguracji Lightsail |

Źródła sprawdzono podczas analizy w rozmowie. Przed wdrożeniem ponowić weryfikację zmiennych informacji. Nie sprawdzano bieżących zasobów konta AWS ani nie wykonano płatnej inferencji.

[Architektura](0200-architecture.pl.md) · [Założenia](0101-assumptions.pl.md) · [Backlog](9999-backlog.pl.md)
