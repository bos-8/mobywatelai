---
brief: 'Działający skaner QR i fikcyjna karta ratunkowa oraz wymagania dla Bielika z narzędziami, pomocy seniorom i zgłoszeń zagrożeń.'
tags: [qr, emergency, bielik, tools, consent, accessibility, reporting]
---

# QR ratunkowy i Bielik z narzędziami

## Stan wykonania

| Obszar | Stan |
| --- | --- |
| Skan QR aparatem | Zaimplementowany w WEB; żądanie zgody dopiero po naciśnięciu „Włącz aparat”, preferowana kamera tylna |
| QR ze zdjęcia | Zaimplementowany, lokalne dekodowanie pliku do 10 MB; alternatywa przy braku aparatu lub zgody |
| Własny QR mDowodu | Zaimplementowany dla A01–A18; odczyt fikcyjnego imienia, nazwiska i wieku |
| Ratunkowy QR A16 | Zaimplementowany; odczyt przez A14, A15 lub właścicielkę, bez podmiany profilu czytającego |
| Brak zgody A17 | Zaimplementowana odmowa, również dla profilu lekarza |
| Blokada wewnątrz aplikacji | Zaimplementowany ekran z wejściem do QR ratunkowego; powrót nadal prowadzi do blokady |
| Systemowa blokada Android/iOS, prawdziwe uprawnienia lekarza | Docelowe wymaganie; nie jest funkcją tego WEB |
| Rozmowa z Bielikiem i wykonanie narzędzi przez Harness | Wymagania i backlog; model nie został podłączony |
| Rzeczywiste zgłoszenie służbom, rejestry urzędowe, SOS i alerty offline | Brak integracji; aplikacja nie deklaruje ich wykonania |

## Próba na dwóch urządzeniach

1. Na komputerze wybrać **A16 — Aleksandra Zając**. U góry panelu/menu telefonu nacisnąć „Zablokuj telefon”, a następnie na ekranie blokady „Karta ratunkowa”. Przycisk menu zmienia się na „Odblokuj”; menu mobilne pozostaje dostępne także na ekranie blokady. Nie trzeba odblokowywać pozostałej części aplikacji, aby pokazać ratunkowy QR.
2. Na telefonie otworzyć aplikację przez działające HTTPS w tej samej sieci. W panelu wybrać **A14 — Ewa Piotrowska** albo **A15 — Piotr Grabowski**.
3. Otworzyć ikonę skanera w nagłówku, wybrać „Włącz aparat” i zeskanować kod z komputera. Alternatywnie wczytać zdjęcie kodu.
4. Podgląd pokazuje kartę A16, a czytający pozostaje A14/A15. Wybór innej persony czy zamknięcie ekranu usuwa bieżący wynik i zatrzymuje aparat.
5. Powtórzyć ze zwykłym profilem A04: odczyt karty innej osoby jest odrzucony. Kod A17 jest odrzucany niezależnie od czytającego, ponieważ udostępnienie jest wyłączone.

Kliknięcie każdej karty otwiera jej szczegóły wysuwane od dołu, z polami właściwymi dla rodzaju dokumentu i profilu. W mDowodzie są numer, termin i status według daty scenariusza; pozostałe karty pokazują m.in. dane pojazdu, kategorii, szkoły, rodziny, świadczenia lub zdrowia. Własny QR jest dostępny przyciskiem „Pokaż kod QR” w szczegółach mDowodu albo przez skaner i „Mój mDowód”. Karta zdrowia ma przycisk „Pokaż kod ratunkowy”. Powrót z QR zachowuje otwarty dokument. Tryb blokady udostępnia wyłącznie ratunkowy wariant własnej karty. Preferencja ograniczonego ruchu wyłącza animację.

## Zakres danych ratunkowych

Nowy fixture A16 jest całkowicie fikcyjny, podobnie jak pozostałe dane postaci:

| Pole | Przykład A16 | Znaczenie |
| --- | --- | --- |
| Osoba | Aleksandra Zając, 26 lat | Wiek według daty odniesienia katalogu person |
| Choroba | Padaczka | Stały wpis, bez diagnozy aktualnego zdarzenia |
| Przyjmowany lek | Lamotrygina | Przykład danych profilu, bez dawki, zalecenia leczenia lub zmiany leku |
| Grupa krwi | 0 Rh+ | Deklarowana, bez potwierdzenia medycznego |
| Alergie | Nie podano | Nie oznacza braku alergii |
| Osoba do powiadomienia | Joanna Zając, siostra, `ICE-A16` | Numer telefonu pozostaje nieuzupełniony; nie wykonuje się połączenia |
| Pochodzenie i aktualność | Posiadacz karty; niepotwierdzone | Brak pozornego potwierdzenia przez lekarza lub rejestr |

A17 zawiera przykład cukrzycy i insuliny, lecz wyłączone udostępnienie uniemożliwia pokazanie danych przez QR. Pozostałe profile nie otrzymują automatycznie wymyślonych chorób ani leków. Karta nie generuje instrukcji leczenia, nie wyznacza dawek i nie interpretuje grupy krwi jako wyniku badania. Docelowe pola obejmują także istotne alergie, urządzenia medyczne, potrzeby komunikacyjne i datę aktualizacji; katalog: [zdrowie i moduły](0109-health-card-modules.pl.md).

## Format i granice obecnej implementacji

Przykładowe treści kodów:

```text
mobywatelai:1:identity:A16
mobywatelai:1:emergency:A16
```

To jawne referencje do wspólnych, publicznych fikcyjnych danych aplikacji. Nie są tokenami zgody, dowodem tożsamości ani potwierdzeniem zawodu. Parser przyjmuje wyłącznie znaną wersję, dwa rodzaje i istniejący identyfikator A01–A18. Nie otwiera znalezionych URL, nie uruchamia poleceń i nie pobiera danych ze wskazanej przez kod zewnętrznej strony. Nie obsługuje rzeczywistych kodów oficjalnego mObywatela. W QR nie ma diagnozy, leków, PESEL, rozmowy ani sekretów.

Ograniczenie A14/A15 jest **regułą scenariusza po stronie klienta**. Wszystkie fixture są publiczne w pakiecie; ta reguła nie zabezpiecza rzeczywistych danych. Nie wolno zastąpić fixture danymi prawdziwych pacjentów bez wdrożenia odpowiedniej architektury. Docelowa tożsamość, zgody, ważność kodu, audyt i odwołanie należą do backendu opisanego w [architekturze wymiany QR](0207-multi-session-qr.pl.md).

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
