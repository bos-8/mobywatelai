---
brief: 'Docelowe równoległe sesje person na komputerze i telefonie oraz kontrolowane udostępnianie danych przez QR.'
tags: [architecture, sessions, qr, sharing, demo, contracts]
---

# Równoległe sesje i skanowanie QR

## Wymaganie i stan

Użytkownik wymaga równoczesnego uruchomienia kilku osób: np. A16 na komputerze i A14 na telefonie. Telefon ma zeskanować kod z ekranu komputera i sprawdzić wybrany dokument lub zakres danych A16, zachowując własną tożsamość A14. Możliwy jest też kierunek odwrotny, jeżeli urządzenie skanujące ma odpowiednie wejście obrazu.

Wymaganie jest uzgodnione; poniższy protokół, nazwy identyfikatorów i endpointy nadal są projektem do implementacji. Aktualna aplikacja ma lokalny przełącznik A01–A18, skaner aparatu/zdjęcia oraz kody tożsamości i ratunkowy wskazujące publiczne fixture. Nie ma jeszcze sesji domenowych, tokenów zgody ani backendowej wymiany. Katalog danych: [awatary](0107-avatar-catalog.pl.md); [portrety i wybór UI](0111-avatar-portraits.pl.md).

## Wykonany skaner fixture

`schema/qr.ts` ogranicza parser do formatu `mobywatelai:1:identity:A16` albo `mobywatelai:1:emergency:A16` i znanych person. `schema/emergency-cards.ts` definiuje fikcyjną kartę A16 z udostępnieniem oraz A17 bez zgody. `phone/qr-panel.tsx`, `qr-capture.tsx` i `qr-result.tsx` odpowiadają za ekran, aparat/plik i odczyt. Skan nie zmienia aktywnej osoby czytającego. Ten wariant działa na różnych urządzeniach dzięki temu samemu katalogowi, bez tworzenia `contextId` czy wymiany serwerowej.

To nie jest realizacja tokenowego protokołu opisanego niżej. Identyfikator osoby jest jawny i stały; nie ma ważności, odwołania, atomowego zużycia ani ochrony prawdziwych danych. A14/A15 są rolami pokazu, a nie zweryfikowanymi lekarzami. Szczegóły zakresu danych, blokady i próby dwóch urządzeń: [QR ratunkowy i Bielik](0112-qr-emergency-bielik-tools.pl.md).

## Stałe mocki i oddzielne sesje

Użytkownik doprecyzował wspólny stan demonstracji: dane person, dokumentów, świadczeń, uprawnień i przykładowych spraw są przygotowane wcześniej i jednakowe na urządzeniach. Wyniki symulowanych operacji również pochodzą z ustalonych scenariuszy. **Generowana jest odpowiedź LLM**, oparta na odczytanych mockach; model nie tworzy nowych faktów o osobie ani nie zmienia katalogu.

| Warstwa | Zachowanie w bazowym demo |
| --- | --- |
| Katalog person i dokumentów | Wspólne, wersjonowane dane tylko do odczytu; A16 ma te same dane na komputerze i telefonie |
| Wyniki narzędzi domenowych | Deterministyczne mocki dla wybranego scenariusza; naturalne komunikaty, jedyne oznaczenie trybu przy godzinie według D-37 |
| Rozmowa LLM | Faktyczne generowanie odpowiedzi przez wybrany model, z osobnym kontekstem rozmowy |
| Sesja i QR | Zmienne technicznie identyfikatory, zgody, terminy ważności, statusy wymiany i błędy; oddzielne dla każdego uruchomienia |

„Tylko odpowiedzi LLM są zmienne” odnosi się do treści generowanej merytorycznie. Zegar, wiadomości wpisane przez użytkownika, historia rozmowy i stany przycisków lub QR nadal zmieniają się podczas używania. Przebieg zaakceptowanej symulacji może wyświetlić przygotowany wynik, ale nie zmienia wspólnego profilu ani nie wykonuje rzeczywistej operacji.

Wybranie tego samego awatara na dwóch urządzeniach daje te same dane bazowe, z osobnymi rozmowami i zgodami. Nie projektuje się na ten etap synchronizacji mutowalnego świata postaci. Wspólny katalog może być zapisany jako pliki repozytorium; sam w sobie nie wymaga bazy danych. Wybór magazynu dla rozmów i wymian QR to osobna decyzja.

## Podział danych i odpowiedzialności

