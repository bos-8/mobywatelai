---
brief: 'Działający skaner QR i fikcyjna karta ratunkowa oraz wymagania dla Bielika z narzędziami, pomocy seniorom i zgłoszeń zagrożeń.'
tags: [qr, emergency, bielik, tools, consent, accessibility, reporting]
---

# QR ratunkowy i Bielik z narzędziami

[Scenariusze rozmów z LLM](0113-llm-conversation-scenarios.pl.md) rozwijają wymagania w 12 drzew decyzji, w tym stłuczkę, auto na torach, zagrożenia, status PESEL, oszustwa i pomoc z dokumentami. To specyfikacja przyszłego zachowania, nie podłączony model.

## Stan wykonania

| Obszar | Stan |
| --- | --- |
| Skan QR aparatem | Zaimplementowany w WEB; żądanie zgody dopiero po naciśnięciu „Włącz aparat”, preferowana kamera tylna |
| QR ze zdjęcia | Zaimplementowany, lokalne dekodowanie pliku do 10 MB; alternatywa przy braku aparatu lub zgody |
| Własny QR mDowodu | Zaimplementowany dla A01–A19; odczyt fikcyjnego imienia, nazwiska i wieku |
| Ratunkowy QR A16 | Zaimplementowany; odczyt przez A14, A15, A19 lub właścicielkę, bez podmiany profilu czytającego |
| Karty zdrowia większości osób | 15 z 19 profili, z danymi pełnymi, częściowymi i pustymi; komunikat i skrót do brakujących pól |
| Publiczny kontakt A12 | QR seniorki z demencją pokazuje każdemu kontakt do córki; odczyt medyczny pozostaje ograniczony |
| Brak zgody A17 | Zaimplementowana odmowa, również dla profilu lekarza |
| Blokada wewnątrz aplikacji | Zaimplementowany ekran z wejściem do QR ratunkowego; powrót nadal prowadzi do blokady |
| Systemowa blokada Android/iOS, prawdziwe uprawnienia lekarza | Docelowe wymaganie; nie jest funkcją tego WEB |
| Rozmowa z Bielikiem i wykonanie narzędzi przez Harness | Wymagania i backlog; model nie został podłączony |
| Rzeczywiste zgłoszenie służbom, rejestry urzędowe, SOS i alerty offline | Brak integracji; aplikacja nie deklaruje ich wykonania |

## Próba na dwóch urządzeniach

1. Na komputerze wybrać **A16 — Aleksandra Zając**. U góry panelu/menu telefonu nacisnąć „Zablokuj telefon”, a następnie na ekranie blokady „Karta ratunkowa”. Przycisk menu zmienia się na „Odblokuj”; menu mobilne pozostaje dostępne także na ekranie blokady. Nie trzeba odblokowywać pozostałej części aplikacji, aby pokazać ratunkowy QR.
2. Na telefonie otworzyć aplikację przez działające HTTPS w tej samej sieci. W panelu wybrać **A14 — Ewa Piotrowska** albo **A15 — Piotr Grabowski**.
3. Wybrać „Kod QR” w dolnym pasku, a następnie „Włącz aparat” i zeskanować kod z komputera. Alternatywnie wczytać zdjęcie kodu.
4. Podgląd pokazuje kartę A16, a czytający pozostaje A14/A15. Wybór innej persony czy zamknięcie ekranu usuwa bieżący wynik i zatrzymuje aparat.
5. Powtórzyć ze zwykłym profilem A04: odczyt danych medycznych A16 jest odrzucony. Kod A17 jest odrzucany niezależnie od czytającego, ponieważ udostępnienie jest wyłączone. Osobny przypadek A12 udostępnia zwykłej osobie wyłącznie kontakt opisany niżej.

