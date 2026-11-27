---
brief: 'Uzgodniona struktura app i infra, dwie niezależne warstwy AWS oraz tryby DEV, QA i PROD ze wspólnym API Harness.'
tags: [repository, environments, terraform, docker, lightsail, harness]
---

# Struktura repozytorium i środowiska

## Zakres obecnego etapu

Utworzono katalogi z `.gitkeep`, dokumentację, `.gitignore` oraz szablony env i lokalne ignorowane kopie. Wygenerowano lokalny certyfikat DEV/QA w ignorowanym `infra/certs/`. Nie ma jeszcze kodu Next.js, Terraform, Dockerfile, Compose ani skryptów build/deploy. Nie uruchomiono zasobów AWS.

Poniższe nazwy katalogów i ścieżki env są ustalone. Same pliki env są kontraktem przygotowanym do przyszłej implementacji i nie tworzą jeszcze interfejsu uruchomieniowego.

## Katalogi

```text
.
├── app/
│   └── .gitkeep
├── infra/
│   ├── aws/
│   │   ├── harness/
│   │   │   └── .gitkeep
│   │   └── lightsail/
│   │       └── .gitkeep
│   ├── certs/
│   │   └── .gitkeep
│   ├── docker/
│   │   └── .gitkeep
│   └── environments/
│       ├── dev/
│       │   └── .gitkeep
│       ├── qa/
│       │   └── .gitkeep
│       └── prod/
│           └── .gitkeep
├── docs/
├── .gitignore
└── README.md
```

Drzewo pokazuje katalogi i znaczniki. Pliki `app/.env.example` oraz `infra/environments/{dev,qa,prod}/.env.<tryb>.example` także istnieją. Ich lokalne odpowiedniki bez `.example` są ignorowane; pełną mapę zawiera [konfiguracja środowiskowa](0204-environment-configuration.pl.md).

| Katalog | Docelowa odpowiedzialność | Czego nie obejmuje |
| --- | --- | --- |
| `app/` | Jedna aplikacja Next.js: WEB, SERVER, kontrakty i integracja serwerowa z API Harness | Definicji zasobów AWS |
| `infra/aws/harness/` | Warstwa 1: Terraform dla AgentCore Harness, jego konfiguracji i niezbędnych zasobów dostępu | Instancji aplikacji, load balancera i obrazu Next.js |
| `infra/aws/lightsail/` | Warstwa 2: Lightsail, load balancer, dostarczenie obrazu, deploy i rollback kontenera | Tworzenia lub usuwania wspólnego Harness przy wydaniu aplikacji |
| `infra/docker/` | Przyszły Dockerfile i wspólna konfiguracja kontenerowa używana w QA i PROD | Osobnej kopii kodu aplikacji dla każdego środowiska |
| `infra/certs/` | Lokalny certyfikat i klucz wspólne dla DEV/QA, kopia publicznego CA | Klucza prywatnego CA i materiałów TLS w Git lub obrazie |
| `infra/environments/dev/` | Kontrakt env lokalnego uruchomienia i HTTPS | Lokalnego modelu lub oddzielnego Harness |
| `infra/environments/qa/` | Kontrakt env lokalnego testu produkcyjnego obrazu | Automatycznie tworzonego środowiska QA w AWS |
| `infra/environments/prod/` | Kontrakt env uruchomienia obrazu na Lightsail | Sekretów zapisanych w repozytorium |

Pozostałe istniejące katalogi nie zostały przeniesione ani zmienione. Kopia referencyjna `../mobywatel-ai` pozostaje poza tą strukturą.

## Warstwa 1 — wspólny Harness

Warstwa `infra/aws/harness/` ma samodzielnie zarządzać przez Terraform zasobem AgentCore Harness w `eu-central-1`, z modelem Qwen3 32B `qwen.qwen3-32b-v1:0`. Powinna działać bez budowania aplikacji Next.js i bez tworzenia serwera Lightsail.

Zakres przyszłej implementacji:

