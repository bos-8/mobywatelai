---
brief: 'Uzgodniona struktura app i infra, dwie niezależne warstwy AWS oraz tryby DEV, QA i PROD ze wspólnym API Harness.'
tags: [repository, environments, terraform, docker, lightsail, harness]
---

# Struktura repozytorium i środowiska

## Zakres obecnego etapu

Aktualizacja: [Terraform agenta](0211-agent-terraform.pl.md) w `infra/aws/harness/` jest wdrożony, z osobnym stanem, tagami projektu i komendami lifecycle. Aktualny model to Qwen3 Next 80B A3B przez Mantle, a aplikacja korzysta z bezpośredniego OAuth/JWT. [Terraform hostingu](0213-lightsail-container.pl.md) obejmuje Container Service bez osobnego LB, prywatne ECR i wydania obrazu. Wcześniejsze fragmenty o samych placeholderach i Qwen3 32B są historyczne.

Utworzono aplikację Next.js w `app/`, dokumentację, szablony env i lokalne ignorowane kopie. Certyfikat w `infra/certs/` obsługuje launcher DEV HTTPS. Dockerfile Next.js standalone i lokalny QA przeszły testy. Wyniki publicznego wdrożenia opisuje runbook hostingu; Compose nie jest potrzebny do pojedynczego kontenera Container Service.

Nazwy katalogów i ścieżki env są ustalone. Next.js i launcher DEV odczytują część env aplikacji; kontrakty infrastruktury QA/PROD nie mają jeszcze swoich launcherów.

## Katalogi

```text
.
├── app/
│   ├── package.json
│   ├── scripts/dev.mjs
│   └── src/
│       ├── app/
│       ├── ui/
│       │   ├── basic/
│       │   ├── components/
│       │   └── layout/
│       ├── schema/
│       ├── i18n/
│       ├── config/
│       ├── cookies/
│       └── server/
├── infra/
│   ├── aws/
│   │   ├── harness/
│   │   │   └── main.tf, iam.tf, config/, tests/, manage.ps1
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
├── package.json
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
└── README.md
```

Drzewo pokazuje katalogi i znaczniki. Pliki `app/.env.example` oraz `infra/environments/{dev,qa,prod}/.env.<tryb>.example` także istnieją. Ich lokalne odpowiedniki bez `.example` są ignorowane; pełną mapę zawiera [konfiguracja środowiskowa](0204-environment-configuration.pl.md).

Szczegółowy podział `app/src/`, granice trzech warstw UI oraz mapowanie URL na pliki tłumaczeń opisuje [struktura kodu Next.js](0206-nextjs-source-structure.pl.md).

| Katalog | Docelowa odpowiedzialność | Czego nie obejmuje |
| --- | --- | --- |
| `app/` | Jedna aplikacja Next.js: WEB, SERVER, kontrakty i integracja serwerowa z API Harness | Definicji zasobów AWS |
| `infra/aws/harness/` | Warstwa 1: wykonany Terraform Harness, konfiguracja, rola, logi i osobny lokalny stan | Aplikacji, hostingu i obrazu Next.js |
| `infra/aws/lightsail/` | Warstwa 2: przyszły Container Service z własnym endpointem, dostarczenie obrazu, deploy i rollback | Osobnego Lightsail LB oraz tworzenia/usuwania wspólnego Harness przy wydaniu aplikacji |
| `infra/docker/` | Przyszły Dockerfile i wspólna konfiguracja kontenerowa używana w QA i PROD | Osobnej kopii kodu aplikacji dla każdego środowiska |
| `infra/certs/` | Lokalny certyfikat i klucz wspólne dla DEV/QA, kopia publicznego CA | Klucza prywatnego CA i materiałów TLS w Git lub obrazie |
| `infra/environments/dev/` | Kontrakt env lokalnego uruchomienia i HTTPS | Lokalnego modelu lub oddzielnego Harness |
| `infra/environments/qa/` | Kontrakt env lokalnego testu produkcyjnego obrazu | Automatycznie tworzonego środowiska QA w AWS |
| `infra/environments/prod/` | Kontrakt env uruchomienia obrazu na Lightsail | Sekretów zapisanych w repozytorium |

Pozostałe istniejące katalogi nie zostały przeniesione ani zmienione. Kopia referencyjna `../mobywatel-ai` pozostaje poza tą strukturą.

## Warstwa 1 — wspólny Harness

