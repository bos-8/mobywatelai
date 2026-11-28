---
brief: 'Kierunek funkcji Zgłoś sytuację niebezpieczną: LLM, SOS medyczny, minimalna karta zdrowia i zagrożenia na przejazdach.'
tags: [sos, safety, ai, reporting, railway, offline]
---

# Zgłoś sytuację niebezpieczną

## Status

Użytkownik wskazał jedno wejście tekstowe, po którym LLM dobiera dalszy przebieg i działania. Zgłoszone scenariusze obejmują zasłabnięcie, wypadek, medyczny SOS z kartą dostępną bez odblokowania telefonu oraz zagrożenie lub awarię na przejeździe kolejowym. Nie zaimplementowano tych funkcji, wysyłania alarmów, rzeczywistych połączeń ani integracji ze służbami. Poniższy przepływ, nazwy narzędzi i kontrakty są propozycją projektową.

Medyczny SOS rozszerza wcześniejsze pomysły. IDEA-01 wciąż dotyczy awaryjnej ścieżki po utracie telefonu lub dokumentów; medycznego SOS nie należy utożsamiać z zastrzeganiem PESEL.

## Wspólne wejście i rola LLM

W uzgodnionym bazowym demo dane zdarzeń i wyniki narzędzi są mockowane, a odpowiedź LLM jest rzeczywiście generowana. Zgłoszenie kolejowe, wezwanie pomagającego i inne działania zewnętrzne mają przygotowany wynik DEMO i nie powiadamiają prawdziwych służb. Dalsze opisy integracji, blokady ekranu i komunikacji offline wyznaczają przyszły zakres do weryfikacji; nie są warunkiem uznania stałych mocków za gotowe. Wymiana QR między urządzeniami ma odrębny techniczny stan, opisany w [architekturze sesji](0207-multi-session-qr.pl.md).

1. Widoczne wejście **Zgłoś sytuację niebezpieczną** i dostępna niezależnie ścieżka **Zadzwoń 112**. Kontakt alarmowy nie czeka na model ani na przytrzymanie przycisku rozsyłania SOS.
2. Użytkownik opisuje sytuację. Wariant tekstowy jest bazą; mikrofon wymaga późniejszej integracji głosu. Lokalizacja jest pozyskiwana za zgodą lub podawana ręcznie, z widocznym źródłem i możliwością poprawy.
3. LLM proponuje kategorię i wybiera narzędzia z zamkniętego katalogu. Może przygotować opis, wskazać brakujące dane, odczytać zatwierdzoną instrukcję i dopasować typ zgłoszenia. Nie jest jedyną bramką dostępu do pomocy ani źródłem dowolnych instrukcji medycznych.
4. Backend waliduje argumenty, uprawnienia, sesję i odbiorcę. Stan wymagający działania zewnętrznego trafia do karty potwierdzenia: co zostanie przekazane, komu i z jaką lokalizacją. Czytanie niesekretnych instrukcji nie wymaga takiego potwierdzenia.
5. Po świadomej aktywacji użytkownika backend wykonuje dozwoloną akcję. UI pokazuje odrębnie przygotowanie, próbę wysłania, potwierdzenie przyjęcia i błąd. Odebranie zgłoszenia nie oznacza przyjazdu pomocy. Przygotowany proces mockowany może zwrócić swój ustalony wynik; brak gotowego procesu daje komunikat niedostępności. Nie dodaje się etykiet DEMO na kartach lub w odpowiedzi LLM — jedyne oznaczenie trybu jest przy godzinie według D-37.

Proponowane moduły mieszczą się w uzgodnionym Next.js SERVER i Harness. Nie dodaje się nowej usługi tylko na potrzeby samej klasyfikacji. Model nie tworzy sam adresów odbiorców ani numerów telefonów; pochodzą z kontrolowanych źródeł.

## Kategorie i dozwolone rezultaty

