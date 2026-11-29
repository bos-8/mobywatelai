---
brief: 'Samodzielny Terraform agenta we Frankfurcie: wdrożenie, aktualizacja, usuwanie, tagi, IAM i granice weryfikacji.'
tags: [terraform, agentcore, harness, qwen, aws, lifecycle]
---

# Terraform agenta — Frankfurt

## Zakres i stan

Kod jest w `infra/aws/harness/`. To pierwszy niezależny root Terraform; nie tworzy Lightsail, kontenera Next.js ani load balancera. Druga warstwa będzie używać **Lightsail Container Service z jego własnym endpointem i równoważeniem ruchu**, bez osobnego Lightsail LB.

Wybrany model: **Qwen3 Next 80B A3B**, MoE, identyfikator Mantle `qwen.qwen3-next-80b-a3b-instruct`, region **`eu-central-1`**, protokół **`chat_completions`**. Zastępuje wcześniejszy wybór Qwen3 32B i wariant hostingu z osobnym LB. [Karta modelu AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-qwen-qwen3-next-80b-a3b.html), [protokoły modeli Harness](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness-models.html).

Kod przeszedł lokalne testy oraz **rzeczywisty plan po zalogowaniu SSO profilem `bosit`: 4 zasoby do utworzenia, 0 zmian, 0 usunięć**. Odczyt STS potwierdził konto, a `list-harnesses` we Frankfurcie zwróciło pustą listę. Użytkownik wykonał apply (4 utworzone zasoby), a podczas integracji aplikacji wykonano aktualizacje roli i Harness oraz test rzeczywistych wywołań modelu. Nie wykonano destroy. Pełny audyt limitów konta i wieloinstancyjny hosting pozostają poza tą weryfikacją. [Działająca integracja](0212-llm-application-integration.pl.md).

## Zasoby i granice odpowiedzialności

| Zasób | Właściciel i usuwanie |
| --- | --- |
| `aws_bedrockagentcore_harness.this` | Terraform; natywny CRUD providera AWS, bez `local-exec` i ręcznego `create-harness` |
| Runtime i domyślny endpoint Harness | Tworzone wewnętrznie przez AgentCore; nie tworzyć drugiego zasobu Terraform dla tego samego Runtime |
| `aws_iam_role.execution` | Rola wykonawcza przypisana wyłącznie usłudze AgentCore i oczekiwanemu kontu |
| `aws_iam_role_policy.execution` | Inline policy tej roli; nie jest samodzielnie tagowalna, nazwa i stan wskazują właściciela |
| `aws_cloudwatch_log_group.runtime` | Grupa rzeczywistego Runtime, retencja 7 dni; `destroy` usuwa również jej logi |
| Cognito: user pool, domena, resource server, klient M2M | Ten sam stan Terraform; JWT do wywołań backendu, bez rejestracji użytkowników aplikacji |

Każdy jawny zasób obsługujący tagowanie ma **`Project=mobywatelai`**, `Layer=agent`, `Environment=shared`, `ManagedBy=Terraform`. Dodatkowe tagi nie nadpisują tych wartości. AgentCore kopiuje początkowe tagi Harness na zarządzany Runtime i endpoint; późniejsze zmiany tagów nie propagują się automatycznie. [Tagi Harness](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness-operations.html).

Nie tworzymy GPU, prywatnego ECR, Gateway, Lambda, API Gateway, VPC, NAT, długoterminowej pamięci, użytkownika IAM ani kluczy dostępowych. Wywołania Bedrock pozostają usługą katalogową. Wspólne usługi konta i historia rozliczeń/audytu nie należą do tej warstwy.

## Jednorazowe przygotowanie

Wymagania: Terraform od 1.9 do wersji przed 2.0, AWS CLI v2, PowerShell 7 dla skrótów `pnpm`, Node/pnpm z repo. Provider AWS jest przypięty do **6.74.0**, wraz z `.terraform.lock.hcl`. Sam Terraform działa też bez pnpm.

Z katalogu głównego użyć istniejącego profilu SSO:

```powershell
aws sso login --profile bosit
pnpm infra:agent:plan -Profile bosit
pnpm infra:agent:deploy -Profile bosit
```

`bosit` to profil użyty do weryfikacji; na innym stanowisku podać własną nazwę. Samo `aws sso login --profile ...` **nie ustawia profilu dla kolejnych poleceń**. Helper wybiera kolejno: jawne `-Profile`, `AWS_PROFILE`, `AWS_DEFAULT_PROFILE`, następnie `default`. Można więc raz ustawić `$env:AWS_PROFILE = "bosit"` i korzystać ze skrótów bez parametru. [Logowanie i używanie profilu SSO](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-sso.html).