- Harness, instrukcje, dozwolone narzędzia i limity wykonania.
- Niezbędne role i uprawnienia oraz wybrany mechanizm dostępu do API.
- Jawne dane wyjściowe potrzebne aplikacji: identyfikator Harness, adres API, region i wybrany endpoint agenta.
- Własny stan Terraform i niezależne polecenia inicjalizacji, planowania oraz zastosowania zmian.

Mechanizm uwierzytelnienia i ewentualny adapter API pozostają decyzją otwartą. Samo pojęcie „API Harness” nie zatwierdza dodatkowego API Gateway lub Lambda. Adres zostanie ustalony po implementacji i utworzeniu usługi; nie ma jeszcze działającego URL projektu.

Ta warstwa jest wspólna dla DEV, QA i PROD. Zmiana konfiguracji Harness może wpłynąć na wszystkie tryby i wymaga sprawdzenia zgodności.

## Warstwa 2 — kontener i Lightsail

Warstwa `infra/aws/lightsail/` ma odpowiadać za docelowy hosting aplikacji i jej wydanie. Korzysta z istniejącego API warstwy 1 jako wejścia; nie powinna tworzyć drugiego Harness.

Przyszły przebieg wydania:

1. Zbudować obraz z `app/` przy użyciu jednej definicji z `infra/docker/`.
2. Uruchomić ten obraz lokalnie w QA i sprawdzić zachowanie kontenera.
3. Oznaczyć sprawdzony artefakt niezmiennym identyfikatorem.
4. Dostarczyć ten sam obraz na Lightsail i wstrzyknąć konfigurację PROD w czasie uruchomienia.
5. Sprawdzić aplikację przez Lightsail Load Balancer i HTTPS.
6. Zachować możliwość powrotu do poprzedniego obrazu.

„Ten sam obraz” oznacza ten sam artefakt, a nie ponowny build z innego zestawu zależności. Docelowa architektura procesora QA i PROD musi być zgodna albo wymaga zdefiniowanego procesu testu obrazu wieloplatformowego. Sposób transportu obrazu i narzędzia deployu nie zostały jeszcze wybrane.

Docelowo ewentualne definicje Terraform dla hostingu Lightsail mają osobny stan od warstwy Harness. Build, restart, rollback lub usunięcie hostingu aplikacji nie mogą niejawnie modyfikować lub usuwać Harness. Szczegóły backendu i blokowania obu stanów wymagają decyzji przed pierwszym zastosowaniem Terraform.

Wybrany hosting oznacza kontener na instancji Lightsail za load balancerem Lightsail. Nie zmieniamy go domyślnie na osobny produkt Lightsail Container Service.

## DEV, QA i PROD

| Tryb | Miejsce działania aplikacji | Cel | API Harness | HTTPS |
| --- | --- | --- | --- | --- |
| DEV | Next.js bezpośrednio lokalnie, domyślnie port 3000 | Edycja kodu i szybkie testy | Wspólne API w AWS | Certyfikat dla `dev.mobywatelai.local` gotowy; serwer TLS do konfiguracji |
| QA | Kontener Docker z lokalnym proxy, domyślnie HTTPS 8443 | Build, start, zależności runtime i test obrazu | To samo API co DEV i PROD | Ten sam certyfikat dla `qa.mobywatelai.local`; terminacja TLS do konfiguracji |
| PROD | Kontener na instancji Lightsail | Publiczna demonstracja | To samo API co DEV i QA | Domena i certyfikat na Lightsail Load Balancer |

QA nie jest dodatkową warstwą AWS. Budowanie obrazu samo nie musi wywoływać Harness. Test integracyjny korzystający ze wspólnego API jest osobnym, płatnym wywołaniem do sprawdzenia przy implementacji.

Na tym etapie nie ma poleceń DEV/QA/PROD. Uruchamianie aplikacji, budowa obrazu i wdrażanie pozostają zadaniami backlogu.

## Wspólne API, oddzielny kontekst

Wszystkie tryby mają korzystać z jednego adresu API, kontraktu, Harness i modelu w tym samym regionie. Konfigurację dostępu odczytuje wyłącznie backend Next.js. Frontend komunikuje się z własnym backendem aplikacji.

