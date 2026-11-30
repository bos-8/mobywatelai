# mObywatel.ai

**Dwa projekty, jeden klikalny prototyp: mObywatel SOS i mBielki.**

Demonstrator zespołu **FeatureFromTheFuture**, przygotowany z myślą o mObywatel Challenge. Łączy kartę ratunkową z osobistym asystentem, który pomaga znaleźć funkcje aplikacji, zrozumieć dostępne dane i przygotować działanie do zatwierdzenia. Działa w przeglądarce bez logowania, na telefonie, tablecie i komputerze.

[Otwórz demo](https://mobywatelai-web.n4rnwvg1w5mgc.eu-central-1.cs.amazonlightsail.com/pl) · [mObywatel SOS](https://mobywatelai-web.n4rnwvg1w5mgc.eu-central-1.cs.amazonlightsail.com/pl/projects/sos) · [mBielki](https://mobywatelai-web.n4rnwvg1w5mgc.eu-central-1.cs.amazonlightsail.com/pl/projects/mbielki) · [Architektura i zespół](https://mobywatelai-web.n4rnwvg1w5mgc.eu-central-1.cs.amazonlightsail.com/pl/about)

| Wersja bazowa | Języki | Licencja | Hosting |
| --- | --- | --- | --- |
| **2.1.3** + data kompilacji | PL / EN / DE | [AGPL-3.0-only](LICENSE) | AWS Frankfurt |

## Dwa scenariusze

### mObywatel SOS - jeden kod, różny zakres informacji

Karta ratunkowa pomaga dotrzeć do kontaktu do bliskiej osoby i udostępnionych informacji zdrowotnych. Ten sam kod QR pokazuje inny zakres danych zależnie od roli czytającego:

- **Pacjentka** wyświetla kartę, także z symulowanego ekranu blokady.
- **Lekarka** odczytuje udostępnione pola karty, w tym choroby, alergie, leki, grupę krwi i kontakt. Braki danych są oznaczone.
- **Świadek zdarzenia** otrzymuje tylko wcześniej udostępniony kontakt do osoby bliskiej.

Pokaz obejmuje seniorkę z demencją, porównanie dostępu lekarki i obywatela oraz odczyt na dwóch urządzeniach. Można skanować aparatem, wczytać zdjęcie albo wpisać kod numeryczny. Docelowy rozwój obejmuje rejestrację pacjenta i przyjęcie do placówki medycznej. W prototypie role medyczne i systemowa blokada telefonu są symulowane, a dane są fikcyjne. Szczegóły: [QR, karta ratunkowa i zakres demonstracji](docs/0112-qr-emergency-bielik-tools.pl.md).

### mBielki - Osobisty Bielki

Rozmowa, wyszukiwanie funkcji i propozycje działań są dostępne w jednym miejscu. Asystent korzysta z kontekstu wybranego profilu i kontrolowanych narzędzi. Odpowiedzi pojawiają się stopniowo, a wybory i potwierdzenia mają klikalne przyciski.

- „Czy mam zastrzeżony PESEL?” - odczyt dostępnego statusu i przygotowanie kolejnego kroku.
- „Nie widzę dobrze tekstu” - propozycja wysokiego kontrastu z potwierdzeniem Tak/Nie.
- „Jest mi za ciemno” - zmiana motywu po zatwierdzeniu. Działa też propozycja zmiany języka.
- „Ile mam punktów karnych?” - odpowiedź oparta na danych kierowcy z wybranego profilu.
- „Przypomnij mi o ZUS” - przygotowanie przypomnienia zapisywanego lokalnie po akceptacji.
- Kolizja - pytania o rannych i bezpieczeństwo, następnie odpowiednia ścieżka, w tym mStłuczka.
- Zagrożenie na przejeździe kolejowym, awaria, zagrożenie na drodze lub podejrzenie oszustwa - prowadzenie rozmowy i przygotowanie informacji.

Strona mBielki opisuje **14 możliwości i 20 przykładów rozmów**. Operacje urzędowe i zgłoszenia pozostają podglądami lub szkicami na mockach. Prototyp nie wysyła ich do rejestrów, służb ani ubezpieczycieli. [Drzewa rozmów i scenariusze](docs/0113-llm-conversation-scenarios.pl.md).

## Architektura cloud - obecne wdrożenie

Aplikacja WEB i SERVER działa w jednym kontenerze **Next.js na Lightsail Container Service**. Backend wywołuje **AgentCore Harness** bezpośrednio przez OAuth/JWT. Model to obecnie **Qwen3 Next 80B A3B przez Bedrock Mantle**. Region infrastruktury: **Frankfurt, `eu-central-1`**.

```mermaid
flowchart LR
    browser["Telefon / przeglądarka<br/>PL / EN / DE"]:::client

    subgraph aws["AWS - Frankfurt / eu-central-1"]
        direction LR
        subgraph lightsail["Lightsail Container Service"]
            web["Next.js<br/>WEB + API / sesje w RAM"]:::web
            tools["Narzędzia backendu<br/>walidacja / zgody / wykonanie"]:::tools
            fixtures["Fikcyjne profile<br/>dokumenty / zdrowie / sprawy"]:::data
        end
        harness["AgentCore Harness<br/>pętla agenta"]:::agent
        model["Bedrock Mantle<br/>Qwen3 Next 80B A3B"]:::agent
        cognito["Amazon Cognito<br/>OAuth client credentials"]:::support
        registry["Amazon ECR<br/>obrazy kontenera"]:::support
        logs["CloudWatch<br/>logi agenta"]:::support
    end

    browser <-->|"HTTPS / streaming NDJSON"| web
    web <-->|"OAuth / JWT + wyniki narzędzi"| harness
    harness <-->|"model / tool calling"| model
    web <--> tools
    tools --> fixtures
    cognito -->|"token dostępu"| web
    registry -.->|"wdrożenie obrazu"| web
    harness -.->|"logi"| logs

    classDef client fill:#eff6ff,stroke:#2563eb,color:#172554
    classDef web fill:#fff7ed,stroke:#ea580c,color:#7c2d12
    classDef tools fill:#ecfdf5,stroke:#059669,color:#064e3b
    classDef data fill:#ecfeff,stroke:#0891b2,color:#164e63
    classDef agent fill:#f5f3ff,stroke:#7c3aed,color:#4c1d95
    classDef support fill:#f8fafc,stroke:#64748b,color:#0f172a
    style aws fill:#fffbeb,stroke:#d97706,color:#78350f
    style lightsail fill:#ffffff,stroke:#ea580c,color:#7c2d12
```

Narzędzia są wykonywane w backendzie Next.js. Harness otrzymuje ich wyniki w kolejnych krokach rozmowy. Linie przerywane pokazują wdrożenie obrazu i logowanie. Publiczny HTTPS i równoważenie ruchu zapewnia Container Service, bez osobnego Lightsail Load Balancera i mostu Lambda. URL usługi pozostaje stały przy aktualizacji deploymentu.

**Stan demonstratora:** dane 19 profili są fikcyjne, rozmowy i zgody znajdują się w RAM procesu, a własne przypomnienia i część preferencji są przechowywane lokalnie w przeglądarce. Jedna instancja kontenera jest celowa. Restart zeruje rozmowy, a większa skala wymaga wspólnego magazynu sesji. [Integracja LLM](docs/0212-llm-application-integration.pl.md) · [Hosting i aktualizacje](docs/0213-lightsail-container.pl.md).

### BIELIK PERUN READY - kierunek rozwoju

Docelowo planujemy polskie modele **Bielik**, infrastrukturę **PERUN**, serwery **MCP** i rzeczywiste źródła danych. Celem jest połączenie oszczędniejszego modelu z konkretnymi narzędziami oraz kontrolą dostępu. Zmiana modelu i jakość odpowiedzi wymagają testów, obecny prototyp używa Qwen.

Wariant **on-premise** zakłada lokalny backend, orkiestrację agenta, model udostępniany przez **vLLM na własnych GPU**, lokalne MCP, bazę danych, tożsamość i logi. To planowany wariant architektury. Edytowalne diagramy, z lokalnie osadzonymi grafikami: [PL](app/public/architecture/about-pl.drawio) · [EN](app/public/architecture/about-en.drawio) · [DE](app/public/architecture/about-de.drawio).

## Uruchomienie lokalne

Wymagania: **Node.js 26**, **pnpm 12.15.0**, a dla QA i wdrożeń także Docker z silnikiem Linux. Polecenia wykonuj z katalogu głównego repozytorium.

```powershell
pnpm install --frozen-lockfile
if (-not (Test-Path -LiteralPath app/.env)) {
    Copy-Item -LiteralPath app/.env.example -Destination app/.env
}
pnpm dev:http
```

HTTP: `http://localhost:3000`. Dla lokalnego HTTPS uruchom `pnpm dev`, po przygotowaniu certyfikatu mkcert i DNS/hosts dla `dev.mobywatelai.local`. Aparat na telefonie wymaga odpowiedniego bezpiecznego kontekstu, dlatego pokaz na drugim urządzeniu najlepiej otworzyć pod publicznym HTTPS. [Lokalny TLS](docs/0203-local-tls.pl.md).

Interfejs i profile działają lokalnie. Odpowiedzi modelu wymagają serwerowej konfiguracji wspólnego Harness. Jeżeli masz już jego właściwy lokalny stan Terraform, `pnpm infra:agent:env` wyeksportuje konfigurację OAuth do prywatnych env. Sekrety pozostają na serwerze. [Konfiguracja środowisk](docs/0204-environment-configuration.pl.md).

```powershell
pnpm test
pnpm check
pnpm build
pnpm start
```

`pnpm start` uruchamia lokalny build przez HTTP. Wariant QA buduje `pnpm qa:build`, a instrukcja uruchomienia kontenera jest w [runbooku Lightsail](docs/0213-lightsail-container.pl.md).

## Repozytorium i wdrożenie

```text
app/
  src/app/[locale]/        strony i widoki telefonu
  src/ui/                  basic / components / layout
  src/schema/              schematy i dane demonstracyjne
  src/i18n/{pl,en,de}/      common.json i słowniki według URL
  src/server/assistant/    kontekst, narzędzia, zgody i streaming
infra/
  aws/harness/             Terraform wspólnego agenta
  aws/lightsail/           Terraform hostingu, build i update
  docker/                  Dockerfile QA / PROD
  environments/            szablony env DEV / QA / PROD
  certs/                   prywatne lokalne certyfikaty
```

DEV, QA i PROD korzystają z tego samego API agenta, z osobnymi sesjami. Hosting i agent mają niezależne stany Terraform. Po zalogowaniu do własnego profilu SSO:

```powershell
$env:AWS_PROFILE = "TWOJ_PROFIL"
aws sso login --profile $env:AWS_PROFILE
pnpm infra:agent:plan
pnpm infra:agent:deploy
pnpm infra:agent:env
pnpm infra:web:plan
pnpm infra:web:deploy
# Kolejne wydanie aplikacji, z zachowaniem URL:
pnpm infra:web:update
```

Helpery sprawdzają konto i stan, a aktualizacja hostingu chroni usługę przed zastąpieniem. Obrazy w ECR mają niezmienne tagi. Lokalne env, certyfikaty, poświadczenia, stany i plany Terraform są ignorowane przez Git. [Terraform agenta](docs/0211-agent-terraform.pl.md) · [Terraform hostingu](docs/0213-lightsail-container.pl.md).

## Zespół FeatureFromTheFuture

| Osoba | Rola | Profile |
| --- | --- | --- |
| mgr inż. Kacper Boś | Architektura, cloud ops, doktorant Politechniki Opolskiej | [GitHub](https://github.com/bos-8) · [LinkedIn](https://www.linkedin.com/in/kacper-boss) |
| mgr inż. Jakub Mielcarek | AI, doktorant Politechniki Opolskiej | [GitHub](https://github.com/vGiacomov) · [LinkedIn](https://www.linkedin.com/in/mielcarekjakub/) |
| Natalia Balicka | Product Owner / Project Manager, studia inżynierskie Informatyka, Uniwersytet Śląski | [GitHub](https://github.com/balickanatalka) · [LinkedIn](https://www.linkedin.com/in/natalia-balicka) |

## Licencja i kod źródłowy

Kod projektu jest udostępniony na **GNU AGPLv3, wyłącznie wersja 3**, identyfikator **`AGPL-3.0-only`**. Pełny tekst: [LICENSE](LICENSE). Licencje i oznaczenia autorów materiałów zewnętrznych są zachowane w [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), w tym informacje o referencyjnym interfejsie i pobranych grafikach diagramów.

Stopka zawiera tekst AGPL oraz pobieranie kodu wdrożonej wersji. Podczas budowania kontenera powstaje `/source/mobywatelai-source.tar.gz`, zawierające źródła aplikacji, publiczne zasoby, konfigurację budowania, lockfile, Dockerfile i definicje narzędzi. Archiwum pomija prywatne env, certyfikaty, poświadczenia, stan Terraform, zależności i wygenerowany build. Link pojawia się, gdy plik jest dostępny. Wersja wyświetlana ma format `2.1.3+YYYYMMDD`, z datą kompilacji dopisywaną automatycznie.

## Dokumentacja

- [Mapa dokumentacji](docs/0000-overview.md)
- [Założenia i decyzje](docs/0101-assumptions.pl.md)
- [Architektura](docs/0200-architecture.pl.md)
- [Scenariusze rozmów i drzewa decyzji](docs/0113-llm-conversation-scenarios.pl.md)
- [QR ratunkowy i asystent z narzędziami](docs/0112-qr-emergency-bielik-tools.pl.md)
- [Nawigacja telefonu i dokumenty](docs/0208-phone-routing-document-details.pl.md)
- [Struktura kodu Next.js i i18n](docs/0206-nextjs-source-structure.pl.md)
- [Backlog i kryteria odbioru](docs/9999-backlog.pl.md)

To niezależny prototyp na fikcyjnych danych. Nie jest oficjalną aplikacją mObywatel ani usługą administracji publicznej. Rzeczywista identyfikacja medyczna, autoryzacja ról, integracje z placówkami i rejestrami oraz dostarczanie zgłoszeń pozostają do wdrożenia.