Warstwa `infra/aws/harness/` zarządza przez Terraform zasobem AgentCore Harness w `eu-central-1`, z modelem Qwen3 Next 80B A3B `qwen.qwen3-next-80b-a3b-instruct` przez Mantle. Działa niezależnie od budowania aplikacji Next.js i hostingu Lightsail. Polecenia i ograniczenia opisuje [lifecycle agenta](0211-agent-terraform.pl.md).

Zakres wykonanego rootu, którego wdrożenie na AWS pozostaje do sprawdzenia:

- Harness, instrukcje, dozwolone narzędzia i limity wykonania.
- Niezbędne role i uprawnienia oraz wybrany mechanizm dostępu do API.
- Jawne dane wyjściowe potrzebne aplikacji: identyfikator Harness, adres API, region i wybrany endpoint agenta.
- Własny stan Terraform i niezależne polecenia inicjalizacji, planowania oraz zastosowania zmian.

Terraform konfiguruje uwierzytelnienie OAuth/JWT oraz klienta Cognito M2M. Helper eksportuje ustawienia API i sekret klienta wyłącznie do ignorowanych env DEV/QA/PROD. Next.js wywołuje Harness bezpośrednio, bez adaptera Lambda i bez aktywnej sesji SSO podczas działania aplikacji. Hosting pozostaje niezależny od tej warstwy.

Ta warstwa jest wspólna dla DEV, QA i PROD. Zmiana konfiguracji Harness może wpłynąć na wszystkie tryby i wymaga sprawdzenia zgodności.

## Warstwa 2 — kontener i Lightsail

Warstwa `infra/aws/lightsail/` ma odpowiadać za docelowy hosting aplikacji i jej wydanie. Korzysta z istniejącego API warstwy 1 jako wejścia; nie powinna tworzyć drugiego Harness.

Przyszły przebieg wydania:

1. Zbudować obraz z `app/` przy użyciu jednej definicji z `infra/docker/`.
2. Uruchomić ten obraz lokalnie w QA i sprawdzić zachowanie kontenera.
3. Oznaczyć sprawdzony artefakt niezmiennym identyfikatorem.
4. Dostarczyć ten sam obraz na Lightsail i wstrzyknąć konfigurację PROD w czasie uruchomienia.
5. Sprawdzić aplikację przez endpoint HTTPS Container Service i jego wbudowane równoważenie ruchu.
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

DEV ma już `pnpm dev` z katalogu głównego i wariant `pnpm dev:http`. Root jest workspace'em obejmującym `app/`, z jednym wspólnym lockfile. Dostępne są też `pnpm build` i `pnpm start` oraz warianty `:web`, zgodnie z konwencją `modulon-poc`. Nie są to jeszcze QA Docker ani deploy PROD. Instrukcja: [szkielet Next.js](0205-nextjs-bootstrap.pl.md).

## Wspólne API, oddzielny kontekst

Wszystkie tryby mają korzystać z jednego adresu API, kontraktu, Harness i modelu w tym samym regionie. Konfigurację dostępu odczytuje wyłącznie backend Next.js. Frontend komunikuje się z własnym backendem aplikacji.

Ustawienia env: część aplikacyjna i DEV TLS jest już odczytywana; sesje, Harness oraz konfiguracja kontenerów pozostają do implementacji:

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

Launcher DEV przekazuje certyfikat i klucz do Next.js. Sprawdzono HTTPS i hostname DEV podczas testu; serwery testowe zatrzymano. Mapowanie nazw na adres lokalny i HTTPS kontenera QA pozostają do przygotowania. Nie zmieniono pliku hosts. Instrukcję materiałów TLS zawiera [lokalny TLS](0203-local-tls.pl.md).

## Kolejne kroki i źródła

Implementację i kryteria odbioru opisuje [backlog](9999-backlog.pl.md), w szczególności P0-03, P0-04, P0-05, P0-12 i P0-15.

- [Terraform: zasób AgentCore Harness](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/bedrockagentcore_harness) — punkt odniesienia dla przyszłej warstwy 1; wersję providera i schemat trzeba sprawdzić przy implementacji.
- [Next.js: CLI i HTTPS w development](https://nextjs.org/docs/app/api-reference/cli/next) — obsługa własnego certyfikatu serwera DEV.
- [mkcert](https://github.com/FiloSottile/mkcert) — lokalny CA, certyfikaty i magazyny zaufania.

[Architektura](0200-architecture.pl.md) · [Założenia](0101-assumptions.pl.md) · [Backlog](9999-backlog.pl.md)
