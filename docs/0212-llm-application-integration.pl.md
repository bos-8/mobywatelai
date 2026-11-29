---
brief: 'Działająca integracja Next.js z AgentCore Harness: env, strumień rozmowy, narzędzia, potwierdzenia i ograniczenia sesji.'
tags: [llm, agentcore, nextjs, tools, sessions, integration]
---

# Asystent w aplikacji

## Uruchomienie i zakres

Backend Next.js wywołuje wdrożony Harness we Frankfurcie, z modelem **Qwen3 Next 80B A3B** przez Mantle. Przeglądarka łączy się wyłącznie z własnym `/api/assistant`; nie otrzymuje poświadczeń AWS. Na ekranie AI pozostają wyszukiwanie dokumentów i usług, rozmowa ze strumieniowaniem odpowiedzi, nowa rozmowa oraz karty potwierdzeń. Nazwa interfejsu to „Asystent”; bieżący model nie jest Bielikiem.

DEV, QA i PROD korzystają z tego samego Harness i serwerowego OAuth `client_credentials`. Cognito wydaje godzinny JWT. Backend współdzieli token i jedno żądanie jego odświeżenia między rozmowami; pobiera nowy token minutę przed wygaśnięciem, przy następnym użyciu. Token, sekret i poświadczenia AWS nie są zwracane przeglądarce. Nie ma mostu Lambda ani dodatkowego API Gateway.

```powershell
aws sso login --profile bosit
pnpm infra:agent:update -Profile bosit
pnpm infra:agent:env
pnpm dev
```

SSO służy wyłącznie administracji Terraform. Po wyeksportowaniu env zwykłe uruchomienie DEV wymaga tylko `pnpm dev`, bez aktywnej sesji AWS. `deploy` i `update` automatycznie eksportują konfigurację do ignorowanych env DEV/QA/PROD; osobne `infra:agent:env` pozwala powtórzyć eksport. Zachowuje inne ustawienia. Po zmianie env zrestartować Next.js. Szablony mają puste dane klienta. SDK zachowuje dekoder strumienia AWS, ale przy `HARNESS_AUTH_MODE=oauth` używa Bearer JWT zamiast podpisu IAM. Tryb `iam` jest jawną opcją diagnostyczną dla Harness skonfigurowanego z IAM, bez automatycznego fallbacku; aktualny agent przyjmuje OAuth.

## Przepływ

1. `GET /api/assistant` tworzy techniczny cookie HttpOnly, SameSite Strict i zwraca rozmowę dla persony, języka i kontekstu karty przeglądarki. Cookie jest Secure przy HTTPS.
2. `POST /api/assistant` przyjmuje tylko tekst, potwierdzenie albo reset, wraz z walidowanym ID persony, językiem, kontekstem, UUID żądania i preferencjami wyglądu. Odrzuca historię, role, narzędzia, prompt, model i identyfikator sesji AWS podane przez klienta.
3. Serwer wybiera stały katalog narzędzi, instrukcję i model, dołącza JWT i czyta strumień SDK. Natychmiast przekazuje `delta` do UI przez NDJSON; `state` synchronizuje wynik, `error` sygnalizuje błąd, `ping` co 10 sekund utrzymuje aktywność połączenia podczas oczekiwania. Nagłówki `Content-Encoding: identity`, `Cache-Control: no-store, private, no-transform` i `X-Accel-Buffering: no` przeciwdziałają buforowaniu. Brak końca strumienia, limit lub błąd nie oznaczają sukcesu.
4. Na granicy `tool_use` serwer waliduje nazwę i argumenty. Odczyt wykonuje na fixture bieżącej persony i przekazuje pasujący `toolResult` w tej samej sesji AWS. Nie przesyła ponownie historii ani kopii `toolUse`.
5. `prepare_*` tworzy jedną kartę zatwierdzenia i wstrzymuje wznowienie. Tekst „tak” może wyrazić zamiar przygotowania; dopiero przycisk na utworzonej karcie potwierdza dokładną operację.
6. Potwierdzenie musi pasować do właściciela, persony, języka, kontekstu i niezużytego ID operacji. Jest ważne 5 minut. Odmowa lub wygaśnięcie nie wykonują zmiany. Ponowienie tego samego żądania nie zatwierdza drugi raz. Nowa wiadomość nie akceptuje oczekującej karty.

