---
brief: 'Niezależny Terraform hostingu Lightsail: build, prywatny ECR, wdrożenie, aktualizacja i stały URL HTTPS.'
tags: [aws, lightsail, terraform, docker, deployment]
---

# Kontener Next.js na Lightsail

## Podział i konfiguracja

`infra/aws/lightsail/` ma osobny lokalny stan Terraform od `infra/aws/harness/`. Hosting tworzy Lightsail Container Service **Micro, 1 GB RAM, jedna instancja**, prywatne ECR, politykę pobierania i retencję obrazów. Wersja deploymentu powstaje po uploadzie obrazu. Nie ma osobnego load balancera ani mostu Lambda. Region: Frankfurt `eu-central-1`. Wszystkie tagowalne zasoby mają `Project=mobywatelai`, `Layer=web`, `Environment=prod`, `ManagedBy=Terraform`. Polityki bez obsługi tagów są przypisane do repozytorium i zapisane w stanie.

Jedna instancja jest celowa: rozmowy i zgody pozostają w pamięci procesu. Restart lub aktualizacja zerują rozmowy, a zwiększenie skali wymaga wspólnego magazynu. To wdrożenie demonstratora, bez gwarancji ciągłości sesji i wysokiej dostępności.

Next.js wywołuje wspólny Harness bezpośrednio przez OAuth/JWT. Hosting czyta konfigurację z lokalnego stanu agenta, a sekret podaje dopiero przy uruchomieniu kontenera. Nie kopiuje profilu SSO, `.env`, certyfikatów ani stanu Terraform do obrazu. Stan i zapisane plany hostingu zawierają sekret; są ignorowane przez Git i wymagają ochrony. [Kontrakt AI](0212-llm-application-integration.pl.md).

## Polecenia

Wymagane są Docker Desktop z silnikiem Linux, AWS CLI, Terraform i istniejący stan wdrożonego agenta OAuth. Z katalogu głównego:

```powershell
aws sso login --profile bosit
pnpm infra:web:plan -Profile bosit
pnpm infra:web:deploy -Profile bosit
pnpm infra:web:update -Profile bosit
pnpm infra:web:status -Profile bosit
# Usuwa hosting i obrazy ECR tej warstwy; nie usuwa agenta.
pnpm infra:web:destroy -Profile bosit
```

`deploy` i `update` sprawdzają profil, konto, stan i silnik Docker. Pierwsze apply przygotowuje usługę i ECR, następnie helper buduje obraz i wysyła go z unikalnym, niezmiennym tagiem. Token ECR jest przekazywany przez tymczasowy plik konfiguracji Docker, bez używania globalnego magazynu poświadczeń Windows i bez wypisywania tokenu. Plik i katalog są usuwane po uploadzie, także przy błędzie. Kolejny plan wdraża wersję kontenera; helper czeka na publiczny `/api/health` i wypisuje URL. Domyślnie pokazuje plan i wymaga `yes`; jawne `-AutoApprove` jest przeznaczone do wcześniej zatwierdzonej automatyzacji.