Przygotowane ustawienia env; konsumujące je aplikacja i konfiguracja kontenerów nadal nie istnieją:

| Ustawienie | DEV | QA | PROD |
| --- | --- | --- | --- |
| Adres API Harness i identyfikator Harness | Wspólny | Ten sam | Ten sam |
| Region i model | `eu-central-1`, Qwen3 32B | Takie same | Takie same |
| Tryb aplikacji, np. `APP_ENV` | `dev` | `qa` | `prod` |
| Tryb procesu Next.js | Development | Production | Production |
| Pochodzenie aplikacji | `https://dev.mobywatelai.local:3000` | `https://qa.mobywatelai.local:8443` | Domena publiczna do uzupełnienia |
| Sesje i dane aplikacji | Własna przestrzeń DEV | Własna przestrzeń QA | Własna przestrzeń PROD |
| Poświadczenia | Bezpieczna konfiguracja serwera | Konfiguracja runtime kontenera | Konfiguracja runtime kontenera |

Wspólny endpoint nie oznacza wymogu używania identycznego sekretu. Ostateczny sposób autoryzacji można dobrać tak, aby poświadczenia dało się ograniczać i wycofywać osobno.

- Nie współdzielić identyfikatorów sesji, historii ani oczekujących potwierdzeń między trybami.
- Powiązać kontekst agenta z trybem i sesją aplikacji po stronie serwera.
- Nie pozwalać klientowi przełączyć się do cudzej sesji lub wybranego przez siebie środowiska.
- Oznaczać logi i zużycie trybem uruchomienia, bez zapisywania sekretów.
- Uwzględnić wspólny budżet i limity Harness: test DEV lub QA może zużyć zasoby potrzebne PROD.
- Jeżeli zostanie włączona pamięć długoterminowa agenta, przestrzeń użytkownika także musi uwzględniać tryb.

## Certyfikat HTTPS dla DEV i QA

Certyfikat wygenerowano mkcert w dystrybucji Ubuntu WSL2 z istniejącego CA. Obejmuje `*.mobywatelai.local` oraz `mobywatelai.local`, a więc nazwy DEV i QA. Nie obejmuje samego `localhost` ani adresów IP. Przeglądarka powinna docelowo otwierać właściwą nazwę hosta zamiast adresu IP.

Pliki znajdują się w `infra/certs/`, poza Git. Zweryfikowano zgodność klucza i certyfikatu, dopasowanie nazw DEV/QA oraz zaufanie Windows do istniejącego CA w magazynie bieżącego użytkownika. Początkowy odczyt w sandboxie nie potwierdził zaufania; właściwy odczyt poza sandboxem potwierdził je bez zmian w magazynie.

Do wykonania pozostają mapowanie nazw na adres lokalny oraz konfiguracja HTTPS Next.js i kontenera QA. Domyślne porty zapisano w env; trzeba je zweryfikować przy uruchomieniu. Nie zmieniono pliku hosts ani nie uruchomiono aplikacji. Instrukcję plików, odnowienia i pozostałych kroków zawiera [lokalny TLS](0203-local-tls.pl.md).

## Kolejne kroki i źródła

Implementację i kryteria odbioru opisuje [backlog](9999-backlog.pl.md), w szczególności P0-03, P0-04, P0-05, P0-12 i P0-15.

- [Terraform: zasób AgentCore Harness](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/bedrockagentcore_harness) — punkt odniesienia dla przyszłej warstwy 1; wersję providera i schemat trzeba sprawdzić przy implementacji.
- [Next.js: CLI i HTTPS w development](https://nextjs.org/docs/app/api-reference/cli/next) — obsługa własnego certyfikatu serwera DEV.
- [mkcert](https://github.com/FiloSottile/mkcert) — lokalny CA, certyfikaty i magazyny zaufania.

[Architektura](0200-architecture.pl.md) · [Założenia](0101-assumptions.pl.md) · [Backlog](9999-backlog.pl.md)
