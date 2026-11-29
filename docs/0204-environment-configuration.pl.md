---
brief: 'Dostosowane env i env.example w stylu modulon-poc: źródła konfiguracji, komentarze, TLS, runtime i wspólne API Harness.'
tags: [configuration, env, runtime, dev, qa, prod]
---

# Konfiguracja środowiskowa

## Pochodzenie i status

Wzorzec odczytano z szablonów repozytorium `modulon-poc`, commit `d9fda41`: `apps/web/.env.example`, `infra/local/.env.dev.example` i `infra/local/.env.qa.example`. Pliki były dostępne w obiekcie Git HEAD, choć nie były zmaterializowane w odczytanym katalogu roboczym. Nie zmieniono repozytorium źródłowego i nie importowano jego prywatnych plików env.

Zachowano układ sekcji `# ===[GENERAL]...`, podsekcji `# ---[RUNTIME]...`, angielskie komentarze, nagłówki `@file` i `@warning`, nazwy ogólne oraz znacznik `# <<< [!]` przy polach wymagających uzupełnienia. Wartości hostów, cookies, certyfikatów i nazw projektu dostosowano do mObywatel.ai.

Przeniesiono potrzebne części GENERAL, UI PREFERENCES, TLS/SSL, APPLICATION, LOGGING, PROXY, WEB - NEXT.JS i LIMITS. Dodano HARNESS / AGENTCORE oraz SESSION ISOLATION. Konfiguracja PostgreSQL, Keycloak, S3, kolejek i workerów pozostaje poza zakresem tej aplikacji, dopóki nie zostaną wybrane jako jej rzeczywiste zależności.

Next.js i launcher DEV już istnieją: odczytują nazwę aplikacji oraz port i ścieżki TLS. Pozostałe pola są kontraktem do przyszłej implementacji. Nie istnieje jeszcze Compose ani limity proxy. Klient Harness, sesje rozmów i lokalne limity API są już zaimplementowane: [integracja aplikacji](0212-llm-application-integration.pl.md). Stan i polecenia opisuje [szkielet Next.js](0205-nextjs-bootstrap.pl.md).

## Pliki i właściciele

| Konsument | Szablon do wersjonowania | Prywatna kopia lokalna |
| --- | --- | --- |
| Next.js DEV, backend i integracja Harness | `app/.env.example` | `app/.env` |
| Launcher DEV i ścieżki lokalnego TLS | `infra/environments/dev/.env.dev.example` | `infra/environments/dev/.env.dev` |
| Lokalny release Web/proxy w QA | `infra/environments/qa/.env.qa.example` | `infra/environments/qa/.env.qa` |
| Wydanie kontenera Web/proxy na Lightsail | `infra/environments/prod/.env.prod.example` | `infra/environments/prod/.env.prod` |

Utworzono wszystkie cztery szablony oraz cztery prywatne kopie. Nie było wcześniejszych docelowych env do nadpisania. Kopie mają własne poprawne nagłówki `@file`, a początkowe wartości odpowiadają szablonom. Sekrety i brakujące dane dostępu pozostają puste.

Nie ma rootowego pliku zbierającego wszystkie środowiska. DEV Web odczytuje własny `app/.env`. QA i PROD mają otrzymywać wybrane wartości z własnego pliku środowiska w czasie uruchomienia, bez montowania `app/.env` z DEV.

## Nazwy i mapowanie

