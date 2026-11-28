---
brief: 'Działający szkielet Next.js w app: polecenia, env, DEV HTTPS, endpoint zdrowia i rzeczywiste wyniki sprawdzeń.'
tags: [nextjs, application, development, health, validation]
---

# Szkielet Next.js

## Zaimplementowany zakres

W `app/` utworzono Next.js **16.4.6**, React **19.3.1**, TypeScript **6.0.3** i ESLint **9.39.5**. Projekt używa pnpm **12.15.0** i Node.js **26.x**. Root jest workspace'em obejmującym `app/`, a wersje zależności utrzymuje jeden rootowy `pnpm-lock.yaml`. Wersje narzędzi dobrano do zgodnych zakresów zależności, bez wymuszania nieobsługiwanych peer dependencies.

- App Router ze stronami i głównym layoutem w `src/app/[locale]/`; serwerowe moduły w `src/server/`.
- Ekran startowy PL/EN/DE, publiczny navbar i footer w stylu `modulon-poc`, z działającymi dropdownami języka i przyciskami preferencji.
- `GET /api/health`, niezależny od Harness i płatnego modelu.
- Launcher DEV HTTPS korzystający z istniejącego env i certyfikatu; opcjonalny HTTP.
- Lint, kontrola typów, build produkcyjny i uruchomienie zbudowanej aplikacji.

Nie dodano sesji, procesów urzędowych, klienta Harness, Dockerfile, Terraform ani wdrożenia AWS. Nie wywołano modelu. Prywatny `app/.env` zachowano bez zmian.

## Najważniejsze pliki

| Ścieżka w app/ | Odpowiedzialność |
| --- | --- |
| `package.json` | Polecenia komponentu i bezpośrednie zależności; lockfile znajduje się w katalogu głównym repozytorium |
| `next.config.ts`, `tsconfig.json`, `eslint.config.mjs` | Konfiguracja frameworka, typów i lintowania |
| `scripts/dev.mjs` | Wczytanie env, walidacja portu, ścieżki TLS i uruchomienie Next.js |
| `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`, `src/app/globals.css` | Składanie ekranu PL/EN/DE, wspólnego navbaru, stopki i metadanych |
| `src/proxy.ts`, `src/i18n/{routing,navigation,request}.ts` | Prefiksy językowe, lokalizowane linki i język żądania odczytywany z URL |
| `src/ui/{basic,components,layout}/`, `src/schema/`, `src/i18n/` | Warstwy UI, kontrakty oraz wspólne i stronicowe słowniki; szczegóły w [strukturze kodu](0206-nextjs-source-structure.pl.md) |
| `src/app/api/health/route.ts` | Endpoint zdrowia |
| `src/server/application.ts` | Odczyt publicznej nazwy aplikacji wyłącznie w kodzie serwerowym |
| `AGENTS.md` | Instrukcja wygenerowana przez Next.js, wymagająca czytania dokumentacji zainstalowanej wersji |

## Uruchomienie z katalogu repozytorium

Rootowe `package.json` i `pnpm-workspace.yaml` wzorują się na `modulon-poc`: polecenia ogólne delegują do komponentów. Obecnie jedynym komponentem jest `@mobywatelai/app`, dlatego nie skopiowano poleceń nieistniejących baz, workerów ani usług.

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

Domyślny adres: `https://dev.mobywatelai.local:3000`. Nazwa musi lokalnie wskazywać `127.0.0.1`, a CA musi być zaufany przez klienta. Pliku hosts nie zmieniono automatycznie. Certyfikat nie obejmuje adresu `127.0.0.1` ani `localhost`, więc przy HTTPS należy otwierać właściwą nazwę domenową.

Wejście na `/` przekierowuje do `/pl`; dostępne są też `/en` i `/de`. API zdrowia pozostaje pod `/api/health`, bez prefiksu języka.

Launcher ustala katalog aplikacji na podstawie własnego pliku i korzysta z `@next/env`, zachowując kolejność ładowania env Next.js. Port pobiera z `PORT`, a ścieżki TLS rozwiązuje względem `app/`, zgodnie z `CERTS_DIR`, `TLS_CERT_PEM` i `TLS_CERT_KEY`. Brak certyfikatu zatrzymuje start HTTPS; nie generuje nowego CA i nie wyłącza weryfikacji certyfikatów.

DEV słucha na `0.0.0.0`, więc przyjmuje połączenia z localhost i innych urządzeń w sieci lokalnej. `allowedDevOrigins` obejmuje nazwę DEV, jawny loopback `127.0.0.1`/`[::1]` oraz aktualne adresy IPv4 interfejsów komputera, aby zasoby DEV i HMR działały także po wejściu przez IP. Nie używa globalnego wildcardu. Zmiana adresu sieciowego wymaga restartu DEV. Launcher nie uruchamia automatycznie usług AWS, Docker ani procesu integracji z Harness.

Użytkownik potwierdził dostęp HTTPS z telefonu w sieci lokalnej. Po dodaniu loopback sprawdzono rzeczywisty handshake HMR z Origin `127.0.0.1`: odpowiedź 101. Strona i skrypt JS zwróciły 200, podobnie jak nowe `/favicon.ico` i `/icon.svg`. Komunikat launchera wskazuje HTTPS jako działający wariant sieciowy z odpowiednim DNS i CA; HTTP jest opcjonalny.

Jawny wariant bez TLS:

```powershell
pnpm dev:http
```

Otwórz `http://localhost:3000`. Tryb HTTP nie korzysta z certyfikatu i nie zmienia pliku env.

### Telefon w sieci lokalnej

