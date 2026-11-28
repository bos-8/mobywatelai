---
brief: 'Lokalny certyfikat wildcard mobywatelai.local dla DEV i QA, ścieżki plików, zaufanie i reguły ignorowania.'
tags: [tls, certificates, mkcert, dev, qa, gitignore]
---

# Lokalny TLS dla DEV i QA

## Gotowy materiał certyfikatu

Wygenerowano certyfikat mkcert w dystrybucji Ubuntu WSL2, przy użyciu istniejącego lokalnego CA. Nie tworzono nowego CA ani nie instalowano go ponownie. Klucz prywatny CA pozostał w katalogu mkcert w WSL2.

Certyfikat jest wspólny dla DEV i QA i zawiera SAN:

- `*.mobywatelai.local`, w tym `dev.mobywatelai.local` i `qa.mobywatelai.local`;
- `mobywatelai.local`.

Nie obejmuje `localhost`, adresów IP ani nazw z dwoma poziomami przed domeną, takich jak `api.dev.mobywatelai.local`. Termin ważności odczytany z certyfikatu: **27 lutego 2029**.

| Plik względem katalogu repozytorium | Zawartość | Git |
| --- | --- | --- |
| `infra/certs/mobywatelai.local.pem` | Certyfikat serwera DEV/QA | Ignorowany |
| `infra/certs/mobywatelai.local-key.pem` | Prywatny klucz serwera DEV/QA | Ignorowany |
| `infra/certs/rootCA.pem` | Kopia wyłącznie publicznego certyfikatu lokalnego CA | Ignorowany |
| `infra/certs/.gitkeep` | Pusty znacznik katalogu | Do wersjonowania |

Po sklonowaniu repozytorium plików certyfikatu nie będzie. Należy wygenerować własne z własnego CA; nie dystrybuować prywatnych kluczy przez Git.

## Co sprawdzono

- Certyfikat i klucz pasują do siebie.
- OpenSSL potwierdził poprawność łańcucha i nazwy `dev.mobywatelai.local`.
- OpenSSL potwierdził poprawność łańcucha i nazwy `qa.mobywatelai.local`.
- Tymczasowy serwer testowy na loopback przeszedł weryfikowane połączenie TLS 1.3 i odpowiedź HTTP dla obu nazw, z użyciem wygenerowanej pary certyfikatu i klucza. Nie był to serwer aplikacji ani test routingu nazw przez DNS/hosts.
- Odczyt Windows poza sandboxem potwierdził CA w `CurrentUser\Root` i poprawny zaufany łańcuch nowego certyfikatu.
- Nie zmieniano magazynu zaufania Windows. Nie potwierdzano osobnego magazynu Firefox ani konfiguracji zaufania procesów Node.js lub kontenerów.
- `git check-ignore` potwierdza ignorowanie materiałów TLS; klucze i certyfikaty nie są śledzone.

Dodatkowo po inicjalizacji Next.js sprawdzono stronę i `/api/health` przez rzeczywisty launcher DEV HTTPS, z weryfikacją CA i nazwy `dev.mobywatelai.local`. Wyniki dotyczą obecnego komputera; proxy kontenera QA nadal nie istnieje. Szczegóły: [szkielet Next.js](0205-nextjs-bootstrap.pl.md).

## Co pozostaje do podłączenia

1. Zastosować i zweryfikować startowe porty z env: DEV 3000, proxy QA HTTPS 8443 i HTTP 8080.
2. Skierować nazwy DEV/QA na lokalny adres. Przy użyciu pliku hosts wymagane są konkretne nazwy, nie wpis wildcard. Nie zmieniono hosts w ramach generowania certyfikatu.
3. Z katalogu głównego uruchomić `pnpm dev`; launcher wskazuje certyfikat i klucz z env aplikacji.
4. W przyszłym QA zamontować je tylko do odczytu do komponentu kończącego TLS; nie kopiować do obrazu.
5. Sprawdzić połączenie przez przeglądarkę i właściwe nazwy. Jeżeli klient działa w Node.js lub kontenerze, osobno sprawdzić jego zaufanie do CA.

Przykładowe wpisy hosts dla aplikacji dostępnej na tym samym komputerze, do zastosowania dopiero przy konfiguracji uruchomienia:

```text
127.0.0.1 dev.mobywatelai.local qa.mobywatelai.local
```

## Ponowne wygenerowanie

Poniższe polecenia wykonuje się w terminalu WSL2 w katalogu głównym repozytorium. Zakładają dostępne mkcert i wybrane lokalne CA. Zastępują pliki certyfikatu i klucza, dlatego nie należy ich wykonywać podczas korzystania z dotychczasowej pary bez zaplanowania restartu serwera.

```sh
mkdir -p infra/certs
mkcert -cert-file infra/certs/mobywatelai.local.pem -key-file infra/certs/mobywatelai.local-key.pem '*.mobywatelai.local' mobywatelai.local
cp "$(mkcert -CAROOT)/rootCA.pem" infra/certs/rootCA.pem
```

Publiczny `rootCA.pem` jest przeznaczony do weryfikacji lub zaufania na urządzeniu testującym. Nigdy nie kopiować `rootCA-key.pem` do repozytorium lub obrazu. Inna maszyna może korzystać z innego CA i wymaga osobnego sprawdzenia zaufania.

## Ochrona przez Git

Rootowy `.gitignore` ignoruje zawartość `infra/certs/` z wyjątkiem `.gitkeep`, a także pliki PEM, klucze i archiwa PFX/P12 w pozostałych katalogach. Obejmuje również lokalne dotenv, dane generowane przez Next.js i lokalne pliki Terraform.

Bezpieczne przykłady `.env.example` i `.env.<tryb>.example` pozostają widoczne. Plik blokady wersji providerów `.terraform.lock.hcl` nie jest ignorowany. Ignorowanie nie jest ochroną przed ręcznym `git add -f`; należy sprawdzać zakres przyszłych commitów oraz kontekst budowania obrazu.

## Źródła

- [mkcert: użycie, wildcard, magazyny zaufania i klucz CA](https://github.com/FiloSottile/mkcert)
- [Next.js CLI: certyfikat HTTPS w development](https://nextjs.org/docs/app/api-reference/cli/next)

[Architektura](0200-architecture.pl.md) · [Struktura i środowiska](0202-repository-environments.pl.md) · [Backlog](9999-backlog.pl.md)