| Nazwy | Znaczenie i reguła |
| --- | --- |
| `ENV_MODE` | Tryb launchera/warstwy infrastruktury: `dev`, `qa`, `prod` |
| `APP_ENV` | Tryb backendu aplikacji; musi odpowiadać środowisku |
| `NODE_ENV` | `development` dla hostowego DEV; `production` dla QA/PROD |
| `APP_NAME`, `APP_COMPANY_NAME` | Nazwa aplikacji i opcjonalna organizacja |
| `APP_PUBLIC_URL`, `APP_HOST`, `WEB_HOST` | Kanoniczny origin oraz nazwy hostów; nie adres API Harness |
| `PORT` | Port Next.js w `app/.env` |
| `WEB_PORT`, `WEB_UPSTREAM` | Port/usługa Web po stronie przyszłego launchera i proxy |
| `STACK_NAME`, `INSTANCE_INDEX` | Tożsamość lokalnego stosu i indeks instancji; nie identyfikator Harness |
| `CERTS_DIR`, `TLS_CERT_PEM`, `TLS_CERT_KEY`, `TLS_CA_PEM` | Lokalizacja i nazwy lokalnych plików TLS |
| `WEB_IMAGE` | Obraz Web, lokalny tag w QA; dokładna zaakceptowana tożsamość w PROD |
| `WEB_*_COOKIE_NAME` | Ustawienia cookies Web przeznaczone do jawnego mapowania kontenera |
| `SESSION_NAMESPACE`, `SESSION_COOKIE_NAME` | Oddzielny kontekst sesji aplikacji w każdym trybie |
| `CONTAINER_LOG_*`, `PROXY_*`, `WEB_*_LIMIT` | Początkowe parametry kontenerów i proxy do sprawdzenia przy implementacji |

Przyszły Compose ma mapować `WEB_APP_NAME` na `APP_NAME`, `WEB_APP_COMPANY_NAME` na `APP_COMPANY_NAME`, `WEB_PORT` na `PORT` oraz `WEB_LANGUAGE_COOKIE_NAME`, `WEB_THEME_COOKIE_NAME`, `WEB_CONTRAST_COOKIE_NAME` na odpowiednie nazwy bez prefiksu `WEB_`. `APP_ENV`, `NODE_ENV`, sesje oraz ustawienia Harness mają być przekazywane jawnie. Nie wstrzykiwać do kontenera całego pliku infrastruktury automatycznie.

Parametry obrazu Node i Nginx zachowują wersje z odczytanego źródła. Ich dostępność i zgodność trzeba zweryfikować przed pierwszym buildem; nie pobierano obrazów. Limity CPU/pamięci, ruchu i timeouty są wartościami startowymi, nie wynikiem testu obciążeniowego.

## DEV i QA: TLS oraz porty

| Tryb | Origin w szablonie | Runtime |
| --- | --- | --- |
| DEV | `https://dev.mobywatelai.local:3000` | Hostowy Next.js na porcie 3000, certyfikat podłączany przez gotowy launcher DEV |
| QA | `https://qa.mobywatelai.local:8443` | Lokalny proxy HTTPS 8443 i HTTP 8080; Web wewnętrznie `web:3000` |
| PROD | Wymaga ustawienia prawdziwego origin HTTPS | Publiczny TLS na load balancerze Lightsail; proxy HTTP za nim |

Ścieżkę `CERTS_DIR` rozwiązywać względem pliku właściciela: `../infra/certs` z `app/` i `../../certs` z `infra/environments/dev/` lub `qa/`. Oba warianty prowadzą do tego samego `infra/certs/`. Nie uzależniać ścieżki od aktualnego katalogu powłoki.

Sam env nie zmienia protokołu serwera Next.js. Gotowy launcher DEV przekazuje opcje HTTPS i ścieżki certyfikatu/klucza. QA będzie musiało zamontować pliki tylko do odczytu do proxy. PROD nie otrzymuje lokalnego certyfikatu ani CA. Mapowanie DNS/hosts pozostaje do wykonania.

## Wspólny Harness

W `app/.env` i zestawach QA/PROD przygotowano ten sam serwerowy kontrakt:

- `AWS_REGION=eu-central-1`;
- `HARNESS_API_URL` i `HARNESS_ARN` — w prywatnych plikach uzupełnione z Terraform, w szablonach puste;
- `HARNESS_ENDPOINT_NAME=DEFAULT`;
- `HARNESS_MODEL_ID=qwen.qwen3-next-80b-a3b-instruct`;
- `HARNESS_AUTH_MODE=oauth` oraz `HARNESS_OAUTH_TOKEN_URL`, `HARNESS_OAUTH_CLIENT_ID`, `HARNESS_OAUTH_CLIENT_SECRET`, `HARNESS_OAUTH_SCOPE=mobywatelai/invoke` — sekret klienta i token JWT są używane wyłącznie przez serwer Next.js;
- `AWS_PROFILE` — pusty w aplikacji OAuth; SSO jest potrzebne do administracji Terraform, nie do rozmowy z asystentem;
- `HARNESS_TIMEOUT_SECONDS=120` — startowy timeout klienta do zmierzenia z realnym modelem i narzędziami.