Przebieg odpowiada [oficjalnemu kontraktowi inline tools](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness-tools.html). LLM decyduje o kolejnych krokach; pętla aplikacji obsługuje przekazanie narzędzi i zgodę człowieka, bez drugiego agenta.

## Narzędzia i skutki

Źródłem definicji jest `infra/aws/harness/config/tools.json`, używane przez Terraform i backend. Handler jest w `app/src/server/assistant/tools.ts`; prompt aplikacji w `prompt.ts` obok niego. Wywołanie z Next.js jawnie przekazuje ten katalog i dozwolone selektory `@nazwa_narzędzia`. Zwykła nazwa pasuje do narzędzi wbudowanych i nie wybiera funkcji inline.

| Narzędzie | Działanie |
| --- | --- |
| `read_pesel_reservation_status` | Stały status true/false/null z `demo-citizen-check.ts`; null pozostaje nieznany |
| `read_my_documents` | Dokumenty i istniejące daty bieżącej persony |
| `read_citizen_check` | PESEL, terminy dokumentów/pojazdu i brakujące pola zdrowotne |
| `read_health_card` | Wyłącznie własna karta zdrowia; nie diagnozuje i nie otwiera karty innej osoby |
| `prepare_pesel_reservation` | Karta dyspozycji po odczycie statusu; blokada nieznanego/zastrzeżonego statusu i wariantu małoletniego |
| `prepare_document_restriction` | Podgląd dyspozycji dotyczącej własnego dowodu |
| `prepare_preferences` | Konkretna zmiana motywu i/lub kontrastu; po potwierdzeniu rzeczywiście aktualizuje istniejące preferencje UI |
| `prepare_report` | Szkic zdarzenia lub pisma, zachowany w rozmowie po potwierdzeniu; nigdy zewnętrzna wysyłka |

Wszystkie operacje dotyczą fikcyjnych danych. Potwierdzenie dyspozycji PESEL/dowodu zapisuje wynik procesu w sesji, **nie zmienia rejestru ani wspólnego fixture persony**. Przy raporcie potwierdzenie oznacza zapis szkicu; nie jest podpisem drugiego kierowcy, zgłoszeniem szkody ani powiadomieniem służb. Brak danych medycznych różni się od jawnie pustej listy.

Prompt obejmuje rozmowy o stłuczce, przejeździe, awarii rogatek, zagrożeniu, zwierzęciu na drodze, dokumentach, oszustwach, terminach, zdrowiu, wyglądzie i piśmie. To nie jest pełna implementacja wszystkich procesów z [katalogu scenariuszy](0113-llm-conversation-scenarios.pl.md): brakuje m.in. podpisania oświadczenia przez dwie osoby i integracji ze służbami. Formularz szkicu odmawia kontynuowania przy rannych lub bezpośrednim zagrożeniu; kolizja wymaga jawnego braku rannych i bezpiecznego miejsca.

Lokalna karta bezpieczeństwa i `tel:112` pojawiają się dla rozpoznanych słów zagrożenia także przed odpowiedzią modelu. Nie ma automatycznego połączenia ani obietnicy wysłania pomocy. Ten pomocniczy filtr nie klasyfikuje niezawodnie każdej możliwej wypowiedzi.

## Sesje i limity

Historia, oczekujące zgody i potwierdzenia są w pamięci jednego procesu Next.js, z TTL 30 minut i maksymalnie 200 rozmowami. Osobne urządzenia/przeglądarki mają osobny cookie; kontekst karty, persona, język i `SESSION_NAMESPACE` dodatkowo rozdzielają rozmowy. Odświeżenie zachowuje kontekst karty przez sessionStorage; świeża nawigacja w nowej karcie otrzymuje nowy kontekst. Zaufane UUID sesji AWS powstaje dopiero na serwerze.

Po restarcie procesu historia i szkice znikają. To działający wariant dla pojedynczego serwera demonstracji; wiele replik wymaga wspólnego magazynu rozmów, blokad, potwierdzeń i limitów. Nie dodano bazy danych ani automatycznej synchronizacji QR.