Tag i digest są zapisane w ignorowanym `release.auto.tfvars.json`. Dzięki temu kolejne apply nie usuwa deploymentu ani nie wraca do pustej usługi. Deploy/update odrzucają usuwanie lub zastępowanie infrastruktury. Jedyny wyjątek to wymiana wersji deploymentu w tej samej usłudze: provider 6.74 tworzy nową wersję, a usunięcie starego zasobu jest operacją tylko na stanie Terraform. `create_before_destroy` czeka na utworzenie nowej wersji; sam Container Service pozostaje. [Kod przypiętego providera](https://github.com/hashicorp/terraform-provider-aws/blob/v6.74.0/internal/service/lightsail/container_service_deployment_version.go). `destroy` usuwa także wszystkie obrazy prywatnego repozytorium; nie służy do aktualizacji aplikacji. Hosting usuwać przed warstwą agenta, której stan dostarcza konfigurację OAuth.

## Stały adres i aktualizacje

Output `hosting.url` jest adresem HTTPS usługi Lightsail. Nowa wersja obrazu aktualizuje deployment istniejącej usługi, więc zachowuje jej URL. Usunięcie i ponowne utworzenie usługi nie gwarantuje tego samego adresu. ECR blokuje nadpisywanie tagów; każdy upload dostaje nowy tag, a digest jest zapisywany do kontroli artefaktu.

Retencja zachowuje pięć najnowszych obrazów. Przed ręcznym rollbackiem upewnić się, że wybrany tag nadal istnieje w ECR, a następnie ustawić jego tag i digest w lokalnym pliku wydania i przejrzeć plan. Nie używać `destroy` do rollbacku.

## DEV i QA

DEV nadal uruchamia `pnpm dev` z głównego katalogu, przez lokalne HTTPS. Po eksporcie OAuth nie wymaga aktywnego SSO. Lokalny obraz QA buduje:

```powershell
pnpm qa:build
docker run --rm --name mobywatelai-qa -p 127.0.0.1:3015:3000 --env-file app/.env -e NODE_ENV=production -e PORT=3000 mobywatelai-web:qa
```

QA jest dostępne pod `http://127.0.0.1:3015`. Ten wariant służy testowi kontenera na komputerze; zdalny aparat telefonu wymaga HTTPS. OAuth trafia do środowiska uruchomieniowego, a nie do obrazu. Dockerfile używa Next.js standalone, kopiuje statyczne pliki i publiczne grafiki oraz uruchamia proces jako użytkownik `node`.

## Koszty i granice

Micro kosztuje bazowo **10 USD/mies. za jedną instancję**, dodatkowo płatne są ECR, wydawanie tokenów Cognito oraz AgentCore/model według użycia. Publiczny HTTPS i równoważenie są częścią Container Service; nie powstają ALB, NAT Gateway ani ECS. [Cennik Lightsail](https://aws.amazon.com/lightsail/pricing/), [Cognito M2M](https://aws.amazon.com/cognito/pricing/), [prywatne ECR w Lightsail](https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-container-service-ecr-private-repo-access.html).

Health check potwierdza działanie Next.js, nie gotowość modelu. Streaming i cykl narzędzi wymagają osobnego testu z rzeczywistym Harness. Timeouty i limit równoległości nadal obowiązują; heartbeat nie wydłuża limitu modelu ani całego żądania.

## Wykonany odbiór

Pierwszy apply hostingu utworzył Container Service, repozytorium ECR i dwie przypisane polityki. Po uploadzie obrazu drugi apply utworzył deployment v1. Publiczne `/api/health` i `/pl` zwróciły HTTP 200, a AWS potwierdził `RUNNING` / `ACTIVE`. Adres usługi:

<https://mobywatelai-web.n4rnwvg1w5mgc.eu-central-1.cs.amazonlightsail.com/>

Edge, z normalną weryfikacją publicznego certyfikatu, potwierdził 33 przyrosty tekstu w trakcie rzeczywistego generowania przez około 3,9 s. To odczyt całej ścieżki przeglądarka → Lightsail → Next.js → OAuth/Harness, bez sztucznego odtwarzania gotowej odpowiedzi. Osobny test HTTP sprawdził cookie PROD z `Secure`, `HttpOnly`, `SameSite=Strict`, odrzucenie obcego Origin oraz reset NDJSON i `no-transform`, bez wywołania modelu.

Rzeczywiste `update` wdrożyło v2 i zachowało dokładnie ten sam URL. AWS potwierdził `RUNNING`, deployment v2 `ACTIVE`, a publiczny health check przeszedł. Po aktualizacji Edge ponownie potwierdził streaming: 30 przyrostów przez około 3,9 s. Końcowe plany obu Terraformów zwróciły **No changes**. Plany wykonywać kolejno: hosting odczytuje lokalny stan agenta, więc równoległy zapis/odczyt plików stanu może być blokowany przez Windows.

Lokalny kontener utworzony wyłącznie do weryfikacji QA został zatrzymany i usunięty; zachowano zbudowany obraz. Tymczasowe katalogi tokenu ECR zostały usunięte. Działający DEV użytkownika pozostał aktywny.

Przeszło siedem testów zabezpieczeń helpera, obejmujących niezgodne konto, brak stanu, blokadę usuwania usługi i dopuszczenie wyłącznie wymiany wersji w tej samej usłudze. Upload korzysta z tymczasowego pliku autoryzacji ECR; nie zmienia globalnego magazynu Docker/Windows. Nie wykonano destroy, ręcznego rollbacku, odtwarzania po utracie stanu ani testu dużego obciążenia.

[Architektura](0200-architecture.pl.md) · [Env](0204-environment-configuration.pl.md) · [Terraform agenta](0211-agent-terraform.pl.md)
