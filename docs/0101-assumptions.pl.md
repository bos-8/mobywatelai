---
brief: 'Uzgodnione założenia aplikacji Next.js na Lightsail z agentem AI w AgentCore oraz otwarte decyzje.'
tags: [requirements, scope, decisions, aws]
---

# Założenia projektu

## Cel i kontekst

Przygotować klikalną demonstrację aplikacji, w której użytkownik opisuje potrzebę, otrzymuje dane i propozycję działania, sprawdza kartę potwierdzenia, a następnie widzi wynik sprawy. Punktem odniesienia jest [mObywatel Challenge](https://mobywatel.ai/) i pobrany prototyp.

Według strony konkursu termin zgłoszenia to 30 listopada 2026, koniec dnia czasu polskiego. Wymagany jest działający bez logowania klikalny prototyp. Film lub same grafiki nie zastępują prototypu. Wykorzystanie polskich modeli jest mile widziane, lecz nie jest obowiązkowe. Przed zgłoszeniem należy ponownie sprawdzić aktualne zasady i dostępność formularza.

Termin konkursu jest ograniczeniem planowania. Gotowość aplikacji oraz samo wysłanie zgłoszenia to osobne czynności; zgłoszenia jeszcze nie wykonano.

## Uzgodnione decyzje

Aktualizacja D-51–D-57 zastępuje wcześniejszy model Qwen3 32B, wariant Lightsail z osobnym load balancerem i otwarte uwierzytelnianie backendu; historyczne wpisy zachowują kontekst wcześniejszych decyzji.

| ID | Decyzja | Status |
| --- | --- | --- |
| D-01 | Next.js obsługuje frontend WEB i backend SERVER | Uzgodnione z użytkownikiem |
| D-02 | Hosting aplikacji na Amazon Lightsail | Uzgodnione z użytkownikiem |
| D-03 | Wejście do aplikacji przez load balancer Amazon Lightsail | Uzgodnione z użytkownikiem |
| D-04 | Region docelowy Frankfurt, `eu-central-1` | Uzgodnione w rozmowie |
| D-05 | Warstwa agenta udostępniona przez API Amazon Bedrock AgentCore | Uzgodnione z użytkownikiem |
| D-06 | Model Qwen3 32B z katalogu Amazon Bedrock, `qwen.qwen3-32b-v1:0` | Użytkownik potwierdził dokładny wariant |
| D-07 | Aplikacja Next.js w `app/`, infrastruktura i uruchamianie w `infra/` | Uzgodnione z użytkownikiem |
| D-08 | Dwie niezależne warstwy: Harness przez Terraform oraz build/deploy kontenera na Lightsail | Uzgodnione z użytkownikiem |
| D-09 | DEV na localhost; QA jako lokalny build i test kontenera Docker; PROD jako kontener na AWS | Uzgodnione z użytkownikiem |
| D-10 | To samo API Harness dla DEV, QA i PROD | Uzgodnione z użytkownikiem |
| D-11 | Po przygotowaniu katalogów użytkownik zlecił inicjalizację Next.js wewnątrz `app/` | Wykonano szkielet aplikacji; Terraform i deploy pozostają osobnym etapem |
| D-12 | Certyfikat `*.mobywatelai.local` wspólny dla DEV i QA, poza Git | Wygenerowany zgodnie z prośbą użytkownika |
| D-13 | Potrzebne części env zachowują styl, nazwy i komentarze projektu `modulon-poc` | Przygotowano dostosowane szablony i prywatne kopie |
| D-14 | Polecenia pnpm uruchamiane z root delegują do aplikacji, zgodnie z konwencją `modulon-poc` | Wykonano workspace, wspólny lockfile i aliasy `:web` |
| D-15 | Kod Next.js ma `src/ui/{basic,components,layout}`, `src/schema/` i `src/i18n/` | Uzgodnione z użytkownikiem; katalogi zawierają już komponenty i moduły |
| D-16 | `common.json` zawiera wspólne tłumaczenia, m.in. navbar i footer; `/` używa `home.json`, pozostałe słowniki odwzorowują URL | Działają słowniki i wybór PL/EN/DE |
| D-17 | Navbar i footer mają odwzorować publiczny layout `modulon-poc`, wraz z przyciskami i zmianą języka | Przeniesiono style i kontrolki; późniejsze zmiany wyboru języka i usunięcie logowania opisuje D-18 |
| D-18 | Wybór PL/EN/DE przez małe dropdowny w stylu Modulonu, wyśrodkowane względem przycisku; navbar w dół, footer w górę, animowane szewrony i tooltipy; bez przycisku logowania | Wykonano i sprawdzono w przeglądarce |
| D-19 | Routing językowy jak w `modulon-poc`: główny layout i strony pod `app/[locale]/`, zawsze prefiks `/pl`, `/en` lub `/de`; źródłem języka jest URL | Skorygowano wcześniejsze uproszczenie oparte wyłącznie na cookie; `/` przekierowuje na `/pl` |
| D-20 | Główny navbar: ikona obok tekstu, separatory między pozycjami, całkowicie usunięty subnavbar | Wykonano; etykiety pozostają widoczne po przewinięciu, a nagłówek mobilny ma jeden wiersz |
| D-21 | „Zespół” jako kolejna strona `/team` i trzecia pozycja głównej nawigacji | Działa w PL/EN/DE; stary adres `/about/team` przekierowuje na `/team` w tym samym języku |
| D-22 | Navbar bez logo i nazwy projektu; footer z podpisem „for mObywatel.ai project” | Wykonano; nazwa projektu w podpisie nadal pochodzi z `APP_NAME` |
| D-23 | Strona główna z ekranem telefonu w stylu Samsung S25 Ultra i prawym zwijanym asidem; na telefonie sam ekran z hamburgerem zawierającym nawigację i preferencje | Wykonano; przyjęte progi implementacji: od 1024 px panel rozwinięty, 768–1023 px zwinięty, poniżej 768 px widok pełnoekranowy |

Wcześniejsza propozycja ECS Fargate została zastąpiona wyborem Lightsail. Bielik nie jest modelem bazowym w uzgodnionym wariancie. Wcześniejsze określenie „Qwen 3.8 32B” zostało wyjaśnione jako Qwen3 32B.

AgentCore uruchamia warstwę agenta i orkiestrację narzędzi. Model jest wywoływany przez Amazon Bedrock; nie planujemy instalowania wag Qwen na serwerze Lightsail.

Wybór zarządzanego Harness zamyka wcześniejsze pytanie O-02 o wariant bazowy. Próba obsługi narzędzi i potwierdzania nadal jest wymagana; ewentualna zmiana na własny Runtime wymaga nowej decyzji. Szczegóły podziału opisuje [struktura i środowiska](0202-repository-environments.pl.md).

Wygenerowano w WSL2 certyfikat mkcert dla `*.mobywatelai.local` i `mobywatelai.local`, do wspólnego użycia w DEV i QA. Sprawdzono dopasowanie klucza, nazwy DEV/QA i zaufanie Windows do istniejącego CA. Nie instalowano CA ponownie. Launcher DEV podłącza certyfikat do Next.js; mapowanie nazw lokalnych i QA pozostają do konfiguracji. Szczegóły opisuje [lokalny TLS](0203-local-tls.pl.md).

DEV ma launcher dla `https://dev.mobywatelai.local:3000`; QA na `https://qa.mobywatelai.local:8443` pozostaje kontraktem env do implementacji. Po testach nie pozostawiono działającego serwera. Pozostałe parametry oraz sposób ich mapowania opisuje [konfiguracja środowiskowa](0204-environment-configuration.pl.md).

Szczegóły D-15–D-21 są w [strukturze kodu Next.js](0206-nextjs-source-structure.pl.md): odpowiedzialności warstw UI, routing `[locale]`, navbar i footer, preferencje, wzorce tras dynamicznych i rejestr słowników. Działają języki polski, angielski i niemiecki; dalszy zakres językowy pozostaje w O-07.

## Założenia widoku demonstracyjnego

Poniższe wymagania uzupełniają D-23 i opisują obecny interfejs strony głównej, bez rozszerzania zakresu integracji urzędowych.

| ID | Założenie | Stan i granice |
| --- | --- | --- |
| D-24 | Aside wysuwa się płynnie z prawej, przesuwając całą powłokę: navbar, main i footer; domyślnie zajmuje połowę szerokości ekranu | Wykonano od 1024 px, pełna wysokość, animacja 200 ms; po zwinięciu pozostaje szyna 48 px |
| D-25 | Szerokość aside zmienia się uchwytem z trzema wyśrodkowanymi kropkami; panel ma lekko przyciemnione tło | Wykonano przeciąganie i klawiaturę; dwuklik przywraca 50%; szerokość i rozwinięcie nie są utrwalane po przeładowaniu |
| D-26 | W symulowanym pasku Androida po lewej jest aktualna lokalna godzina urządzenia, następnie czerwone `• DEMO` | Wykonano format HH:mm, aktualizację co sekundę i po zmianie widoczności karty; `DEMO` jest tekstem stałym, poza tłumaczeniami |
| D-27 | Nad obszarem telefonu kursor myszy wygląda jak okrągły wskaźnik dotyku w DevTools | Wykonano także dla przycisków i pola tekstowego, tylko przy hover/fine pointer; nie emuluje zdarzeń dotykowych |

- Logiczny ekran ma 390 × 844 px z referencji. Ramka i okrągła kamerka nawiązują do Samsung S25 Ultra; nie są deklaracją parametrów sprzętowych urządzenia.
- Od 1024 px aside zajmuje początkowo 50% okna. Zmiana szerokości zachowuje minimum 280 px panelu i 320 px powłoki; podczas przeciągania nie ma opóźniającej animacji szerokości. Strzałki zmieniają szerokość, Shift zwiększa krok, Home/End wybierają granice.
- Przy 768–1023 px panel startuje zwinięty i otwiera się jako nakładka. Poniżej 768 px ekran aplikacji wypełnia okno, a zewnętrzny navbar, footer, ramka, kamerka i symulowany pasek Androida są ukryte. Hamburger udostępnia wspólną nawigację i preferencje.
- Zachowanie pełnoekranowe dotyczy strony głównej. `/about` i `/team` zachowują zwykłą powłokę, również na telefonie.
- Karty, przypomnienia i komunikaty używają danych demonstracyjnych. Pole wiadomości nie jest jeszcze rozmową z modelem; informuje o niepodłączonym API.
- Pasek godziny i `DEMO` nie potwierdzają aktualności danych dokumentów ani działania modelu. Ikony sieci i baterii są dekoracją podglądu, bez odczytu stanu urządzenia.

Implementację i granice sprawdzeń opisuje [widok telefonu i aside](0206-nextjs-source-structure.pl.md). Brak osobnego testu przeglądarkowego zegara i kursora pozostaje zadaniem odbioru; nie należy utożsamiać udanego buildu z takim testem.

## Zgłoszone wymagania profili i bezpieczeństwa

| ID | Kierunek wskazany przez użytkownika | Status |
| --- | --- | --- |
| D-28 | Zróżnicowane profile: osoba niepełnoletnia, 18-latek, młody dorosły, dorosły, osoba przed emeryturą i emeryt; rodzina, świadczenia, bezrobocie, JDG i różne stany kierowcy | Dla A01–A18 wykonano nowe portrety, katalog podstawowych danych i przełącznik UI; pełne procesy, sesje i warianty zdarzeń pozostają do realizacji |
| D-29 | SOS medyczny po zasłabnięciu lub wypadku, minimalne informacje bez odblokowania, karta/QR m.in. dla padaczki i powiadomienie pobliskich pomagających, także bez internetu | Wymaganie koncepcyjne; rzeczywiste blokada ekranu i łączność lokalna wymagają osobnej próby mobilnej oraz projektu zgód i weryfikacji pomagających |
| D-30 | Przytrzymanie przycisku przez 15 sekund aktywuje rozsyłanie SOS | Wymaganie użytkownika zapisane do testu dostępności i użycia alarmowego; odczyt karty i kontakt 112 mają oddzielną natychmiastową ścieżkę |
| D-31 | Jedno wejście „Zgłoś sytuację niebezpieczną”; LLM dobiera scenariusz i działania, także awarię rogatek lub przeszkodę na torach | Funkcja do implementacji; proponowana granica: zamknięty katalog narzędzi, walidacja backendu, świadoma aktywacja działań zewnętrznych i wynik oparty na potwierdzeniu odbiorcy |
| D-32 | Kilka person może działać równocześnie w osobnych kartach lub urządzeniach; osoba B na telefonie skanuje QR osoby A na komputerze, aby sprawdzić udostępniony dokument lub dane | Wymaganie użytkownika; opisano osobne konteksty i propozycję protokołu zgody. Skan nie przełącza persony B ani nie otwiera całej sesji A; implementacja pozostaje do wykonania |
| D-33 | Dane demonstracyjne są mockowane i wspólne na urządzeniach; generowane odpowiedzi pochodzą z LLM — Qwen albo Bielik | Przygotowane persony, dokumenty i wyniki symulowanych operacji pozostają stałe. Rozmowy, zgody i techniczny stan QR są odrębne. Dotychczasowy wariant bazowy to Qwen3 32B; konkretny endpoint Bielika i sposób przełączenia wymagają ustalenia, bez deklaracji wdrożenia |

Scenariusz i dane nie są tym samym co awatar: mandat, punkty, termin ważności lub choroba mogą być z góry przygotowanymi wariantami jednego profilu. Model nie zmienia tych danych. Nie zakładać świadczeń i uprawnień na podstawie samego wieku czy wyglądu. [Macierz profili](0105-demo-personas.pl.md), [fikcyjne dane awatarów](0107-avatar-catalog.pl.md). Szczegóły D-32 i D-33: [równoległe sesje i QR](0207-multi-session-qr.pl.md).

Przy zagrożeniu na torach kontakt alarmowy nie może czekać na model, zdjęcie ani 15-sekundowy hold. Usterka bez bezpośredniego zagrożenia ma osobną ścieżkę techniczną według Żółtej Naklejki PLK. Dokument zawiera źródła, warunki odbioru i propozycję kontraktów: [zgłoszenia zagrożeń i SOS](0106-danger-reporting-sos.pl.md).

## Scenariusze codzienne i Obywatel Check

| ID | Kierunek wskazany przez użytkownika | Status |
| --- | --- | --- |
| D-34 | Zgłoszenia obejmują także zwierzę na drodze, inne niebezpieczeństwo i niepokojące zachowanie; auto na przejeździe można zgłosić przez asystenta lub funkcję aplikacji | Wymagania do realizacji; wspólna karta zgłoszenia, rozróżnienie pilności i właściwego odbiorcy, obserwowalne fakty zamiast diagnozowania osoby |
| D-35 | Aplikacja przypomina o wygasającym prawie jazdy i innych terminach, a na urodziny pokazuje torcik | Wymagania zapisane; progi i zestaw pozostałych terminów są propozycją. Reguły oparte na jawnej dacie scenariusza i danych, bez generowania dat przez LLM |
| D-36 | „Obywatel Check” sprawdza m.in. zastrzeżenie PESEL oraz dobrowolną kartę zdrowia/SOS: grupę krwi, choroby takie jak padaczka, alergie i wybrane dane istotne dla pomocy | Wymaganie koncepcyjne; widoczne źródło, brak danych i zakres zgody. „mPacjent” to robocza nazwa projektu, bez potwierdzonej integracji lub tak nazwanej oficjalnej karty mObywatela |
| D-37 | Jedyne oznaczenie trybu w interfejsie to czerwone `• DEMO` przy godzinie; reszta wygląda i komunikuje się jak zwykła aplikacja | Usunięto powtórzenia z nagłówka, kart, panelu i tekstów PL/EN/DE. Dane i wyniki nadal są mockowane; brakująca funkcja ma naturalny komunikat niedostępności, a sukces wymaga wykonania procesu |
| D-38 | Kropka przy `DEMO` lekko pulsuje jak wskaźnik nagrywania | Animacja dotyczy tylko kropki, cykl 2,2 s; napis jest nieruchomy, a `prefers-reduced-motion` wyłącza pulsowanie. To efekt wizualny, bez uruchamiania nagrywania |
| D-39 | Pierwotny wybór 18 osób miał formę pionowej karuzeli z lekką perspektywą 3D | Karuzelę zastąpiono selektorem z wyszukiwaniem według D-41; nowe portrety pozostają w użyciu |
| D-40 | Każda osoba dostaje nowy portret po przygotowaniu opisu i promptu; kilka osób ma okulary, jedna soczewki | Wykonano 18 nowych obrazów bez portretów źródłowych. Okulary A01/A03/A09/A10/A12/A14, przezroczyste soczewki A16; eksport WebP 256 × 336 px, około 146 KiB łącznie. [Opisy i prompty](0111-avatar-portraits.pl.md) |
| D-41 | Wybór osoby ma formę rozwijanej listy ze zdjęciami i wyszukiwaniem | Wyszukiwanie po imieniu/nazwisku, wieku, roli i opisie; profil zmienia się dopiero po zatwierdzeniu, nie przy przewijaniu lub przeglądaniu wyników |
| D-42 | Najechanie na osobę pokazuje większy podgląd z tabelką: imię, nazwisko, wiek i krótki opis | Podgląd działa także przy fokusie z klawiatury. Osobny przycisk informacji otwiera go dotykiem, bez wyboru osoby; Escape zamyka podgląd |
| D-43 | Każda z 18 osób musi mieć mDowód | Wspólne przypisanie w mockach, także A01 i A18; inne karty nadal zależą od profilu. To założenie interfejsu demonstracji, bez oceny uprawnień w rzeczywistych rejestrach |
| D-44 | Karty dokumentów na ekranie telefonu nie pokazują szewronów | Usunięto ikonę z `PhoneDocuments`; karta nadal jest przyciskiem. Wspólny `Card` zachowuje opcjonalny slot `trailing` do innych zastosowań |
| D-45 | Skaner QR działa z aparatu i zdjęcia; osobne kody tożsamości i karty ratunkowej | Wykonano odczyt lokalnych fixture, bez sesji wymiany i bez obsługi kodów oficjalnego mObywatela |
| D-46 | QR ratunkowy jest dostępny z blokady; lekarz może szybko odczytać wcześniej udostępnione leki, choroby, grupę krwi i kontakt | W WEB wykonano blokadę aplikacji oraz scenariusz A16 → A14/A15. Systemowa blokada i backendowe potwierdzenie uprawnień lekarza pozostają do implementacji |
| D-47 | Polski moduł Bielika ma korzystać z szerokiego katalogu wąskich narzędzi; duży model nie jest koniecznym założeniem | Kierunek użytkownika; wystarczalność mniejszego modelu wymaga pomiaru. Bazowy Qwen i API Harness nie są automatycznie zmieniane |
| D-48 | Senior może zapytać o zastrzeżenie PESEL, utratę dowodu i oszustwa na wnuczka lub policjanta | Wymagania dla rozmowy i kontrolowanych instrukcji; nie są działającą integracją urzędową |
| D-49 | Asystent może zaproponować zmianę motywu, zapytać o zgodę i zastosować ją w aplikacji | Wykonano i sprawdzono z Qwen oraz jawną kartą potwierdzenia. Podłączenie Bielika pozostaje osobnym wyborem |
| D-50 | Bielik pomaga zgłosić auto na torach, awarie i inne niebezpieczne sytuacje | Kontakt alarmowy i przygotowane instrukcje są niezależne od LLM. Automatyczne przekazanie wymaga odbiorcy, integracji i potwierdzenia dostarczenia |
| D-51 | Qwen3 Next 80B A3B, MoE, przez Bedrock Mantle Chat Completions we Frankfurcie | Wdrożony i sprawdzony przez rzeczywiste rozmowy, narzędzia oraz potwierdzenia; cały katalog scenariuszy nie ma jeszcze odbioru |
| D-52 | Next.js w Lightsail Container Service, bez osobnego Lightsail Load Balancera | Wdrożony kontener z własnym HTTPS; publiczne health, UI i streaming sprawdzone |
| D-53 | Dwa niezależne rooty i stany Terraform: Harness oraz hosting, z tagiem `Project=mobywatelai` | Oba wdrożone; aktualizacja hostingu nie zmienia agenta. Końcowe plany bez zmian; destroy nie wykonywano. [Agent](0211-agent-terraform.pl.md), [hosting](0213-lightsail-container.pl.md) |
| D-54 | Bezpośredni Next.js → Harness przez Cognito M2M OAuth/JWT | Sekret wyłącznie na serwerze; wspólny cache i odświeżanie godzinnego tokenu przed wygaśnięciem. Bez mostu Lambda. DEV po eksporcie env nie wymaga aktywnego SSO |
| D-55 | Odpowiedź tekstowa pojawia się podczas generowania | Strumień SDK → NDJSON → UI, bez buforowania kompresji i bez sztucznego odtwarzania gotowej odpowiedzi. Potwierdzono w DEV HTTPS, Docker QA i publicznym HTTPS |
| D-56 | Rozmowy i zgody są tymczasowym stanem jednego procesu | Osobne konteksty właściciela, persony, języka i karty przeglądarki; TTL 30 minut, reset tworzy nową sesję agenta. Restart lub wydanie obrazu zeruje stan aplikacji; bez trwałej historii rozmów |
| D-57 | Hosting Micro 1 GB, jedna instancja i stały endpoint HTTPS Lightsail | Wybrany dla demo. Rzeczywiste v1 → v2 zachowało adres; usunięcie i odtworzenie usługi nie gwarantuje tego samego URL. Własna domena jest opcjonalna |

Zakres wykonany i docelowy dla D-45–D-50 rozdziela [QR ratunkowy i Bielik z narzędziami](0112-qr-emergency-bielik-tools.pl.md).

[Katalog 16 scenariuszy i 12 checków](0108-scenarios-citizen-check.pl.md) zawiera propozycje przypisań do awatarów, terminy, źródła i kryteria odbioru. Przygotowane dane i wyniki nadal są stałymi mockami według D-33. Rozbudowa katalogu nie oznacza wyboru zakresu P0-01 ani wdrożenia funkcji.

[Choroby i moduły](0109-health-card-modules.pl.md) rozwijają D-36 o propozycję dziewięciu grup chorób, osobne sekcje leków/urządzeń/dostępności i opisy modułów całej aplikacji. Pierwsze istniejące profile zdrowotne to A16 z padaczką i A17 z cukrzycą. Kolejne choroby i zakres modułów wymagają wyboru, bez automatycznego rozszerzenia P0.

## Zalecenia projektowe do realizacji

Poniższe punkty są rekomendowanym zakresem pierwszej wersji, a nie dodatkowymi decyzjami użytkownika o zakupie usług:

- Jedna aplikacja Next.js z TypeScript i App Router; backend przez Route Handlers.
- Najpierw jeden kompletny proces, następnie rozbudowa o kolejne scenariusze.
- Tryb publicznej demonstracji bez zakładania konta, z osobną sesją każdego odwiedzającego.
- Wyłącznie fikcyjne profile, pisma, dokumenty i rezultaty operacji urzędowych.
- Stan spraw i oczekujące akcje kontrolowane przez serwer.
- Odpowiedzi strumieniowe oraz jawne stany oczekiwania, błędu i ponowienia.
- Limity żądań, długości rozmowy, tokenów i wykonania agenta.
- Warstwa dostępu do modelu oddzielona od logiki domenowej, aby można było porównać inny model później.

## Kandydaci na pierwszy scenariusz

| Scenariusz | Wartość demonstracji | Status |
| --- | --- | --- |
| Pismo z urzędu: wyjaśnienie, termin, projekt odpowiedzi, potwierdzenie | Pokazuje rozumienie treści, źródła informacji i kontrolę wysyłki | Propozycja; nie została wybrana |
| Zgubiony portfel | Pokazuje sekwencję działań i rozróżnienie skutków operacji | Dostępny w prototypie referencyjnym; wybór otwarty |
| Przypomnienia i sprawy do załatwienia | Pokazuje proaktywne porządkowanie spraw | Kandydat na scenariusz uzupełniający |

Nie zakładamy automatycznie odtworzenia wszystkich 66 narzędzi prototypu przed pierwszym pokazem.

## Granice pierwszej wersji

- Brak potwierdzonych integracji z rejestrami państwowymi, bankami, e-Doręczeniami i płatnościami.
- Wynik demonstracyjny nie jest dowodem złożenia rzeczywistego wniosku, płatności ani zastrzeżenia dokumentu.
- Animacja „Face ID” z referencji nie może być przedstawiana jako działające uwierzytelnienie. Faktyczna biometria wymaga osobnego projektu i weryfikacji.
- Obsługa aparatu nie może deklarować OCR, dopóki nie zostanie wykonany i sprawdzony prawdziwy odczyt pliku lub zdjęcia.
- Zmiana modelu rozmowy nie zapewnia rozpoznawania mowy, syntezy mowy ani tłumaczenia.
- Publiczny prototyp bez logowania nadal wymaga izolacji sesji i ochrony płatnego API.

## Decyzje otwarte

| ID | Pytanie | Punkt rozstrzygnięcia |
| --- | --- | --- |
| O-01 | Jaki proces jest obowiązkowy w pierwszym pokazie? | Przed realizacją scenariuszy |
| O-04 | Czy przyszły wariant wielu instancji potrzebuje trwałego magazynu rozmów, zgód i spraw? | Przed zwiększeniem skali; obecne demo używa pamięci jednego procesu według D-56 |
| O-07 | Czy głos, OCR i języki poza działającymi PL/EN/DE należą do pierwszego zakresu? | Po uruchomieniu bazowego procesu tekstowego |
| O-08 | Jaka końcowa polityka retencji telemetrii AWS i ewentualnych przesyłanych plików? | Przed odbiorem eksploatacyjnym; rozmowy aplikacji mają TTL 30 minut, własna grupa logów Runtime retencję 7 dni |

Rozważany DynamoDB jest propozycją magazynu stanu, nie uzgodnioną usługą. API Gateway i Lambda również nie zostały zamówione jako obowiązkowe komponenty.

O-03 rozstrzygnięto przez D-54, a O-05 i bazowy wariant O-06 przez D-57. Nie wymagają dalszego wyboru przed uruchomieniem tego demo.

## Kryteria gotowości demonstracji

1. Link HTTPS działa w prywatnym oknie przeglądarki bez konta uczestnika.
2. Wybrany proces można przejść od rozpoczęcia do wyniku oraz anulować przed wykonaniem akcji.
3. Dwa niezależne okna lub urządzenia nie współdzielą cudzej rozmowy ani stanu sprawy.
4. Model nie może sam potwierdzić ani wykonać oczekującej operacji domenowej.
5. Błąd modelu nie jest prezentowany jako pomyślne wykonanie działania.
6. Oznaczenie trybu znajduje się wyłącznie przy godzinie zgodnie z D-37; naturalne komunikaty pokazują faktyczny stan operacji, a niedostępna funkcja nie ogłasza sukcesu.
7. Limit kosztów, dostęp do API i zachowanie przy przeciążeniu są sprawdzone.
8. Wyniki testów rzeczywistego modelu i pełnej ścieżki przez load balancer są zapisane przed uznaniem wdrożenia za gotowe.

## Stan realizacji

W `app/` działa Next.js z TypeScript, App Router, PL/EN/DE, responsywnym telefonem, asidem, preferencjami, `/api/health` i DEV HTTPS. Asystent korzysta z rzeczywistego Qwen przez Harness, z dziesięcioma kontrolowanymi narzędziami, sesjami procesu i potwierdzeniami UI. Wdrożono oba Terraformy i obraz Docker; publiczny hosting działa na Lightsail, a aktualizacja v1 → v2 zachowała URL. Streaming sprawdzono w DEV, QA i publicznym HTTPS. Pozostają rzeczywiste integracje domenowe, pełny odbiór scenariuszy, bezpieczeństwa i obciążenia, rollback oraz odtworzenie po utracie stanu. [Integracja i wyniki](0212-llm-application-integration.pl.md), [hosting i operacje](0213-lightsail-container.pl.md).

[Projekt](0100-project.pl.md) · [Architektura](0201-target-architecture.pl.md) · [Backlog](9999-backlog.pl.md)