Limity serwera: 10 żądań na minutę na odwiedzającego, 30 na proces, 4 równoległe tury globalnie i jedna na rozmowę. Maksymalnie 4 wywołania Harness na turę, 1000 tokenów odpowiedzi modelu na wywołanie, kontrola 4000 tokenów odpowiedzi na turę oraz timeout HTTP z env. Backend nie ponawia automatycznie wywołania po niepewnym wyniku. Limity są lokalne dla procesu i nie stanowią wspólnego limitera wielu instancji.

API sprawdza Origin, typ i rozmiar JSON (8 KiB), długość wiadomości (2000 znaków), dozwolone wartości i schemat narzędzia. Nie przyjmuje dowolnego adresu API/MCP ani komend powłoki. Logi aplikacji zawierają kody błędów; nie zapisują promptów, danych zdrowotnych, kluczy i surowych błędów AWS.

## Weryfikacja

Wykonano lokalną walidację, testy kontraktu/narzędzi/strumienia i build produkcyjny. Rzeczywisty test SDK potwierdził odczyt statusu A04, utworzenie karty PESEL i anulowanie ze wznowieniem w tej samej sesji Harness. Test wymagał faktycznego wykonania handlera odczytu; tekst odpowiedzi nie był jedynym kryterium.

Wyniki odbioru: **52 testy aplikacji, typecheck, lint, build i 6 testów Terraform przeszły**. Edge przy szerokości 390 px potwierdził odczyt PESEL A04, utworzenie i anulowanie karty, potwierdzenie motywu i rzeczywistą zmianę na ciemny oraz osobną rozmowę A14 z innym statusem PESEL. Brak błędów wykonania i poziomego przepełnienia. Dwie dodatkowe rozmowy SDK potwierdziły pytanie o rannych po stłuczce oraz przerwanie formalności na rzecz 112 przy niesprawnym aucie na torach. Te próby nie obejmują całego katalogu LLM-01–12.

Test HTTP sprawdził cookie HttpOnly/SameSite, odrzucenie obcego Origin, dodatkowych pól i zbyt dużego body oraz poprawny strumień resetu. Końcowy rzeczywisty plan Terraform zwrócił **No changes**. Identyfikatory konta i Harness nie trafiły do zbudowanych plików JavaScript klienta. Lokalny serwer odbiorczy po testach został zatrzymany.

Podczas integracji naprawiono brak `bedrock-mantle:CallWithBearerToken` w roli wykonawczej oraz selektory `@` funkcji inline. Pierwsze jest wymagane dodatkowo do ograniczonego modelowo `CreateInference` i używa `Resource="*"`, zgodnie z [instrukcją AWS](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness-security.html). Zmiany są w Terraform; nie dodano klucza IAM ani nowego użytkownika.

```powershell
pnpm test
pnpm check
pnpm build
# Opcjonalny test Edge, z płatnymi wywołaniami modelu i uruchomionym lokalnym serwerem:
$env:RUN_LIVE_AI_TESTS = "1"
$env:TEST_BASE_URL = "http://127.0.0.1:3015"
node app/tests/assistant.browser.mjs
```

[Architektura](0200-architecture.pl.md) · [Terraform agenta](0211-agent-terraform.pl.md) · [Env](0204-environment-configuration.pl.md) · [Backlog](9999-backlog.pl.md)

## Weryfikacja OAuth i rzeczywistego strumienia

Migracja istniejącego Harness zachowała jego identyfikator i Runtime: Terraform utworzył cztery zasoby Cognito, zmienił jeden Harness i niczego nie usunął. Prywatne env DEV/QA/PROD zostały uzupełnione bez wypisywania sekretu. Działający DEV przeładował `.env`; nie zatrzymywano serwera użytkownika.

Przeszło 59 testów aplikacji, typecheck/lint, siedem mockowanych testów Terraform oraz czternaście kontroli helpera agenta. Testy OAuth sprawdzają cache, jedno współdzielone odświeżenie, ponowienie po błędzie bez ujawnienia treści odpowiedzi oraz podpisywanie Bearer bez rozwiązywania poświadczeń IAM. Kontrolowany test strumienia potwierdza odbiór pierwszego fragmentu przed zamknięciem źródła.