| Opis użytkownika | Scenariusz | Dozwolony przebieg demonstracji |
| --- | --- | --- |
| „Ktoś zasłabł” lub „miałem wypadek” | SOS medyczny | Natychmiastowa ścieżka 112, zatwierdzona karta pomocy i opcjonalny alarm do zapisanych odbiorców demo |
| „Auto stoi na torach” | Bezpośrednie zagrożenie na przejeździe | Ścieżka 112, identyfikacja przejazdu, przygotowanie krótkiego opisu dla operatora |
| „Rogatka jest uszkodzona” bez opisu bezpośredniego zagrożenia | Usterka infrastruktury | Wyjaśnienie różnicy, kontakt techniczny z właściwej naklejki i podgląd zgłoszenia |
| „Na jezdni leży potrącone zwierzę” | Zdarzenie drogowe lub niepilne usunięcie zwierzęcia | Rozróżnienie zagrożenia ruchu/kolizji od zgłoszenia do właściwego zarządcy drogi lub gminy; bez wymogu zdjęcia i kontaktu ze zwierzęciem |
| „Ktoś zachowuje się niepokojąco” | Zagrożenie wymagające opisu faktów | Co się dzieje, gdzie i czy ktoś jest zagrożony; pilny kontakt 112 albo właściwy kanał niepilny, bez diagnozowania obserwowanej osoby |
| „Nie wiem, co się stało” | Sytuacja nieokreślona | Łatwy wybór kategorii i dostęp do 112; brak automatycznego uznania sytuacji za niegroźną |

Przy dwuznacznym opisie należy dopytać krótko, bez blokowania kontaktu alarmowego. Niedziałający model lub internet nie może usuwać ręcznego wyboru i przygotowanych wcześniej instrukcji dostępnych lokalnie.

## SOS medyczny, karta i QR

Działa już skaner aparatu/zdjęcia i odczyt fikcyjnej karty A16, z lekami, chorobą, deklarowaną grupą krwi i kontaktem. Blokada jest ekranem wewnątrz WEB. Prawdziwe uprawnienia lekarza, systemowa blokada, alerty i przekazanie zgłoszenia pozostają wymaganiami: [zakres QR oraz narzędzia Bielika](0112-qr-emergency-bielik-tools.pl.md).

Wymagania użytkownika:

- Role poszkodowanego, świadka i pomagającego; przypadek zasłabnięcia oraz wypadku konkretnej osoby.
- Minimalne informacje medyczne dostępne bez odblokowania telefonu, jeśli właściciel wcześniej je udostępnił.
- Karta/QR osoby z padaczką i warianty innych chorób, pozwalające odczytać informację i wcześniej przygotowaną instrukcję pomocy.
- Dobrowolne powiadamianie pobliskich lekarzy/pomagających; wariant braku internetu.
- Aktywacja rozsyłania SOS przytrzymaniem przez **15 sekund**.

Proponowane reguły:

- Karta zawiera tylko jawnie wybrane przez właściciela dane alarmowe: np. chorobę istotną dla pomocy, ważną alergię, kontakt alarmowy i datę aktualizacji. Bez pełnego PESEL, adresu, historii leczenia czy wszystkich dokumentów. Dostępność publiczna takiej karty wymaga osobnego projektu zgód, prywatności i odwoływania udostępnienia.
- Nie zakładać, że skan zwykłego dokumentu tożsamości ujawnia diagnozę. Wymagany jest dedykowany, dobrowolnie udostępniony kod karty ratunkowej. Dane deklarowane przez właściciela mają odrębną informację o pochodzeniu; karta nie jest automatycznym rozpoznaniem aktualnego zdarzenia.
- Instrukcje medyczne muszą być wcześniej zatwierdzone merytorycznie i wersjonowane. Model może wskazać właściwą kartę, lecz nie tworzy doraźnie nowego algorytmu leczenia.
- Informacje ratunkowe są dostępne bez 15-sekundowego oczekiwania. Przytrzymanie dotyczy rozesłania alertu: widoczny postęp, puszczenie anuluje, jedna aktywacja daje jedno zgłoszenie. Potrzebna dostępna alternatywa dla osoby niemogącej utrzymać nacisku. Ocena 15 sekund w użyciu alarmowym pozostaje warunkiem projektu i testu, nie zatwierdzonym standardem medycznym.
- Lekarz/ratownik dobrowolnie włącza odbiór alertów. Docelowo trzeba sprawdzić kwalifikacje, dostępność i zgodę; sam wybór persony „lekarz” nie daje uprawnień. Powiadomienie do lokalnego ochotnika nie zastępuje kontaktu z numerem alarmowym.
- Odczyt offline wymaga danych lub instrukcji na urządzeniu. Kod zawierający wyłącznie URL wymaga sieci do pobrania treści; sam QR nie zapewnia dostępu offline. Publiczna kopia danych może przetrwać cofnięcie zgody, co trzeba uwzględnić w decyzji o formacie.