Przed Terraform helper sprawdza tożsamość przez STS w tym samym profilu, który przekazuje do providera przez `aws_profile`. Przy pierwszym poprawnym odczycie tworzy ignorowany `terraform.tfvars` z samym `aws_account_id`; nie zapisuje poświadczeń. Istniejącego pliku nie nadpisuje. Nie tworzy pliku, gdy konto podano już przez `terraform.tfvars.json` lub `TF_VAR_aws_account_id`. Pozostałe ustawienia można dopisać ręcznie według `terraform.tfvars.example`. Dla świadomego przypięcia innego konta zmienić lokalną konfigurację przed pierwszym wdrożeniem; przy istniejącym stanie wymagane jest konto zgodne ze stanem.

Profil musi mieć uprawnienia do zarządzania Harness/zarządzanym Runtime, rolą i inline policy, `iam:PassRole` na rolę wykonawczą, grupą logów oraz czterema zasobami Cognito. Dla Harness uprawnienia control plane obejmują też odpowiednie operacje Runtime; zestaw określa [dokumentacja dostępu](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness-security.html).

Provider ma `allowed_account_ids`, a walidacja dopuszcza wyłącznie Frankfurt. Niezgodne konto lub region przerywają pracę. Helper odrzuca konflikt z `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` lub `AWS_SESSION_TOKEN` w terminalu; nie kasuje ich ani nie zmienia konfiguracji AWS. Przy niedostępnej sesji podaje polecenie `aws sso login --profile ...` i zatrzymuje się przed inicjalizacją. Nie uruchamia logowania automatycznie ani nie wybiera innego konta. Wspólna warstwa używa wyłącznie workspace `default`.

## Polecenia z katalogu głównego repo

```powershell
pnpm infra:agent:plan
pnpm infra:agent:deploy
pnpm infra:agent:update
pnpm infra:agent:destroy
pnpm infra:agent:status
pnpm infra:agent:env
```

Każdy skrót uruchamia `manage.ps1`, który po sprawdzeniu profilu i konta inicjalizuje wyłącznie ten root z przypiętym providerem. `deploy` i `update` wywołują ten sam deklaratywny **`terraform apply`**: brak zasobów oznacza tworzenie, różnica konfiguracji oznacza aktualizację. `update` wymaga istniejącego stanu; do pierwszego wdrożenia służy `deploy`. Nie ma wymuszania ponownej kreacji ani automatycznego `-auto-approve`. Terraform pokazuje plan i prosi o standardowe `yes`.

Polecenia natywne, z pominięciem kontroli i bootstrapu helpera. W tym wariancie najpierw przygotować lokalny `terraform.tfvars` z właściwym `aws_account_id` według przykładu:

```powershell
$env:AWS_PROFILE = "bosit"
terraform -chdir=infra/aws/harness init
terraform -chdir=infra/aws/harness plan
terraform -chdir=infra/aws/harness apply
# Po zmianie konfiguracji: ponownie apply.
terraform -chdir=infra/aws/harness destroy
terraform -chdir=infra/aws/harness output -json agent
```

Do aktualizacji edytować `config/system-prompt.pl.txt`, `config/tools.json` lub zmienne limitów/modelu, przejrzeć `plan`, następnie wykonać `update`. Zmiana nazwy zasobu może wymagać odtworzenia; nie zmieniać jej dla zwykłej aktualizacji instrukcji. Wspólny agent obsłuży DEV, QA i PROD, więc zmiana konfiguracji dotyczy wszystkich tych klientów.

## Stan i usuwanie