| Pojęcie | Znaczenie | Reguła izolacji |
| --- | --- | --- |
| `personaId` | Wzorzec fikcyjnej osoby, np. A16 | Sam identyfikator nie uprawnia do cudzej sesji |
| `contextId` | Konkretne uruchomienie persony w jednej karcie/oknie | Osobna historia, zgody i stany procesów; odczyt wspólnych mocków |
| Poświadczenie kontekstu | Krótkotrwałe potwierdzenie prawa klienta do `contextId` | Nie trafia do QR ani do modelu; `contextId` bez poświadczenia nie wystarcza |
| Sesja przeglądarki | Techniczna anonimowa sesja transportowa | Może obejmować wiele kart; nie przechowuje jednego globalnego „aktywnego awatara” |
| Sesja AgentCore | Kontekst rozmowy powiązany z uruchomieniem persony | Oddzielna dla kontekstów i środowisk mimo wspólnego API Harness |
| `invitationId` | Ograniczone czasowo zaproszenie do udostępnienia danych | Właścicielem jest kontekst A; określony cel i maksymalny zakres |
| `exchangeId` | Konkretna wymiana A → B | Odbiorca jest wskazanym kontekstem B; C nie otrzymuje tego wyniku |

Persony i ich dokumenty są wspólną niezmienną bazą, a warianty zdarzeń są z góry przygotowane. Otwarcie A16 na dwóch urządzeniach daje te same dane źródłowe, ale dwa niezależne konteksty rozmowy i obsługi QR. Współdzielenie całej rozmowy nie jest skutkiem wybrania tego samego awatara.

Każde żądanie rozmowy i potwierdzenia musi być sprawdzane względem kontekstu po stronie serwera. Klient nie może podać dowolnego `personaId` w celu odczytu historii, zgód i wyników wymiany innego uruchomienia. Wspólny fikcyjny katalog jest dostępny przez wybór persony; izolacja nie oznacza, że inny uczestnik nie może zobaczyć tego samego wzorca we własnej sesji. Nie przechowywać globalnego `activePersona` w module serwera ani traktować `personaId` jako identyfikatora sesji modelu.

## Karty przeglądarki i zmiana persony

