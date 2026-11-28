---
brief: 'Pomysły do dopracowania: mObywatel SOS, dostępność, dokumenty i PESEL, kalendarz, Bielik oraz MCP z dokumentami urzędowymi.'
tags: [ideas, product, accessibility, sos, calendar, ai, mcp]
---

# Pomysły funkcjonalne do implementacji

## Status

Zapis pomysłów zgłoszonych przez użytkownika. Scenariusze, zakres MVP i kryteria poniżej są propozycją rozwinięcia tych pomysłów, a nie deklaracją implementacji lub ostatecznej kolejności prac. Wybór pierwszego procesu pozostaje otwarty.

Obowiązuje uzgodniona architektura Next.js, Lightsail, wspólne API AgentCore Harness i Qwen3 32B we Frankfurcie. Pomysł Bielika i określenie „polski AWS” wymagają doprecyzowania przed zmianą tych założeń.

## IDEA-01 — Tryb awaryjny telefonu: mObywatel SOS

**Cel:** pomóc szybko przejść przez sytuację stresową, taką jak zgubienie telefonu, portfela lub dokumentów.

**Proponowany przebieg:** wyraźny przycisk SOS → wybór sytuacji → krótka lista najważniejszych kroków → karta konkretnego działania → potwierdzenie → podsumowanie tego, co wykonano i co pozostało.

**Zakres demonstracji:** jeden ekran awaryjny, duże przyciski, prosty język, ścieżka utraty dowodu i potrzeby ochrony PESEL, możliwość przejścia do przypomnienia lub instrukcji dalszego postępowania.

**Do rozstrzygnięcia:** czy SOS działa na własnym telefonie, na innym urządzeniu po utracie telefonu, czy w obu wariantach; jak potwierdzić tożsamość na obcym urządzeniu; co może być dostępne bez sieci. Zakres „trybu awaryjnego telefonu” nie oznacza jeszcze sterowania systemem telefonu przez aplikację WEB.

**Proponowany odbiór:** użytkownik bez znajomości aplikacji rozpoczyna scenariusz z ekranu SOS, rozumie kolejny krok i widzi jednoznaczny status każdej operacji. Dostęp do cudzych danych pozostaje zablokowany.

## IDEA-02 — Usprawnienia dla osób z ograniczonym widzeniem

**Cel:** umożliwić przejście całego procesu osobie słabowidzącej, również w sytuacji stresowej.

**Zakres demonstracji:** duży tekst i elementy dotykowe, wysoki kontrast, czytelny fokus, etykiety dla czytnika ekranu, obsługa klawiatury i brak przekazywania statusu wyłącznie kolorem. Tryb dostępności powinien obejmować także karty zgody, błędy i podsumowanie, nie tylko ekran główny.

**Rozszerzenie:** prowadzenie głosowe i odczytywanie podsumowania akcji przed potwierdzeniem. Mechanizm STT/TTS wymaga osobnej implementacji.

**Do rozstrzygnięcia:** docelowe urządzenia i technologie asystujące, sposób włączenia uproszczonego trybu oraz udział użytkowników słabowidzących w testach.

**Proponowany odbiór:** wybrany proces da się zakończyć przy powiększeniu, klawiaturą i czytnikiem ekranu; przed zatwierdzeniem odbiorca, dane i skutek operacji są zrozumiałe. Powiązanie: P1-05 w backlogu.

## IDEA-03 — Zastrzeżenie dowodu i PESEL w jednym prowadzonym procesie

**Cel:** uporządkować działania po utracie dokumentów, zamiast wymagać znajomości nazw usług i ich skutków.

**Proponowany przebieg:** użytkownik opisuje zdarzenie → aplikacja ustala, czego dotyczy problem → wyjaśnia różnice między dostępnymi działaniami → proponuje właściwą operację → pokazuje osobne potwierdzenie i wynik każdego kroku.

**Zakres demonstracji:** fikcyjny dokument i PESEL, karta statusu, przygotowanie akcji, anulowanie, wynik oraz propozycja dalszego kroku. Zastrzeżenie w bankach, zawieszenie, unieważnienie dokumentu i zastrzeżenie PESEL nie mogą być prezentowane jako jedno nieopisane działanie.