Rzeczywiste wywołanie SDK przez OAuth zwróciło 252 fragmenty; pierwszy po około 9,2 s, ostatni po około 11,8 s. To pojedyncza próba, nie gwarantowane opóźnienie. Edge potwierdził 128 przyrostów tekstu podczas generowania w lokalnym Docker QA oraz 75 w DEV HTTPS, w obu przypadkach przez około cztery sekundy. Nie zastosowano sztucznej animacji odtwarzającej gotową odpowiedź. Oddzielnie przeszły odczyty PESEL, anulowanie i potwierdzenie karty, rzeczywista zmiana motywu, izolacja person, widok 320 px i reset podczas oczekiwania.

Obraz działa jako użytkownik `node` (UID 1000), ma zdrowy `/api/health` i nie zawiera dotenv, profilu AWS ani kluczy TLS w plikach runtime. Sekret OAuth nie wystąpił w żadnym z 17 plików JavaScript klienta. Wyniki odbioru publicznego endpointu i aktualizacji obrazu należą do [runbooka hostingu](0213-lightsail-container.pl.md).
## Kompaktowy czat i narzędzia prezentacyjne

Widok rozmowy ukrywa wstęp i automatyczne wyniki wyszukiwania po pierwszej wiadomości. Wyszukiwanie pozostaje dostępne przez `search_app` na prośby „szukam”, „szukaj”, „znajdź”; wyniki pojawiają się jako element rozmowy z przejściami do dokumentów i usług. `offer_choices` tworzy pytanie i 2–4 klikalne odpowiedzi, w tym Tak/Nie/Nie wiem. Kliknięcie wysyła zwykłą wiadomość i nie zatwierdza operacji. Nieaktywne wybory po kolejnej wiadomości znikają.

Katalog aplikacji ma 10 narzędzi. Next.js przekazuje je jako kontrolowany override InvokeHarness; ten sam katalog jest zapisany w Terraform. Rozmowa nadal korzysta z tymczasowego stanu procesu; nie dodano bazy, plików historii ani zapisu treści rozmowy do browser storage. Dotychczasowa konfiguracja logów AWS pozostaje osobna od historii aplikacji.

Godziny nad chmurkami pochodzą ze znaczników czasu wiadomości: pytanie przy przyjęciu, odpowiedź przy rozpoczęciu strumienia. Mniejsze odstępy i animacja wejścia mieszczą więcej treści; preferencja ograniczonego ruchu wyłącza animację. Automatyczne przewijanie działa blisko końca rozmowy, pozwalając czytać wcześniejsze wiadomości.

Weryfikacja aktualizacji: 53 testy aplikacji, typecheck/lint, build i 6 testów Terraform przeszły. Rzeczywiste wywołania sprawdziły oba nowe narzędzia. Edge potwierdził brak wyników wyszukiwania podczas pisania dalszej rozmowy, godziny nad wiadomościami oraz brak przepełnienia przy 390 i 320 px. To nie jest dowód braku przechowywania danych w usługach telemetrycznych AWS.
## Karta 112 i rozmowa o przejeździe

Karta bezpieczeństwa jest przyklejona do góry przewijanego obszaru rozmowy. Podczas wpisywania treść płynnie składa się do paska z tytułem, kontrolką rozwijania i przyciskiem telefonu 112. Można ją ręcznie rozwinąć także podczas pisania. Stan aria-expanded, powiązanie opisu i ograniczony ruch są obsługiwane.

Prompt ma osobny zestaw przykładów w `prompt-examples.ts`: rozgałęzienia przejazdu, stłuczki, PESEL-u, oszustwa, wyszukiwania i wyglądu. Dla wybranych pytań o bezpieczeństwo backend wymusza natywne `offer_choices`, aby model nie zastępował przycisków tekstem wywołania. To pomocnicza reguła tekstowa dla demonstracji, nie pełny klasyfikator zagrożeń. Opisy obrażeń pozostają poza wymuszeniem pytania wyboru.