- Oddzielny lokalny stan: `infra/aws/harness/terraform.tfstate`, z blokowaniem lokalnym. Stan, backupy, plany, `.terraform/` i `terraform.tfvars` są ignorowane. Lockfile providera pozostaje w Git.
- Zachować bezpieczną kopię stanu; nie uruchamiać tego samego środowiska z drugiej niezależnej kopii stanu. Przed pracą zespołową przejść świadomie na backend z blokowaniem, np. osobny backend zdalny; helper nie migruje go automatycznie.
- **Usuwamy przez `destroy` z właściwego stanu, nie przez masową kasację po tagu.** Tag służy filtrowaniu i wykrywaniu pozostałości. Przyszły hosting także będzie miał `Project=mobywatelai`, więc sam ten tag nie wyznacza bezpiecznego zakresu kasowania.
- Helper odmawia `update`, `destroy` i `status`, jeżeli nie ma lokalnego stanu. Dla istniejącego stanu sprawdza zgodność konta z zapisanym outputem lub `aws_caller_identity`; zasoby bez możliwego do sprawdzenia konta także zatrzymują operację. Nie usuwa plików stanu, żeby „posprzątać” istniejące zasoby.
- Provider usuwa Harness przez jego API i czeka na wynik. API domyślnie usuwa również zarządzaną pamięć; w tej konfiguracji pamięć długoterminowa jest jawnie wyłączona. [DeleteHarness](https://docs.aws.amazon.com/bedrock-agentcore-control/latest/APIReference/API_DeleteHarness.html).
- Grupa logów jest w stanie i ma `skip_destroy=false`. Rola wykonawcza nie ma `logs:CreateLogGroup`, więc nie odtwarza grupy po jej usunięciu. Wstrzymać klientów przed destroy; po zakończeniu skontrolować zdalnie brak Harness/Runtime i zasobów z tagami projektu/warstwy.
- `destroy` dotyczy zasobów tego rootu, nie przyszłego Lightsail ani zasobów utworzonych ręcznie poza stanem. Usunięcie nie cofa już naliczonych kosztów. Usługi współdzielone, takie jak domyślny katalog tożsamości AWS, nie są kasowane.

Opcjonalny odczyt zinwentaryzowanych zasobów projektu we Frankfurcie:

```powershell
aws resourcegroupstaggingapi get-resources --region eu-central-1 --tag-filters Key=Project,Values=mobywatelai Key=Layer,Values=agent
```

Tagging API nie obejmuje każdej klasy zasobów, m.in. nie zastępuje sprawdzenia roli IAM i jej inline policy ani kontroli Runtime. Brak wyników tego jednego API nie jest dowodem pełnego usunięcia. Skuteczność faktycznego destroy pozostaje testem na koncie AWS.

## API, narzędzia i próba po wdrożeniu

`terraform output -json agent` podaje region, model, Harness ID/ARN, Runtime ID, URL wywołania i grupę logów. URL wymaga **OAuth JWT**, nie jest anonimowym endpointem dla przeglądarki. Cognito ogranicza wywołania do konkretnego klienta oraz zakresu `mobywatelai/invoke`. Aktualny authorizer nie akceptuje SigV4; `caller_policy_json` pozostaje wyłącznie odniesieniem do wcześniejszego wariantu IAM.

Wrażliwy output `oauth` zawiera token URL, client ID, client secret i scope. Nie wyświetlać go w terminalu ani nie przekazywać do logów CI. `pnpm infra:agent:env` odczytuje go w pamięci i zapisuje wyłącznie do ignorowanych `app/.env`, `.env.qa` i `.env.prod`, zachowując inne ustawienia. `deploy` i `update` uruchamiają ten eksport po udanym apply. Terraform state, backup i zapisane plany zawierają sekret; wymagają ochrony i nie trafiają do Git.

Klient M2M otrzymuje godzinny token, współdzielony w pamięci backendu. Zwykłe uruchomienie aplikacji nie wymaga SSO. Cognito nalicza opłatę za udane wydanie tokenu; cache ogranicza liczbę takich żądań. Nie nalicza osobnej opłaty za samą liczbę klientów. [Cennik Cognito](https://aws.amazon.com/cognito/pricing/), [grant client credentials](https://docs.aws.amazon.com/cognito/latest/developerguide/token-endpoint.html), [OAuth Harness](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness-security.html).

Kolejność odbioru AWS:

1. `deploy` tworzy Harness i zależności przez natywny provider, który obsługuje asynchroniczne operacje. Nie wywoływać modelu przed gotowością.
2. Sprawdzić `READY`:

```powershell
$agent = terraform -chdir=infra/aws/harness output -json agent | ConvertFrom-Json
aws bedrock-agentcore-control get-harness --harness-id $agent.harness_id --region $agent.region --query harness.status --output text
```

3. Dopiero wtedy wykonać małą, płatną próbę `InvokeHarness` przez obsługujący ją SDK: przekazać `harnessArn`, `runtimeSessionId` będący UUID długości co najmniej 33 znaków i `messages=[{"role":"user","content":[{"text":"Przywitaj się krótko, bez używania narzędzi."}]}]`. SDK musi odczytać **strumień zdarzeń**, w tym tekst, `messageStop`, zużycie i błędy; sam status HTTP nie wystarcza. [Przebieg tworzenia i wywołania](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness-get-started.html).

Alternatywna oficjalna ścieżka szybkiego startu to AgentCore CLI (`agentcore create` → `agentcore deploy` → `agentcore invoke`), ale **nie uruchamiać drugiego właściciela infrastruktury dla tego samego agenta**. W tym repo za deployment odpowiada Terraform; CLI/SDK służą do diagnostyki i wywołania, a nie równoległego `create`.

Zadeklarowano osiem narzędzi **inline**, w tym `read_pesel_reservation_status` i `prepare_pesel_reservation`; pełny katalog i handlery opisuje [integracja aplikacji](0212-llm-application-integration.pl.md). Selektory mają prefiks `@`, np. `@read_pesel_reservation_status`; zwykła nazwa nie wybiera funkcji inline. Schemat nie przyjmuje persony ani numeru PESEL z argumentów modelu. Obsługę wykonuje zaufany backend Next.js. Terraform nie implementuje tych funkcji i nie rezerwuje rzeczywistego PESEL-u.

Backend odbiera `toolUse`, waliduje narzędzie i sesję, wykonuje odczyt fixture lub zapisuje propozycję operacji. Przygotowanie nie jest wykonaniem. Dla zgody UI zatrzymuje proces, a następnie w tej samej sesji Harness przekazuje pasujący `toolResult` powiązany z `toolUseId`. Nie wstrzykuje własnych wywołań narzędzi ani nie uznaje tekstu modelu za zgodę. [Inline functions](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness-tools.html).

## Limity i IAM

- Domyślnie 1000 tokenów odpowiedzi pojedynczego wywołania, 4000 łącznie w turze, 4 iteracje i 30 sekund. Historia: sliding window 20 wiadomości. Model ma jawną konfigurację zamiast zmiennego domyślnego modelu usługi.
- IAM pozwala na `bedrock-mantle:CreateInference` tylko w projektach bieżącego konta we Frankfurcie i z warunkiem **`bedrock-mantle:Model` równym wybranemu modelowi**. Dodatkowe `bedrock-mantle:CallWithBearerToken` ma wymagane przez AWS `Resource="*"`; brak tego uprawnienia wykryto rzeczywistą próbą inferencji i naprawiono w roli przez Terraform. Uprawnienia ECR Public/STS służą zarządzanemu obrazowi Harness; CloudWatch/X-Ray służą telemetryce. Nie ma uprawnień mutacji rejestrów, `sts:AssumeRole` ani administracji AWS.
- Narzędzia mają jawną listę nazw. Nie ma `allowed_tools=["*"]`, powłoki, przeglądarki ani Code Interpretera.
- To **limity wykonania, nie rate limiter użytkowników**. Aplikacja ma już lokalne limity wiadomości i współbieżności; wspólny limiter i budżet wielu instancji pozostają do wdrożenia. Limity konta Mantle sprawdzić osobno w Service Quotas; brak automatycznego zwiększania limitów lub routingu poza Frankfurt. [Kwoty Mantle](https://docs.aws.amazon.com/bedrock/latest/userguide/quotas-mantle.html), [uprawnienia Mantle](https://docs.aws.amazon.com/service-authorization/latest/reference/list_bedrock-mantle.html).

## Weryfikacja lokalna

```powershell
terraform -chdir=infra/aws/harness init -backend=false
terraform -chdir=infra/aws/harness fmt -check -recursive
terraform -chdir=infra/aws/harness validate
terraform -chdir=infra/aws/harness test
pwsh -NoLogo -NoProfile -File infra/aws/harness/tests/manage.Tests.ps1
```

Do `terraform test` inicjalizować backend lokalny zwykłym `init`, jeżeli nie był jeszcze skonfigurowany. Wszystkie siedem testów używa `mock_provider` i `command = plan`; nie tworzą zasobów w AWS.

Wykonano: pobranie podpisanego providera 6.74.0, formatowanie, `validate`, siedem testów Terraform oraz czternaście sprawdzeń helpera PowerShell. Pokrycie: region, model/protokół, lista narzędzi, budżety, brak zarządzanej pamięci, własna grupa logów, tagi nie do nadpisania, klient M2M i zakres OAuth, przekazanie tego samego profilu SSO, eksport env po udanym apply, pierwszy zapis konta, zachowanie istniejącej konfiguracji, blokada zmiany konta/workspace, brak stanu, konflikt poświadczeń i błąd sesji/init. Testy helpera zastępują polecenia `aws` i `terraform` atrapami; nie logują się do chmury.

Osobno wykonano **`pnpm infra:agent:plan -Profile bosit`** z rzeczywistą sesją SSO: **4 do utworzenia, 0 zmian, 0 usunięć**. Plan obejmuje Harness, rolę, inline policy i grupę logów; Runtime/endpoint powstaną wewnętrznie w AgentCore. Po tym planie użytkownik wykonał apply, a następnie zweryfikowano inferencję i cykl narzędzi w aplikacji. Nie wykonano symulacji polityk przez IAM Simulator ani destroy. Katalog `list-foundation-models` nie zawiera wybranego identyfikatora Mantle, więc nie służy tu do potwierdzania dostępu inferencyjnego; [karta AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-qwen-qwen3-next-80b-a3b.html) potwierdza Frankfurt dla tego modelu przez Mantle. [Dokumentacja przypiętego zasobu Terraform](https://github.com/hashicorp/terraform-provider-aws/blob/v6.74.0/website/docs/r/bedrockagentcore_harness.html.markdown).

[Architektura](0200-architecture.pl.md) · [Scenariusze LLM](0113-llm-conversation-scenarios.pl.md) · [Backlog](9999-backlog.pl.md)