**Do rozstrzygnięcia:** jakie konkretne operacje pokazuje demo oraz jakie aktualne źródła opisują ich skutki. Rzeczywiste wykonanie wymaga potwierdzonych integracji i uprawnień; prototyp niczego faktycznie nie zastrzega.

**Proponowany odbiór:** użytkownik rozumie, co zatwierdza, może anulować każdy krok i nie dostaje komunikatu sukcesu po błędzie lub bez wykonania operacji demonstracyjnej.

## IDEA-04 — „Znalazłem dowód”: wskazanie miejsca i dalszych kroków

**Cel:** pomóc znalazcy dokumentu ustalić właściwy sposób jego przekazania.

**Proponowany przebieg:** wybór „Znalazłem dokument” → wskazanie typu dokumentu → instrukcja oparta na aktualnym oficjalnym źródle → wskazanie właściwego miejsca przekazania i ewentualnej drogi dojścia.

**Zakres demonstracji:** krótka instrukcja, źródło, przykładowe miejsce oraz lista potrzebnych kroków. Lokalizacja może być wpisana ręcznie; dostęp do GPS wymaga zgody.

**Do rozstrzygnięcia:** czy chodzi o cudzy znaleziony dowód, odnalezienie własnego wcześniej zgłoszonego dokumentu, czy oba przypadki. Dla własnego dokumentu aplikacja ma najpierw ustalić jego status, bez obiecywania automatycznego przywrócenia ważności. Nie wpisujemy z góry miejsca oddania ani procedury bez weryfikacji aktualnego źródła.

**Proponowany odbiór:** instrukcja rozróżnia oba przypadki i wskazuje podstawę informacji. Znalazca nie musi publikować ani przekazywać modelowi pełnych danych osoby z dokumentu.

## IDEA-05 — Kalendarz, przypomnienia i „przedłuż sprawę”

**Cel:** połączyć sprawę urzędową z terminem i konkretnym następnym działaniem.

**Proponowany przebieg:** wykrycie terminu w sprawie lub piśmie → pokazanie daty i jej źródła → potwierdzenie → zapis w kalendarzu → przypomnienie z przejściem do sprawy.

**Zakres demonstracji:** jedna sprawa, jedno wydarzenie, przypomnienie i możliwość przełożenia przypomnienia. Integracja z konkretnym dostawcą kalendarza pozostaje do wyboru; do rozważenia także eksport wydarzenia zamiast pełnego dostępu do konta.

**Rozwinięcie „przedłuż sprawę”:** osobno traktować przesunięcie przypomnienia, zmianę terminu wizyty i przygotowanie prośby o przedłużenie terminu urzędowego. Przełożenie wydarzenia nie zmienia samo z siebie terminu urzędowego. Ewentualne przygotowanie i wysłanie prośby wymaga sprawdzenia możliwości w oficjalnym źródle oraz zgody użytkownika.

**Do rozstrzygnięcia:** dostawca kalendarza, kanał powiadomień, strefa czasowa, synchronizacja zmian i zakres uprawnień do konta.

**Proponowany odbiór:** termin i strefa czasowa są widoczne, ponowienie nie tworzy duplikatu, a aplikacja jasno oddziela termin sprawy od czasu przypomnienia i statusu ewentualnego wniosku.

## IDEA-06 — Bielik i kierunek „polski AWS”

**Cel:** rozważyć polski model jako wyróżnik projektu i sprawdzić jego przydatność w polskich sprawach urzędowych.

**Zakres analizy:** porównać Bielika z uzgodnionym Qwen3 32B na tych samych polskich scenariuszach: rozumienie pisma, dobór narzędzi, kompletność argumentów, prosty język, czas odpowiedzi i koszt.

**Do doprecyzowania:** co oznacza „polski AWS” — polski model działający na AWS, polska obsługa usługi, fizyczna lokalizacja przetwarzania w Polsce czy inny wymóg. Samo użycie Bielika nie określa lokalizacji danych. Nie zapisano nowego regionu AWS ani nie zmieniono dotychczasowego Frankfurtu.