Po potwierdzeniu bezpieczeństwa ludzi asystent pyta o 9-cyfrowy numer przejazdu z Żółtej Naklejki. Naklejki są na wewnętrznej stronie krzyża św. Andrzeja albo napędzie rogatki; nie wolno wracać na tory, żeby odczytać numer. Samo bezpieczeństwo pasażerów nie usuwa zagrożenia, jeśli auto nadal stoi na torach. Wtedy numer służy opisowi do operatora 112, nie niepilnemu zgłoszeniu technicznemu. Brak numeru nie blokuje telefonu. [Instrukcja PLK](https://www.plk-sa.pl/o-spolce/biuro-prasowe/aktualnosci/szczegoly/jak-zachowac-sie-na-przejezdzie-10359), [lokalizacja i format naklejki](https://www.plk-sa.pl/o-spolce/biuro-prasowe/aktualnosci/szczegoly/zolta-naklejka-plk-obchodzi-5-jubileusz-8391).

Aplikacja przygotowuje opis, ale nie wysyła zgłoszenia do służb. Numer techniczny można przepisać z naklejki; model go nie wymyśla. Limit odpowiedzi pojedynczego wywołania aplikacji obniżono do 700 tokenów; nie zmieniono limitu domyślnego modelu w Terraform ani nie deklarujemy zmierzonego przyspieszenia inferencji.

Test rzeczywistego SDK sprawdził trzy tury: bezpieczeństwo -> rzeczywiste przyciski -> wpisany numer -> opis do operatora, bez utworzenia niepilnego raportu. Typecheck, lint, 53 testy i build przeszły.

Odbiór przeglądarkowy karty 112: Edge przy 320 px potwierdził zwinięcie podczas pisania, zachowany link tel:112 i ręczne rozwinięcie. Przeszły też rozmowy PESEL, anulowanie, rzeczywista zmiana motywu oraz izolacja person. Przykłady promptu usunięto z formy pseudowywołań; konkretne polskie polecenia ustawienia motywu otrzymują natywne wskazanie narzędzia przygotowującego zmianę. Zgoda użytkownika pozostaje oddzielna.

## Reset rozmowy

Przycisk nowej rozmowy jest stale aktywny, także podczas generowania odpowiedzi, po błędzie i przy pustym czacie. Przerywa lokalny strumień i wysyła reset. API odwołuje poprzednie wywołanie oraz zastępuje rekord rozmowy nowym, z innym UUID AgentCore. Dzięki zastąpieniu rekordu późne zapisy starego strumienia nie mogą zanieczyścić nowej rozmowy. Reset nie czeka na blokadę ani limit płatnych tur; nie uruchamia modelu.

Napisanie „nowa rozmowa”, „nowy czat” lub „zacznij od nowa” pokazuje kontrolowane pytanie asystenta „Czy na pewno rozpocząć nową rozmowę?” z wyborami „Tak, nowa rozmowa” i „Nie, kontynuuj”. Odmowa zachowuje historię i sesję. Dopiero zgoda czyści historię, oczekujące operacje i nadaje nowy identyfikator sesji. Obsługiwane są też równoważne polecenia EN/DE. To kontrola aplikacji bez generatywnej decyzji modelu, zapewniająca pewne potwierdzenie i brak dodatkowej inferencji.

Weryfikacja: 55 testów aplikacji, typecheck, lint i build przeszły. Tryb RESET_ONLY w teście Edge sprawdził pytanie, odmowę, zgodę oraz kliknięcie resetu w czasie kontrolowanego strumienia bez końca. Ten tryb używa lokalnego API i kontrolowanej atrapy odpowiedzi, bez wywołań Qwen. Test serwera sprawdził anulowanie i odcięcie późnych zapisów starego rekordu.

Reset znajduje się w stałym górnym pasku telefonu w widoku AI, obok poczty i powiadomień. Pozostaje widoczny podczas przewijania; nie ma go przy polu wysyłania. Usunięto ikonę lupy/chmurki z lewej strony inputu. Pole otrzymuje fokus przy wejściu do AI, po zakończeniu odpowiedzi i po resecie; fokus nie przewija widoku. Test Edge RESET_ONLY potwierdził widoczność i rozmiar 44 px resetu po przewinięciu długiej rozmowy, brak lewej ikony, automatyczny fokus, potwierdzanie resetu i przerwanie strumienia. Typecheck, lint, build i 55 testów przeszły.