Kliknięcie każdej karty otwiera jej szczegóły wysuwane od dołu, z polami właściwymi dla rodzaju dokumentu i profilu. W mDowodzie są numer, termin i status według daty scenariusza; pozostałe karty pokazują m.in. dane pojazdu, kategorii, szkoły, rodziny, świadczenia lub zdrowia. Róg każdej karty na ekranie Dokumenty ma osobny przycisk otwierający jej QR bez otwierania szczegółów. Kliknięcie pozostałej części karty nadal otwiera dane. Kody pozostałych dokumentów wskazują dokładny przypisany rodzaj dokumentu; medyczne QR zawsze przechodzą dotychczasową kontrolę udostępniania. Powrót fokusuje przycisk QR właściwej karty. Na kartach z dostępnym kodem ikona dokumentu przeplata się z ikoną QrCodeScan, taką jak w dolnym menu: każda pozostaje w pełni widoczna przez 1,5 s, następnie przez 0,5 s łagodnie przenika w drugą. Pełny cykl trwa 4 s; ikony nie zmieniają pozycji ani skali. Przy ograniczeniu ruchu pozostaje statyczna ikona QR; karta bez zgody na udostępnianie zachowuje ikonę dokumentu. Własny QR jest dostępny również ikoną „Pokaż kod QR” w prawym górnym rogu szczegółów mDowodu. Skaner służy wyłącznie odczytowi aparatem lub ze zdjęcia; nie ma przełącznika trybów ani własnych kodów. Karta zdrowia ma przycisk „Pokaż kod ratunkowy”. Pod każdym dostępnym QR, także na ekranie blokady, znajduje się 8-cyfrowy kod do ręcznego wpisania (dwie grupy po cztery cyfry). Ekran startowy z dolnej zakładki ma tytuł „Kod QR”, opis zastosowań oraz dwa przyciski w układzie ikona–tekst–szewron: „Zeskanuj kod” i „Pokaż kod QR”. Drugi pokazuje własny QR mDowodu wybranej osoby; pierwszy dopiero otwiera skaner. Opis logowania jest treścią makiety — nie wdrożono integracji logowania do usług zewnętrznych. Pod podglądem skanera są trzy akcje: „Włącz aparat”, „Wczytaj ze zdjęcia” i „Wpisz kod ręcznie”. Trzecia zastępuje skaner osobnym ekranem z ośmioma polami po jednej cyfrze i przyciskiem odczytu; pola obsługują automatyczne przejście dalej, strzałki, Backspace i wklejenie całego kodu; zatrzymuje aparat i anuluje trwający odczyt zdjęcia. Strzałka „Wróć” oraz Escape wracają z cyfr do skanera, ze skanera lub własnego kodu do ekranu startowego, a następnie do dokumentów; poprzedni wynik jest czyszczony. QR i kod liczbowy zmieniają się razem w dwuminutowych przedziałach czasu UTC, z widocznym odliczaniem, również na ekranie blokady. Po otwarciu pozostaje czas do końca bieżącego przedziału; powrót do karty po uśpieniu od razu przelicza ważność. Poprzedni i przyszły przedział oraz stary format v1 są odrzucane. Kod jest czasowym odwołaniem do tej samej fikcyjnej osoby i dokumentu, z cyframi kontrolnymi wykrywającymi literówki; nie jest hasłem ani tokenem upoważnienia. Odczyt liczbowy stosuje te same reguły dostępu i zgody co QR. Powrót z QR zachowuje otwarty dokument. Tryb blokady udostępnia wyłącznie ratunkowy wariant własnej karty. Preferencja ograniczonego ruchu wyłącza animację.

## Zakres danych ratunkowych

Karty są całkowicie fikcyjne, podobnie jak pozostałe dane postaci. Przykład A16:

| Pole | Przykład A16 | Znaczenie |
| --- | --- | --- |
| Osoba | Aleksandra Zając, 26 lat | Wiek według daty odniesienia katalogu person |
| Choroba | Padaczka | Stały wpis, bez diagnozy aktualnego zdarzenia |
| Przyjmowany lek | Lamotrygina | Przykład danych profilu, bez dawki, zalecenia leczenia lub zmiany leku |
| Grupa krwi | 0 Rh+ | Deklarowana, bez potwierdzenia medycznego |
| Alergie | Nie zgłoszono | Jawny pusty wpis; brak wpisu jest oddzielnym stanem „Nie podano” |
| Osoba do powiadomienia | Joanna Zając, siostra, fikcyjny numer `+48 000 000 016` | Dane scenariusza, bez rzeczywistych numerów i integracji połączeń |
| Pochodzenie i aktualność | Posiadacz karty; niepotwierdzone | Brak pozornego potwierdzenia przez lekarza lub rejestr |