Numer 112 jest oficjalną ścieżką zgłoszeń alarmowych; możliwość połączenia nie wynika z działania naszego LLM. [Numer alarmowy 112](https://www.gov.pl/web/numer-alarmowy-112/numeralarmowy112).

Szczegółowy [katalog chorób i modułów karty zdrowia](0109-health-card-modules.pl.md) obejmuje m.in. padaczkę, cukrzycę, astmę, POChP, choroby serca i hemofilię. Rozdziela rozpoznania, alergie, leki, urządzenia oraz preferencje komunikacyjne. To propozycje danych i funkcji; nie oznaczają zatwierdzonych instrukcji medycznych ani nowej zgody na ujawnienie diagnozy.

## Ograniczenia obecnego WEB i praca offline

Obecny podgląd Next.js nie ma zaimplementowanego dostępu z systemowej blokady ekranu, lokalnego rozgłaszania SOS ani powiadamiania cudzych telefonów offline. W demonstracji można pokazać przygotowany ekran blokady i kontrolowane urządzenia; oznaczenie trybu pozostaje wyłącznie przy godzinie według D-37, a zakres symulacji jest opisany w dokumentacji.

Łączność między urządzeniami bez internetu jest technicznie możliwa np. przez Nearby Connections, wykorzystujące Bluetooth/BLE/Wi-Fi. To kandydat do osobnej próby mobilnej, nie potwierdzona zdolność aktualnego WEB. Trzeba sprawdzić platformy, uprawnienia, działanie w tle, przy blokadzie i bez uruchomionej aplikacji odbiorcy. Brak internetu, brak sieci komórkowej, wyłączone radio i brak pobliskich odbiorców to różne stany. [Dokumentacja Nearby Connections](https://developers.google.com/nearby/connections/overview).

Tryb offline nie może deklarować wykonania zdalnego zgłoszenia ani wywołania modelu AWS bez połączenia. Lokalna karta i przygotowanie opisu mogą mieć własny niezależny tryb pracy. Mechanizm wezwania pomocy wymaga dowodu dostarczenia lub jawnego braku odbiorcy.

## Zgłoszenia kolejowe i Żółta Naklejka PLK

W oficjalnym opisie PKP PLK rozróżniono zagrożenie życia lub zdrowia, wymagające 112, oraz nieprawidłowości i awarie bez bezpośredniego zagrożenia, zgłaszane pod numer techniczny. Naklejka identyfikuje przejazd i podaje właściwe kontakty. [PKP PLK: jak zachować się na przejeździe](https://www.plk-sa.pl/o-spolce/biuro-prasowe/aktualnosci/szczegoly/jak-zachowac-sie-na-przejezdzie-10359).

Sugerowany przebieg:

1. Rozdzielić **zagrożenie/wypadek/przeszkodę na torach** od **usterki technicznej bez bezpośredniego zagrożenia**. Dostęp do kontaktu alarmowego jest natychmiastowy, bez 15-sekundowego przytrzymania.
2. Identyfikator przejazdu z Żółtej Naklejki można wpisać ręcznie. Odczyt zdjęcia jest późniejszym zadaniem OCR; nie zakładać, że każda istniejąca naklejka ma QR. Oficjalnie numer identyfikacyjny ma dziewięć cyfr. [Informacja o Żółtej Naklejce](https://www.gov.pl/web/dolnoslaski-uw/zolta-naklejka).
3. Przygotować opis: co blokuje przejazd, czy są osoby zagrożone, identyfikator i lokalizacja z oznaczeniem niepewności. Pokazać użytkownikowi rozpoznane dane; model nie może dopisać niezaobserwowanych faktów.
4. Pokazać właściwy kontakt z kontrolowanego źródła. Różne przejazdy mogą mieć różne numery techniczne; nie hardkodować jednego fikcyjnego numeru dla wszystkich.
5. Nie deklarować zatrzymania ruchu pociągów, przekazania zgłoszenia PLK ani powiadomienia dyżurnego bez rzeczywistej integracji i potwierdzenia. Zdjęcie i rozmowa z modelem nie mogą być warunkiem przejścia do kontaktu alarmowego. Materiał dla użytkownika powinien opierać się na oficjalnej procedurze i nie wymagać wejścia na tory dla zrobienia zdjęcia.

Przypadki drogowe i niepokojące zachowanie rozwija [katalog scenariuszy SC-03/SC-04](0108-scenarios-citizen-check.pl.md), z oficjalnymi źródłami wyboru kanału. Proponowany Obywatel Check opisuje również pochodzenie grupy krwi, kontakt ICE i dobrowolną kartę SOS; nie tworzy automatycznie nowej zgody na udostępnienie danych.

## Proponowany kontrakt działań

Plan LLM: kategoria zdarzenia, opis oparty na danych wejściowych, brakujące informacje, dane lokalizacji z pochodzeniem, identyfikator instrukcji, identyfikator dozwolonej akcji oraz argumenty. Backend odrzuca nieznany identyfikator i nieprawidłowe dane. Nie wystarczy ogólne pole „wykonaj dowolne działanie”.

Katalog przykładowych narzędzi: `read_emergency_card`, `get_approved_guidance`, `prepare_incident_report`, `lookup_crossing_contact`, `request_demo_responder_alert`. Ostatnie wymaga jawnej aktywacji; rzeczywiste `submit_incident_report` można dodać dopiero po zapewnieniu uprawnionego odbiorcy i kontraktu integracji. Wywołania pozostają związane z sesją, jedną operacją i historią jej wyników.

Proponowane stany: szkic → oczekiwanie na aktywację → próba dostarczenia → potwierdzone przyjęcie / błąd / brak sieci / brak odbiorcy / anulowane. Próba ponowienia nie tworzy kolejnego alarmu, a odbiorca nie dostaje niepotrzebnych danych zdrowotnych.

## Warunki odbioru i dalsze decyzje

- Osobny test dla zasłabnięcia, wypadku konkretnej osoby, padaczki, innej karty zdrowia, auta na torach, usterki rogatki i niejasnego opisu.
- Sprawdzić błąd modelu, złą klasyfikację, nieaktualną instrukcję, błędny numer przejazdu, odmowę lokalizacji, cofniętą zgodę, przerwany hold i duplikat zgłoszenia.
- Zweryfikować: 112 i ręczny wybór bez modelu; karta bez opóźnienia; 15 sekund tylko dla odpowiedniej akcji; powiadomienie nie jest potwierdzeniem przyjazdu; brak rzeczywistego wysyłania z demo.
- Wybrać pierwsze demonstracyjne przypadki oraz osobno zdecydować o próbie natywnej, danych publicznej karty, formacie QR, czasie hold i odbiorcach alarmów. Te decyzje nie zmieniają domyślnie istniejącej architektury AWS.

[Projekt](0100-project.pl.md) · [Profile](0105-demo-personas.pl.md) · [Pomysły](0103-feature-ideas.pl.md) · [Backlog](9999-backlog.pl.md)