Cookies i wspólny `localStorage` nie powinny wybierać jednej aktywnej osoby dla wszystkich kart. `sessionStorage` jest mechanizmem przechowywania stanu powiązanego z oknem; proponujemy go jedynie dla uchwytu do kontekstu i krótkotrwałego poświadczenia kontekstu, bez dokumentów, historii medycznej i sekretów AWS. Rozróżnienie stanów okna oraz współdzielonego stanu opisuje [HTML Standard: Web storage](https://html.spec.whatwg.org/multipage/webstorage.html).

- Na drugim urządzeniu powstaje nowy kontekst niezależny od przeglądarki komputera.
- W nowej karcie użytkownik może rozpocząć nowy kontekst. Duplikowanie karty może skopiować jej stan początkowy; aplikacja musi obsłużyć wykrycie współdzielonego uchwytu i utworzenie nowego kontekstu, np. przez negocjację między kartami i potwierdzenie na serwerze. Sam zapis w `sessionStorage` nie gwarantuje rozdzielenia zduplikowanych kart.
- Odświeżenie zwykłej karty może wznowić jej ważny kontekst po weryfikacji. Przy braku lub blokadzie storage aplikacja przechodzi do nowego kontekstu albo jawnego wznowienia, bez łączenia person.
- Wybór innej persony zamyka stary kontekst i tworzy nowy. Unieważnia jego zaproszenia i oczekujące zgody; odpowiedź starej rozmowy nie może pojawić się w nowej. Nie zamyka kontekstów pozostałych urządzeń.
- W każdym oknie stale widać bieżącą personę. „Nowy kontekst” jest osobną akcją od „Pokaż QR” i „Skanuj”. Podgląd otrzymanych danych ma nagłówek „Dane udostępnione przez A”, bez podmiany aktywnego profilu B.

Mechanizm poświadczeń jest elementem przyszłego backendu, z krótką ważnością i odwołaniem. Wszystkie konteksty przeglądarki nadal wymagają ochrony przed XSS. Same cookies preferencji języka/motywu/kontrastu nie są poświadczeniami domenowymi.

## Przebieg podstawowy: A pokazuje, B skanuje

1. **A wybiera zakres**, np. fikcyjne imię i nazwisko, pełnoletność oraz status wskazanego dokumentu. Backend tworzy zaproszenie związane z kontekstem A, wersją danych, celem i dozwolonym zakresem. Proponowana początkowa ważność: 120 sekund, do odbioru w testach.
2. **A wyświetla QR.** Zawiera wersję protokołu oraz losowy, trudny do odgadnięcia token zaproszenia w odnośniku do kontrolowanej strony aplikacji. Bez pełnych danych, PESEL, diagnozy, poświadczenia sesji i historii rozmowy. Token nie jest stałym identyfikatorem osoby; backend przechowuje jego skrót i nie zapisuje tokenu w logach.
3. **B skanuje kod** przez skaner aplikacji lub otwiera link. Zachowuje swój kontekst i wysyła żądanie przystąpienia do wymiany. Gdy link otwiera nową kartę bez kontekstu, najpierw wybiera swoją personę. QR nigdy nie wybiera automatycznie persony A jako tożsamości skanującego.
4. **Serwer wiąże próbę z B.** Jedna aktywna próba zajmuje zaproszenie atomowo; równoczesny skan C nie dostaje danych. A widzi żądanie od wskazanej persony demo i zakres do akceptacji. Pokazanie awatara B nie jest potwierdzeniem rzeczywistej tożsamości ani zawodu człowieka.
5. **A zatwierdza lub odrzuca.** Zatwierdzenie dotyczy konkretnego B i niezmiennego zakresu, nigdy „wszystkich danych teraz i później”. Zmiana danych lub persony wymaga nowego zaproszenia. Odrzucona próba nie ujawnia dokumentu; A może wygenerować nowy kod.
6. **B odbiera wynik.** Backend udostępnia minimalny snapshot zatwierdzonych pól tylko dla kontekstu B, ze źródłem i czasem wykonania. Wynik nie powtarza etykiety DEMO — obowiązuje D-37. A otrzymuje potwierdzenie udostępnienia. Obie osoby nadal mają własne rozmowy i sprawy.
7. **Zaproszenie staje się zużyte.** Ponowny skan nie tworzy nowego udostępnienia. Powtórne pobranie wyniku przez to samo B może być idempotentne w określonym czasie; nie jest nową wymianą. Otwarty podgląd i retencja wyniku wymagają ustalenia przed implementacją.

Zwykłe „Sprawdź dane” to przepływ odczytowy z kontrolowaną zgodą. Nie uruchamia rozmowy LLM jako warunku zeskanowania i nie nadaje praw do wykonania akcji za drugą osobę.

## Zakresy danych

| Cel | Przykładowy zakres | Co pozostaje poza zakresem |
| --- | --- | --- |
| Potwierdzenie tożsamości demo | Wybrane dane osoby, informacja o pełnoletności lub statusie jednego dokumentu | Mandaty, punkty, pisma, rozmowy i diagnozy |
| Okazanie KDR lub legitymacji | Wskazany dokument i wymagane pola potwierdzenia | Inne dokumenty, karty dzieci bez oddzielnego uprawnienia |
| Potwierdzenie roli pomagającego | Wybrane dane kwalifikacji i ich demonstracyjny status | Lokalizacja, dane pacjentów, automatyczny dostęp do kart medycznych |
| Minimalna karta ratunkowa | Uprzednio udostępnione informacje zdrowotne i kontakt alarmowy | Pełna tożsamość, adres i historia leczenia |

Informacja „zweryfikowano” w demo dotyczy zgodności z przygotowanym stanem aplikacji. Nie jest weryfikacją podpisu dokumentu państwowego, rejestru PWZ ani rzeczywistej tożsamości. Taka integracja wymaga osobnego kontraktu.

## Szczególny przypadek: karta ratunkowa

Scenariusz osoby nieprzytomnej nie może wymagać bieżącego zatwierdzenia A. Jest to oddzielny, uprzednio skonfigurowany przez właściciela tryb minimalnej karty ratunkowej. Nie obchodzi się zgody zwykłego zaproszenia QR przez zmianę pola na „SOS”.

Wariant online musi egzekwować aktualne ustawienia udostępnienia; wariant offline wymaga osobnego formatu dostępnych lokalnie danych i informacji o ich aktualności. Odnośnik do backendu sam nie zapewnia offline. Nie można obiecywać cofnięcia kopii już odczytanej poza systemem. Model karty i ograniczenia telefonu opisuje [SOS](0106-danger-reporting-sos.pl.md).

Sam skan nie wysyła alarmu, nie uruchamia 15-sekundowego przytrzymania i nie powiadamia lekarzy. Odczyt karty, rozesłanie SOS oraz przyjęcie alertu to trzy różne działania.

## Proponowane kontrakty aplikacji

Wszystkie poniższe endpointy są planowane. `/api/health` pozostaje jedynym istniejącym endpointem tego zestawu funkcji.

| Proponowana operacja | Odpowiedzialność |
| --- | --- |
| `POST /api/demo/contexts` | Utworzenie własnego kontekstu dla dozwolonej persony i poświadczenia; bez dostępu do cudzych uruchomień |
| `POST /api/demo/contexts/current/close` | Zamknięcie bieżącego kontekstu i unieważnienie jego oczekujących operacji |
| `POST /api/sharing/invitations` | Utworzenie zaproszenia A ze zdefiniowanym celem i zakresem |
| `POST /api/sharing/exchanges` | Skan tokenu i związanie próby z kontekstem B |
| `POST /api/sharing/exchanges/:id/approve` | Zatwierdzenie przez A jednego odbiorcy, zakresu i snapshotu |
| `POST /api/sharing/exchanges/:id/reject` | Odrzucenie przez A, bez udostępnienia danych |
| `GET /api/sharing/exchanges/:id` | Odczyt statusu, a przez zatwierdzone B również ograniczonego wyniku |

Kontekst wynika z poprawnie uwierzytelnionego żądania, nie dowolnego `ownerId` w body. Status dla A i B ma inne uprawnienia; C nie dostaje treści wyniku. Proponowane stany: `created`, `pending_owner`, `approved`, `rejected`, `expired`, `revoked`. Błędny token lub obce żądanie nie ujawniają, czy istnieje cudzy dokument.

QR może zawierać link z tokenem w fragmencie, a klient przekazuje go przez POST i usuwa z paska adresu. To propozycja ograniczenia obecności tokenu w logach URL, nie samodzielne zabezpieczenie. Skaner przyjmuje wyłącznie znany format i kontrolowane adresy aplikacji; nie wykonuje dowolnego URL z obcego QR. Nie podawać tokenu zaproszenia modelowi.

## Backend, środowiska i urządzenia

- Stan kontekstów, zaproszeń i wymian przechowuje wspólny backendowy magazyn, którego wybór pozostaje otwarty w O-04. Zajęcie i zużycie zaproszenia muszą być atomowe również przy dwóch instancjach za load balancerem. Brak zależności od sticky sessions lub pamięci jednego procesu.
- Środowisko ustala serwer. Token DEV nie jest ważny w QA/PROD, nawet przy wspólnym API Harness. Klucz rozmowy modelu obejmuje środowisko i kontekst, a nie tylko awatar.
- Wersja początkowa może odpytywać status; SSE to ewentualne rozszerzenie. Wymiana QR nie wymaga osobnego serwisu ani WebSocket tylko dla jednego zdarzenia.
- Komputer i telefon muszą widzieć tę samą instancję logiczną backendu przez dostępny adres HTTPS. `localhost` na telefonie oznacza telefon, nie komputer. Istniejący launcher DEV nasłuchujący na loopback wymaga osobnego przygotowania do testu z telefonu; dokument nie zmienia interfejsów sieciowych ani zapory.
- Do sprawdzenia fizycznego skanowania potrzebne są dostęp do aparatu i zgoda użytkownika. Ręczne wklejenie tokenu/linku testowego pozwala sprawdzić przepływ bez aparatu; nie zastępuje odbioru skanera.
- Nagłówki i odpowiedzi z danymi wymiany nie powinny być współdzielone przez cache (`no-store`). Ustalić retencję ograniczonego wyniku i audytu bez przechowywania surowych tokenów i pełnych dokumentów w logach.

## Kryteria odbioru

1. A na komputerze i B na telefonie działają jednocześnie, z osobnymi rozmowami, zgodami i stanami procesu. Ten sam profil ma zgodne dane mockowane na wszystkich urządzeniach. Trzecia karta C nie widzi cudzych rozmów i prywatnych wyników wymiany, choć może wybrać tę samą personę z katalogu.
2. Po skanie B nadal jest B. A zatwierdza dokładny zakres; B nie dostaje danych nadmiarowych, a żadne narzędzie modelu nie może odczytać wyniku dla C.
3. Dwa skany naraz mają jedno kontrolowane rozstrzygnięcie. Wygasły, odrzucony, cofnięty lub zużyty kod nie tworzy nowego udostępnienia.
4. Zmiana persony A przed zatwierdzeniem i zmiana B przed odbiorem nie powodują przeniesienia danych do nowych kontekstów. Spóźnione odpowiedzi są odrzucane.
5. Odświeżenie, nowa i zduplikowana karta, odmowa aparatu, brak storage i utrata sieci mają jawny wynik. Taki sam wzorzec persony może działać w dwóch niezależnych kontekstach.
6. Dwa procesy backendu korzystające ze wspólnego magazynu przechodzą ten sam test; powtórzenie żądania jest bezpieczne. DEV/QA/PROD nie wymieniają kontekstów.
7. Osobno odebrać minimalną kartę ratunkową i jej uprzednią zgodę. Test online zwykłego dokumentu nie zalicza trybu offline, blokady ekranu ani rzeczywistej weryfikacji państwowego dokumentu.

Przykłady par i wariantów znajdują się w [katalogu awatarów](0107-avatar-catalog.pl.md). Dokumentacja określa odbiór docelowy; żadnego z powyższych testów integracji jeszcze nie wykonano.

[Architektura](0200-architecture.pl.md) · [Założenia](0101-assumptions.pl.md) · [Backlog](9999-backlog.pl.md)