Zatrzymaj poprzedni serwer używający tego portu, uruchom `pnpm dev:http` i otwórz na telefonie adres `LAN URL` wypisany dla fizycznego interfejsu komputera. Telefon i komputer muszą być w tej samej sieci z komunikacją między urządzeniami. Nie wybieraj adresu wirtualnego interfejsu WSL/Hyper-V. Jeżeli Windows pyta o połączenia przychodzące Node.js, zezwól na dostęp w sieci prywatnej. Nie zmienia się automatycznie zapory ani konfiguracji routera.

Przy HTTPS telefon potrzebuje zaufania publicznemu certyfikatowi CA mkcert oraz rozwiązywania `dev.mobywatelai.local` na adres LAN komputera. Certyfikat `*.mobywatelai.local` nie obejmuje surowego adresu IP. Klucz prywatny CA pozostaje na komputerze; do podglądu przez HTTP nie potrzeba instalowania CA ani modyfikowania DNS.

## Kontrole i tryb produkcyjny aplikacji

```powershell
pnpm check
pnpm build
pnpm start
```

`check` wykonuje generowanie typów tras z kontrolą TypeScript oraz ESLint. `build` tworzy `app/.next/`, a `start` uruchamia gotowy build przez HTTP, domyślnie na porcie 3000. Przed `start` należy zatrzymać DEV korzystający z tego portu.

| Polecenie z root | Delegacja |
| --- | --- |
| `pnpm dev` | `dev:web` → skrypt DEV aplikacji |
| `pnpm dev:http` | Skrypt DEV aplikacji z `--http` |
| `pnpm build` | `build:web` → build aplikacji |
| `pnpm start` | `start:web` → uruchomienie gotowego builda |
| `pnpm dev:check:web` | Typecheck i lint aplikacji |
| `pnpm check` | Typecheck i lint aplikacji |

Filtr pnpm wybiera pakiet po nazwie i wykonuje jego skrypty z katalogu `app/`. Dzięki temu env i względne ścieżki certyfikatów zachowują dotychczasowego właściciela. Nie dodano rootowego env ani kopiowania sekretów. `pnpm install --frozen-lockfile` instaluje wspólny workspace; osobny lockfile w `app/` został przeniesiony bez zmiany przypiętego grafu zależności.

To lokalny runtime produkcyjny Next.js, nie kontener QA ani deploy na AWS. Obraz i sposób dostarczenia artefaktu do Lightsail pozostają zadaniem infrastruktury. Żadne polecenie nie wykonuje commita lub pusha.

## Kontrakt backendu

`GET /api/health` zwraca HTTP 200, nagłówek `Cache-Control: no-store` i JSON:

```json
{"status":"ok","service":"mobywatelai"}
```

Health check potwierdza działanie procesu HTTP, nie dostępność modelu czy gotowość procesów biznesowych. Nie ujawnia env, adresu Harness, tokenów ani zawartości certyfikatów. Nieobsługiwany POST zwraca 405.

Nazwa aplikacji jest odczytywana na serwerze w czasie żądania, a strona jest dynamiczna. Dzięki temu zmiana `APP_NAME` w runtime nie wymaga przebudowy obrazu. Pozostałe ustawienia sesji, cookies i Harness nadal są kontraktem do przyszłej implementacji.

Wyjątkiem są już obsługiwane cookies preferencji: języka, motywu i kontrastu. Ich nazwy i opcjonalny zakres są odczytywane z env; nie są to sesje logowania. Aktualny zakres layoutu, zależności i sprawdzeń przeglądarkowych opisuje [struktura kodu Next.js](0206-nextjs-source-structure.pl.md).

## Wykonane sprawdzenia

| Kontrola | Wynik |
| --- | --- |
| ESLint i kontrola typów | Przeszły |
| `next build` | Build produkcyjny zakończony poprawnie |
| Strona z `next start` | HTTP 200, polski dokument i nazwa podmieniona dopiero w runtime |
| Health w runtime produkcyjnym | HTTP 200, oczekiwany JSON, `no-store` |
| Nieobsługiwana metoda i nieznana strona | Oczekiwane 405 i 404 |
| Testowy prywatny token w środowisku procesu | Nie pojawił się w HTML ani odpowiedzi health |
| DEV HTTPS: strona i health | HTTP 200; poprawny certyfikat i nazwa `dev.mobywatelai.local`, weryfikacja CA włączona |
| Rootowy workspace | Instalacja `--frozen-lockfile`, `pnpm check` i `pnpm build` przeszły po przeniesieniu lockfile |
| Rootowe `pnpm dev` i `pnpm start` | Strona i health poprawne, odpowiednio przez zweryfikowane HTTPS i HTTP; procesy testowe zatrzymane |
| Prywatny env | Skrót pliku identyczny przed i po inicjalizacji |

Pierwsze testy runtime używały portów 3100 i 3101, a testy rootowego workspace kolejnych tymczasowych portów, bez modyfikacji pliku env lub hosts. Po zakończeniu zatrzymano własne procesy testowe i potwierdzono zamknięcie ich portów. Nie przeprowadzono odbioru w przeglądarce, QA Docker, testu AgentCore ani wdrożenia AWS.

## Źródła

- [Next.js: instalacja](https://nextjs.org/docs/app/getting-started/installation)
- [Next.js CLI: DEV, HTTPS i build](https://nextjs.org/docs/app/api-reference/cli/next)
- Dokumentacja zainstalowanego Next.js w `app/node_modules/next/dist/docs/`, użyta do sprawdzenia kontraktów tras, env i lintowania.

[Architektura](0200-architecture.pl.md) · [Konfiguracja env](0204-environment-configuration.pl.md) · [Lokalny TLS](0203-local-tls.pl.md) · [Backlog](9999-backlog.pl.md)