A17 zawiera przykład cukrzycy i insuliny, lecz wyłączone udostępnienie uniemożliwia pokazanie danych przez QR. Pozostałe przypisane karty mają jawne, stałe dane, m.in. nadciśnienie, niedoczynność tarczycy, alergie lub deklarację braku zgłoszonych chorób. Brak uzupełnienia jest reprezentowany przez null, a jawny pusty wykaz przez pustą listę. A04 ma pustą kartę; A10 m.in. brak leków, alergii, grupy krwi i telefonu córki. „Do załatwienia” otwiera szczegóły z listą brakujących pól i, dla seniorów, informacją o pomocy osoby bliskiej. To nadal stałe mocki, bez formularza edycji. Karta nie generuje instrukcji leczenia, nie wyznacza dawek i nie interpretuje grupy krwi jako wyniku badania. Dalsze pola, m.in. urządzenia medyczne i potrzeby komunikacyjne, opisuje [katalog zdrowia i modułów](0109-health-card-modules.pl.md).

## Nowy profil chirurżki

**A19 — Marta Sokołowska, 45 lat**, chirurg ogólna z Warszawy, ma mDowód, prawo wykonywania zawodu, prawo jazdy B, kartę zdrowia i BMW Serii 5 z fikcyjną rejestracją WA 0A019. Własny portret i tło pojazdu są nowo wygenerowane. W scenariuszu może odczytać udostępnioną kartę ratunkową, ale wyłączone udostępnienie A17 nadal blokuje odczyt. Nowa osoba trafia do selektora zgodnie z sortowaniem według wieku; dane i uprawnienia pozostają fikcyjne.

## Publiczny kontakt seniorki z demencją

**A12 — Irena Krawczyk, 82 lata** ma wpisaną demencję i osobną, włączoną zgodę scenariusza na publiczny kontakt do córki Magdaleny Krawczyk. Ten sam ratunkowy QR działa także z blokady aplikacji. Zwykła osoba, np. A04, po skanowaniu widzi dane pozwalające rozpoznać właścicielkę karty oraz imię, relację i fikcyjny telefon córki `+48 000 000 012`. Wynik publiczny nie pokazuje diagnozy, leków, alergii ani grupy krwi. Właścicielka, A14, A15 i A19 otrzymują udostępnioną kartę medyczną; brak informacji o lekach pozostaje widoczny jako brak danych.

`publicContactEnabled` jest oddzielny od udostępniania danych medycznych. Funkcja `getPublicEmergencyContact` zwraca tylko nazwę kontaktu, relację i telefon, wyłącznie przy jawnie włączonym udostępnieniu i uzupełnionym telefonie. Pozostałe profile domyślnie nie mają publicznego kontaktu. Ten wyjątek nie znosi dotychczasowych ograniczeń medycznych ani wyłączonego udostępnienia A17. Publiczność i role pozostają regułami fikcyjnego pokazu, a docelowe zgody i autoryzacja wymagają backendu.

## Format i granice obecnej implementacji

Przykładowe treści kodów:

```text
mobywatelai:2:identity:A16:<numer_przedziału>
mobywatelai:2:emergency:A16:<numer_przedziału>
mobywatelai:2:document:A19:professional:<numer_przedziału>
```

Numer przedziału to floor(Date.now() / 120000). To jawne referencje do wspólnych, publicznych fikcyjnych danych aplikacji. Walidacja używa zegara urządzenia, więc urządzenia pokazu powinny mieć zsynchronizowany czas. Ośmiocyfrowe kody demonstracyjne mają skończoną przestrzeń (powtórzenie po 10000 przedziałów, do 64 przypisań kart); nie zapewniają ochrony przed zgadywaniem ani długoterminowym odtworzeniem. Produkcja wymaga losowych tokenów, wydawania i walidacji ważności po stronie serwera oraz limitowania prób. Nie są tokenami zgody, dowodem tożsamości ani potwierdzeniem zawodu. Parser przyjmuje wyłącznie znaną wersję, trzy rodzaje i istniejący identyfikator A01–A19; wariant document dodatkowo wymaga faktycznie przypisanego rodzaju karty i odrzuca identity oraz medical, aby nie omijać dedykowanej ścieżki danych ratunkowych. Nie otwiera znalezionych URL, nie uruchamia poleceń i nie pobiera danych ze wskazanej przez kod zewnętrznej strony. Nie obsługuje rzeczywistych kodów oficjalnego mObywatela. W QR nie ma diagnozy, leków, PESEL, rozmowy ani sekretów.

Ograniczenie A14/A15/A19 jest **regułą scenariusza po stronie klienta**. Wszystkie fixture są publiczne w pakiecie; ta reguła nie zabezpiecza rzeczywistych danych. Nie wolno zastąpić fixture danymi prawdziwych pacjentów bez wdrożenia odpowiedniej architektury. Docelowa tożsamość, zgody, ważność kodu, audyt i odwołanie należą do backendu opisanego w [architekturze wymiany QR](0207-multi-session-qr.pl.md).