DEV pobiera te ustawienia z env aplikacji, a nie z pliku infrastruktury DEV. Po utworzeniu Harness adres, ARN, endpoint, region i model muszą wskazywać tę samą usługę we wszystkich trzech trybach. Tożsamość sesji pozostaje oddzielna.

Nie skopiowano endpointu ani sekretu innego projektu. `pnpm infra:agent:env` pobiera bieżące outputy własnego Terraform i uzupełnia prywatne env DEV/QA/PROD, zachowując pozostałe ustawienia. Nie wypisuje sekretu. Ten sam eksport wykonują helpery `deploy` i `update`. Aplikacja używa bezpośredniego OAuth/JWT, bez mostu Lambda, kluczy IAM i zmiennych `NEXT_PUBLIC_*` dla API modelu.

## Pola wymagające uzupełnienia

- Na innym stanowisku: prywatna konfiguracja OAuth ze stanu wspólnego Harness; SSO jest potrzebne jedynie do zarządzania infrastrukturą.
- Dla lokalnego kontenera: podać prywatny env przy starcie, np. `--env-file app/.env`. Terraform Lightsail dostarcza te same ustawienia jako środowisko uruchomieniowe.
- W PROD: `APP_HOST`, `WEB_HOST`, `APP_PUBLIC_URL` oraz `WEB_IMAGE` wskazujący artefakt zaakceptowany w QA.
- Opcjonalnie: nazwa organizacji i zmierzone ustawienia limitów.

Puste wartości są celowe. Pliki nie oznaczają gotowości do połączenia z AWS lub publicznego deployu. Przyszła walidacja ma zgłosić brak wymaganych danych bez wypisywania sekretów.

## Ochrona i aktualizacja

`.gitignore` zachowuje szablony, a ignoruje prywatne odpowiedniki. `.dockerignore` dodatkowo wyklucza env, certyfikaty, profile AWS, stan Terraform, zależności i wynik lokalnego Next.js z kontekstu budowania. Sekret jest podawany dopiero przy starcie; stan Terraform i dostęp administracyjny do konfiguracji kontenera wymagają ochrony.

Eksport env aktualizuje wyłącznie klucze połączenia z Harness, bez resetowania innych wartości użytkownika. Przed zapisem sprawdza ignorowanie docelowego pliku przez Git. Aplikacja odczytuje env przez Next.js, a launcher przez `@next/env`. Klient waliduje ARN, region, endpoint, model, timeout, nazwy sesji oraz endpoint i parametry OAuth. Token jest współdzielony w pamięci i odświeżany przed wygaśnięciem. Walidacja pozostałych ustawień domenowych pozostaje do implementacji.

## Wykonana walidacja

Wbudowany parser dotenv dostępnego Node.js poprawnie odczytał wszystkie osiem plików. Sprawdzono unikalność nazw, zgodność początkowych wartości każdej pary, prawidłowe nagłówki oraz widoczność szablonów i ignorowanie prywatnych plików przez Git.

Sprawdzono też wspólne ustawienia Harness i puste pola dostępu, różne nazwy sesji, zgodność URL z portami, tryby DEV/QA/PROD i istnienie wszystkich wskazanych plików TLS. To kontrola kontraktów konfiguracji, nie test uruchomionej aplikacji, obrazów lub API AWS.

[Architektura](0200-architecture.pl.md) · [Struktura i środowiska](0202-repository-environments.pl.md) · [Lokalny TLS](0203-local-tls.pl.md) · [Backlog](9999-backlog.pl.md)