**Warunek dalszej implementacji:** ustalić konkretną wersję modelu, sposób hostowania, dostępność w docelowym regionie i zgodność z API/narzędziami Harness. Ta notatka nie potwierdza dostępności Bielika jako gotowego API AWS.

**Proponowany odbiór:** udokumentowane porównanie, wynik próby wywołania narzędzia i jawna decyzja, czy Bielik zastępuje, uzupełnia czy pozostaje alternatywą dla Qwen. Powiązanie: P2-01 w backlogu.

## IDEA-07 — MCP z dokumentami urzędowymi

**Cel:** udostępnić agentowi kontrolowany dostęp do dokumentów, źródeł i informacji o procedurach przez Model Context Protocol.

**Proponowany zakres:** narzędzia wyszukania dokumentu, odczytu wybranych fragmentów, pobrania metadanych oraz wskazania źródła i wersji. Rozdzielić publiczne materiały urzędowe od prywatnych pism konkretnego użytkownika.

**Zakres demonstracji:** kilka fikcyjnych pism i wybrane publiczne materiały; agent odpowiada ze wskazaniem dokumentu i fragmentu. Pierwszy wariant narzędzi MCP służy odczytowi. Wysyłanie lub zmiana sprawy wymaga odrębnego narzędzia akcji i potwierdzenia.

**Do rozstrzygnięcia:** źródła dokumentów, aktualizacja, formaty, miejsce przechowywania, sposób podłączenia MCP do Harness i egzekwowanie dostępu do dokumentów według sesji/użytkownika. Treść dokumentu jest danymi do analizy, nie poleceniem wykonania narzędzi.

**Proponowany odbiór:** odpowiedź pozwala wskazać źródło, brak dokumentu daje jawny brak informacji, a pytanie o cudze pismo nie ujawnia jego treści. Zmiana dokumentu jest rozpoznawalna w metadanych lub wersji.

## Rozwinięcia: profile, SOS medyczny i zgłaszanie zagrożeń

Użytkownik rozszerzył kierunek o zróżnicowane profile wieku i sytuacji życiowej, rolę lekarza/pomagającego, minimalną kartę medyczną i QR, przytrzymanie SOS przez 15 sekund oraz zgłoszenia awarii rogatek lub auta/przeszkody na torach. Wspólne wejście „Zgłoś sytuację niebezpieczną” ma dobierać scenariusz i dozwolone działania z użyciem LLM.

Te wymagania pozostają do implementacji. Nie zmieniają wcześniejszego IDEA-01 w gotowy system ratunkowy. [Profile i warianty](0105-demo-personas.pl.md) zawierają proponowane 18 postaci, a [zgłoszenia zagrożeń i SOS](0106-danger-reporting-sos.pl.md) opisują przepływ, źródła, ograniczenia offline i warunki odbioru. Zadania zapisano jako IDEA-08–IDEA-11 w backlogu, bez samodzielnego nadania priorytetu P0.

## Decyzje przed wyborem implementacji

1. Wybrać główny scenariusz demonstracji, np. SOS po utracie portfela, i sprawdzić go w wariancie dostępności.
2. Doprecyzować znalezienie cudzego dokumentu i odnalezienie własnego oraz znaczenie „przedłuż sprawę”.
3. Doprecyzować „polski AWS” i dopiero wtedy oceniać zmianę modelu lub hostingu.
4. Wybrać minimalne źródła dla MCP i jeden sposób integracji kalendarza.
5. Po wyborze rozbić zaakceptowane pomysły na zadania z zależnościami i kryteriami odbioru w backlogu.

Nie określono dat realizacji ani priorytetów tych pomysłów. Zapisanie ich do pliku nie oznacza uruchomienia implementacji lub integracji zewnętrznych.

[Projekt](0100-project.pl.md) · [Założenia](0101-assumptions.pl.md) · [Architektura](0200-architecture.pl.md) · [Backlog](9999-backlog.pl.md)