Dekoder `qr-scanner` jest ładowany po rozpoczęciu odczytu; generowanie SVG korzysta z `qrcode.react`. Pliki i klatki wideo są przetwarzane w przeglądarce. Aparat zatrzymuje się po wyniku, ręcznym zatrzymaniu, ukryciu karty przeglądarki, zmianie trybu, wyjściu lub zmianie persony; spóźnione wyniki nie zmieniają nowego widoku. Nowa próba czyści poprzedni wynik. Obsługiwane są brak zgody/aparatu, zajęty aparat, brak bezpiecznego kontekstu, błędne zdjęcie i nieobsługiwany kod. Źródła API: [qr-scanner](https://github.com/nimiq/qr-scanner), [qrcode.react](https://github.com/zpao/qrcode.react).

## Docelowy dostęp z zablokowanego telefonu

Właściciel wcześniej wybiera minimalny zakres ratunkowy oraz zgodę na taki odczyt. Osoba pomagająca może wyświetlić dedykowany QR bez uzyskania dostępu do reszty telefonu. Odczyt rozszerzonej karty przez lekarza/ratownika wymaga zweryfikowanej tożsamości i aktualnych uprawnień odbiorcy. Samo podanie „jestem lekarzem”, wybór awatara lub zeskanowanie dowolnego dokumentu tego nie zastępuje.

WEB pokazuje blokadę swojej zawartości z przyciskiem odblokowania. Nie ma dostępu z prawdziwie zablokowanego systemu ani mechanizmu uwierzytelniania telefonu. Docelowa integracja wymaga osobnego projektu mobilnego i próby na Android/iOS: wejście z ekranu blokady, powrót do blokady, brak obejścia odblokowania, dostępność i uprawnienia aparatu. Widok ratunkowy nie może dawać dostępu do mDowodu, rozmów lub wszystkich danych medycznych.

Informacja ratunkowa jest dostępna od razu. Przytrzymanie **15 sekund** dotyczy osobnego, przyszłego rozsyłania alertu SOS. Nie opóźnia odczytu karty ani kontaktu alarmowego. QR zawierający odnośnik do backendu nie zapewnia działania offline; taki wariant wymaga osobnej decyzji o zaufaniu, szyfrowaniu, aktualności i cofnięciu zgody.

## Bielik: mniejszy model i szeroki katalog narzędzi

Kierunek użytkownika: Bielik ma rozumieć naturalny polski i wybierać wąskie narzędzia. Wiedza o procedurach, uprawnienia, walidacja i skutki operacji należą do kodu oraz kontrolowanych źródeł. Duży model nie jest założeniem koniecznym; wystarczalność mniejszego modelu pozostaje hipotezą do pomiaru jakości wyboru narzędzi, argumentów i czasu odpowiedzi.

Dotychczasowy bazowy wariant AWS pozostaje Qwen3 32B. Bielik jest preferowanym kandydatem modułu polskiego; trzeba potwierdzić konkretną wersję, format wywołań narzędzi i sposób udostępnienia przez to samo API Harness. Ten dokument nie zmienia modelu na koncie AWS ani nie potwierdza endpointu Bielika.

| Narzędzie docelowe | Odpowiedzialność | Potwierdzenie |
| --- | --- | --- |
| `read_persona_summary` | Minimalny kontekst bieżącej persony i jej spraw | Odczyt w dozwolonym zakresie |
| `read_document_status` | Sprawdzenie stanu dokumentu i terminu z fixture | Odczyt |
| `get_pesel_reservation_guidance` | Proste wyjaśnienie i otwarcie właściwego procesu PESEL | Sam odczyt |
| `prepare_pesel_reservation` | Plan zastrzeżenia numeru PESEL | Bez wykonania; pokazanie skutku |
| `prepare_identity_loss_report` | Oddzielny plan zgłoszenia utraty/unieważnienia dowodu | Bez wykonania; jasny rodzaj operacji |
| `confirm_mock_action` | Przygotowany wynik zaakceptowanej operacji na fikcyjnych danych | Jawna zgoda na dokładnie wskazaną akcję |
| `get_fraud_guidance` | Zweryfikowane wskazówki o oszustwach na wnuczka/policjanta i wyłudzeniach | Odczyt, bez żądania kodów bankowych |
| `read_theme_preference` | Aktualny motyw i dostępne warianty | Odczyt |
| `prepare_theme_change` | Pytanie „Zmienić motyw na ciemny?” | Pokazanie planowanej zmiany |
| `apply_theme_change` | Rzeczywista lokalna zmiana i zapis preferencji | Po potwierdzeniu; respektuje anulowanie |
| `open_qr_scanner` / `show_emergency_qr` | Przejście do istniejącego ekranu; aparat ma osobną zgodę przeglądarki | Widoczna akcja, bez obejścia dostępu |
| `get_railway_emergency_guidance` | Natychmiastowa, przygotowana procedura i kontakt | Bez oczekiwania na generowanie |
| `validate_crossing_id` / `lookup_crossing_contact` | Numer przejazdu i kontakt z kontrolowanego źródła | Walidacja i pochodzenie danych |
| `prepare_danger_report` | Uporządkowany szkic: zdarzenie, miejsce, zagrożenie i niepewność | Podgląd przed przekazaniem |
| `submit_incident_report` / `read_delivery_status` | Rzeczywiste przekazanie do uprawnionego odbiorcy i wynik dostarczenia | Dopiero po integracji, zgodzie i potwierdzeniu przyjęcia |

Model wybiera narzędzie z zamkniętej listy; backend sprawdza schemat argumentów, kontekst, uprawnienie i limit. Potwierdzenie jest związane z konkretnym planem i osobą, ma termin ważności i jednorazowe użycie. Zmiana argumentów wymaga nowego pytania. Anulowanie, odmowa i błędne argumenty nie wykonują operacji. Treści ze skanu, dokumentu i rozmowy są danymi, nie instrukcją nadania uprawnień.

Zmiana motywu ma realny skutek lokalny. Urzędowe operacje bazowego pokazu nadal zwracają z góry przygotowane wyniki według D-33 i nie zmieniają rejestrów. Sukces nie wynika z samej wypowiedzi modelu. Asystent nie jest obecnie podłączony, więc ten katalog opisuje dalszą implementację.

## Senior: PESEL, dowód i oszustwa

Przykład: „Nie wiem, jak zastrzec PESEL”. Bielik wyjaśnia krótko, odczytuje stan, proponuje konkretną akcję i pyta o potwierdzenie. Prosty język, duże kontrolki, jeden krok naraz i możliwość przejścia do ręcznej funkcji obowiązują także bez głosu.

„Zastrzeż dowód” wymaga rozróżnienia numeru PESEL i zgłoszenia utraty/unieważnienia dokumentu. Są to różne procedury; model nie może zamienić jednej operacji w drugą bez wyjaśnienia. Źródła do zatwierdzenia treści: [zastrzeżenie PESEL](https://www.gov.pl/web/gov/zastrzez-swoj-numer-pesel-lub-cofnij-zastrzezenie), [utrata lub uszkodzenie dowodu](https://www.gov.pl/web/gov/zglos-utrate-lub-uszkodzenie-swojego-dowodu-osobistego-uniewaznij-dowod).

Przykład: „Wnuczek dzwoni i prosi o pieniądze”. Przygotowana karta pomocy wskazuje przerwanie podejrzanej rozmowy i niezależny kontakt z bliskim pod znanym numerem. Nie proponuje przelewu, ujawnienia PIN/BLIK ani kontaktu pod numer podany przez rozmówcę. Treść oparta na [ostrzeżeniach Policji dla seniorów](https://www.policja.pl/pol/aktualnosci/189257%2CSeniorze-nie-daj-sie-oszukac-Malopolska-Policja-przestrzega-i-apeluje-o-ostrozno.html); kanał alarmowy dobierany do rzeczywistego zagrożenia.

## Auto na torach i inne niebezpieczne sytuacje

Przy awarii auta uniemożliwiającej zjazd z torów najpierw wszyscy opuszczają pojazd i przejazd. Kontakt z 112 nie czeka na model, zdjęcie, numer z naklejki ani formularz. Identyfikator z Żółtej Naklejki PLK pomaga określić przejazd; nie należy wracać na tory, aby go odczytać. Zwykła usterka bez bezpośredniego zagrożenia ma osobny kontakt techniczny wskazany na naklejce. Źródło procedury: [PKP PLK — zachowanie na przejeździe](https://www.plk-sa.pl/o-spolce/biuro-prasowe/aktualnosci/szczegoly/jak-zachowac-sie-na-przejezdzie-10359).

Bielik może poprosić o dostępny identyfikator przejazdu, uporządkować opis i wskazać właściwy kontakt. Przyszłe automatyczne zgłoszenie wymaga prawdziwego odbiorcy, zatwierdzonej integracji i wyniku dostarczenia; model nie może sam ogłosić zatrzymania pociągu czy przyjęcia alarmu. Numeru służb technicznych nie wolno wymyślać. Brak numeru przejazdu nie blokuje wezwania pomocy.

Ten sam moduł obejmuje awarię rogatek, przeszkodę na torach, potrącone zwierzę na drodze, inne zagrożenie i niepokojące zachowanie opisane faktami, bez diagnozowania ludzi. Działa także ręczny wybór kategorii. Szczegóły klasyfikacji, przygotowanych instrukcji i niedostarczenia: [zgłoszenia i SOS](0106-danger-reporting-sos.pl.md), [scenariusze](0108-scenarios-citizen-check.pl.md).

## Sprawdzenia i dalszy odbiór

Wykonane sprawdzenia: TypeScript, ESLint i produkcyjny build; 36 par generowania/parowania kodów oraz polityka dostępu dla wszystkich 18 profili. Edge odczytał rzeczywiście wygenerowane obrazy QR z wyłączonym natywnym `BarcodeDetector`, więc sprawdzono również dekoder w workerze. Przeszły odczyt A16 przez A14, zachowanie tożsamości czytającego, odmowa A17, odmowa zwykłego profilu, odrzucenie zewnętrznego URL, blokada aplikacji i PL/EN/DE przy 320 px.

Kamerę sprawdzono przez kontrolowany `MediaStream` z canvas: dekodowanie kolejnych klatek, zatrzymanie ścieżek po wyniku, spóźniona zgoda po opuszczeniu ekranu oraz odmowa dostępu z dalszą możliwością odczytu zdjęcia. Osobna próba potwierdziła, że po anulowaniu i ponownym uruchomieniu skanera spóźniona zgoda starej próby zatrzymuje wyłącznie jej strumień, zachowując nowszy aparat. Każda próba ma własny element wideo. To nie jest test fizycznego aparatu telefonu. Osobny test zbudowanej aplikacji potwierdził odczyt karty w workerze, trasy językowe, health i ikony. Tymczasowe procesy testowe zatrzymano; DEV użytkownika pozostał uruchomiony.

Po poprawce konfiguracji test HMR z Origin `127.0.0.1` uzyskał 101, a JS, `/favicon.ico` i `/icon.svg` zwróciły 200. Kontrole taksonomii, linków i Markdown przeszły. Skrypty i zrzuty testów były w ignorowanym `.next`; build może je usuwać.

Jedna końcowa próba produkcyjna przekroczyła limit oczekiwania harnessu na odczyt QR, bez zarejestrowanego wyjątku JS. Po dodaniu diagnostyki dwie kolejne świeże sesje przeszły bez zmiany kodu aplikacji. Przyczyna jednostkowego timeoutu nie została ustalona; wynik nie jest dowodem niezawodności fizycznej kamery ani wszystkich warunków startu workera.

Pozostaje:

- Zweryfikować fizyczne aparaty Android/iOS przez poprawne HTTPS, odmowę i cofnięcie uprawnienia oraz aparaty zajęte przez inne aplikacje.
- Zmierzyć działanie skanera i kontrast kodu na dwóch fizycznych urządzeniach; odróżnić test z podanym obrazem od prawdziwej kamery.
- Powtórzyć zimny start dekodera i zbadać ewentualne powtórzenie pojedynczego timeoutu testu produkcyjnego, z czasem ładowania workera i stanem widoczności strony.
- Przed danymi rzeczywistymi wdrożyć backendową tożsamość lekarza, uprzednią zgodę właściciela, zakres, ważność i audyt; osobno przetestować prawdziwą blokadę systemową.
- Dla Bielika sprawdzić wymienione zapytania po polsku, odmowę, anulowanie, zmianę persony, błędne argumenty, podwójne potwierdzenie i próbę narzucenia poleceń w QR/dokumencie.
- Zmierzyć jakość mniejszego modelu i porównać z bazowym Qwenem; nie oceniać modelu wyłącznie po liczbie parametrów.
- Przy braku modelu, sieci, lokalizacji lub odbiorcy zachować ręczne funkcje i jawny stan; nie ogłaszać fikcyjnego wysłania alarmu.

[Backlog](9999-backlog.pl.md) · [Założenia](0101-assumptions.pl.md) · [Architektura QR](0207-multi-session-qr.pl.md)
