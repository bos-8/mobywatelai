---
brief: 'Realistyczne scenariusze rozmów z asystentem: analiza mocku, drzewa decyzji, przykłady dialogów i kryteria przyszłej implementacji.'
tags: [llm, scenarios, conversation, tools, safety, mock, decision-tree]
---

# Scenariusze rozmów z LLM

## Cel i stan

To specyfikacja do późniejszej implementacji z Bielikiem lub Qwenem. Dokument opisuje rozmowy, rozgałęzienia i działania aplikacji; **nie oznacza podłączenia modelu, rejestrów, ubezpieczyciela ani służb**. Uzupełnia [scenariusze i Obywatel Check](0108-scenarios-citizen-check.pl.md) oraz [katalog narzędzi Bielika](0112-qr-emergency-bielik-tools.pl.md).

Analiza dotyczy kodu pobranego projektu `mobywatel-ai`, sąsiadującego z tym repozytorium. Nie uruchamiano jego serwera ani płatnych wywołań modeli. Zachowanie opisane jako znalezione w źródłach wynika z odczytu kodu, nie z testu działającej integracji.

W bieżącym Next.js istnieje wspólne wejście AI/wyszukiwanie, lokalne wyszukiwanie i potwierdzana zmiana motywu. Swobodna rozmowa jest już połączona z Qwenem przez AgentCore Harness. Działają odczyty i kontrolowane karty akcji opisane w [integracji aplikacji](0212-llm-application-integration.pl.md); pełna realizacja poniższych procesów nadal pozostaje specyfikacją. Poczta, powiadomienia i karty mogą służyć jako wejścia do poniższych rozmów.

## Co rzeczywiście jest w projekcie referencyjnym

| Źródło | Znalezione mechanizmy | Znaczenie dla nowej implementacji |
| --- | --- | --- |
| [mockup/scenarios.js](../../mobywatel-ai/mockup/scenarios.js), `S` i `route()` | Skryptowe dialogi i routing po wyrażeniach regularnych: portfel, znaleziony dokument, zastrzeżenie PESEL, stłuczka, kupno auta, urodzenie dziecka, sprawy, pismo, OC, płatność, SMS, punkty i KDR | Gotowe inspiracje do rozmów, ale tryb ten nie wymaga LLM. Regex nie jest docelowym mechanizmem rozstrzygania zagrożenia |
| Ten sam plik, `stluczka`, `stl2`, `stl3` | Pytanie o rannych → dane drugiego kierowcy → wskazanie sprawcy → opis → zdjęcia → potwierdzenie → opcjonalne zgłoszenie szkody | Najpełniejszy przykład drzewa. Warunki mStłuczki są opisane, ale nie wszystkie sprawdzane pytaniami. Brakuje odpowiedzi „nie wiem”, powrotu do alarmu po nowych objawach i jawnego oczekiwania na zgodę drugiego kierowcy |
| [serwer/agent.py](../../mobywatel-ai/serwer/agent.py), `SYSTEM`, `_run` | Prompt, odczyty narzędzi, propozycje odpowiedzi, oczekiwanie na kartę potwierdzenia/QR, wykonanie albo anulowanie akcji | Warto zachować rozdział odczytu, propozycji i wykonania oraz jedną akcję naraz |
| [serwer/narzedzia.py](../../mobywatel-ai/serwer/narzedzia.py) | M.in. `status_pesel`, `zastrzez_pesel`, `moje_dokumenty`, `przyjmij_dane`, `oswiadczenie_kolizji`, `zglos_szkode`, `zglos_incydent_cert`, `zgloszenie`, `karty_uslugi` | Nazwy dokumentują możliwości referencji. Nie są jeszcze API naszego Harnessa |
| [serwer/akcje.py](../../mobywatel-ai/serwer/akcje.py) | Oddzielne `podglad` i `wykonaj`; wyniki i identyfikatory demonstracyjne | Ekran sukcesu nie dowodzi zewnętrznego doręczenia. Oświadczenie pokazuje „obie strony”, ale samo wykonanie nie dowodzi dwóch niezależnych potwierdzeń |
| Przeszukanie plików JS/Python mocku i serwera | Nie znaleziono dedykowanego dialogu auta na torach ani obsługi Żółtej Naklejki PLK; `zgloszenie` obejmuje sanepid, GIOŚ i internet | LLM-02/03 są nowymi scenariuszami. Nie wolno wysyłać każdego zagrożenia przez istniejące ogólne `zgloszenie` |

Nie kopiujemy automatycznie referencyjnych opłat, terminów, danych lokalizacji ani obietnic skutku urzędowego. Nie przenosimy też twierdzenia o potwierdzeniu Face ID jako dowodu prawdziwego uwierzytelnienia w WEB.

## Wspólne zasady rozmowy

1. **Jedno krótkie pytanie na turę**, zwykle z 2–4 odpowiedziami i możliwością wpisania własnych słów. W pytaniach o stan osoby lub zdarzenia dostępne jest „Nie wiem”. Nie pytamy ponownie o informację już podaną.
2. LLM rozpoznaje intencję, wyciąga podane fakty i formułuje wypowiedź. Stan procesu, wymagane dane, uprawnienia i możliwość wykonania akcji kontroluje aplikacja. Sam opis „stłuczka” nie ustala braku rannych ani winy.
3. **Pilna pomoc przerywa zwykły proces.** Przy ujawnionych rannych, przeszkodzie na torach lub bezpośrednim zagrożeniu najpierw dostępna jest przygotowana instrukcja i kontakt alarmowy. Brak modelu, GPS, zdjęcia lub numeru przejazdu nie blokuje tego wejścia. Nie ma 15-sekundowego przytrzymania przed kontaktem 112.
4. Gdy użytkownik już podał istotny fakt, przechodzimy do właściwego węzła. „Auto na torach, wszyscy wysiedli” pomija pytanie o opuszczenie auta; „stłuczka, pasażer krwawi” od razu pomija oświadczenie.
5. Odczyt danych właściciela nie wymaga zgody na zmianę. Zmiana, udostępnienie lub wysłanie mają osobne podsumowanie i jedno jednoznaczne potwierdzenie. Zmiana argumentów unieważnia wcześniejsze potwierdzenie.
6. „Dziękuję, koniec” zamyka rozmowę i ewentualny mikrofon. „Nie teraz” anuluje proponowany krok. Nowa intencja nie zatwierdza poprzedniej operacji. Przerwaną sprawę można wznowić po ponownym sprawdzeniu zmiennych danych.
7. Dane właściciela i wyniki narzędzi pochodzą ze stałych fixtures. Model nie tworzy PESEL-u, choroby, numeru szkody, polisy ani statusu dokumentu. Warianty scenariuszy są jawnie wybieranymi zestawami fixtures, a nie losowaniem podczas rozmowy.
8. Potwierdzona operacja urzędowa w pokazie zwraca przygotowany wynik wariantu; nie zmienia prawdziwego rejestru ani samodzielnie wspólnej bazy postaci. Rozmowy i sesje urządzeń pozostają osobne. Rzeczywista lokalna zmiana motywu jest osobnym, istniejącym zachowaniem UI.
9. UI zachowuje normalne nazwy i teksty; oznaczenie DEMO pozostaje przy godzinie. Komunikat „Opis gotowy” jest poprawny dla szkicu. „Pomoc jest w drodze” wymaga rzeczywistego potwierdzenia, którego ten projekt obecnie nie ma.

Zasady przekazania lokalizacji, opisu i stanu poszkodowanych oparto na [oficjalnych wskazówkach 112](https://www.gov.pl/web/numer-alarmowy-112/jak-zglaszac). Poniższe drzewa są projektem interakcji; nie zastępują rozmowy z operatorem ani dyspozytorem.

## Katalog

| ID | Scenariusz | Główny wybór | Pochodzenie |
| --- | --- | --- | --- |
| LLM-01 | Stłuczka / wypadek | Obrażenia lub niepewność → pomoc; brak obrażeń → kwalifikacja oświadczenia | Rozwinięcie referencji |
| LLM-02 | Auto albo przeszkoda na torach | Możliwy zjazd / unieruchomiony pojazd / świadek | Nowy |
| LLM-03 | Awaria rogatek | Bezpośrednie zagrożenie czy usterka techniczna | Nowy |
| LLM-04 | Zgłoś zagrożenie | Zdarzenie trwa teraz, pilność i typ obserwowanych faktów | Rozszerzenie zgłoszeń |
| LLM-05 | Zwierzę na drodze | Zagrożenie dla ludzi/ruchu czy zgłoszenie lokalne | Nowy |
| LLM-06 | Czy mój PESEL jest zastrzeżony? | Tak / nie / brak aktualnych danych | Rozwinięcie narzędzi referencji |
| LLM-07 | Zgubiony albo znaleziony dowód | Czyj dokument, możliwość odnalezienia i obecny status | Rozwinięcie referencji |
| LLM-08 | Oszustwo na wnuczka / SMS | Zagrożenie trwa; przekazano pieniądze, kod lub dane? | Rozwinięcie referencji |
| LLM-09 | Wygasa dokument / uprawnienie / OC | Co dokładnie wygasa i czy termin już minął | Rozwinięcie spraw i przypomnień |
| LLM-10 | Osoba potrzebuje pomocy i ma QR ratunkowy | Pilna pomoc oraz dozwolony zakres odczytu | Rozwinięcie naszych wymagań SOS |
| LLM-11 | Zmień wygląd / pomóż mi czytać | Konkretna preferencja i potwierdzenie | Rozwinięcie istniejącego UI |
| LLM-12 | Wyjaśnij pismo i pomóż z odpowiedzią | Treść dokumentu, pewność terminu i zakres możliwej czynności | Rozwinięcie referencji |

## LLM-01 — Stłuczka albo wypadek

**Wejście:** „Ktoś wjechał mi w tył”, „Miałem stłuczkę”, przycisk mStłuczka w Usługach. **Pierwsze pytanie przy braku informacji:** „Czy ktoś jest ranny, źle się czuje albo nie masz pewności, czy nic mu nie jest?”. Odpowiedzi: „Tak”, „Nie”, „Nie wiem”.

```mermaid
flowchart TD
  START["Zdarzenie drogowe"]
  INJURY{"Obrażenia lub niepewność?"}
  HELP["Przerwij formalności. Pomoc i 112"]
  DANGER{"Inne bezpośrednie zagrożenie?"}
  ELIGIBLE{"Dwa pojazdy i warunki mStłuczki?"}
  ALTERNATIVE["Alternatywna ścieżka, bez cyfrowego oświadczenia"]
  DATA["Wymiana danych i opis zdarzenia"]
  BOTH{"Obie strony potwierdziły tę samą wersję?"}
  DRAFT["Szkic lub korekta. Brak finalizacji"]
  READY["Oświadczenie gotowe. Osobny wybór zgłoszenia szkody"]
  START --> INJURY
  INJURY -->|"Tak / nie wiem"| HELP
  INJURY -->|"Nie"| DANGER
  DANGER -->|"Tak"| HELP
  DANGER -->|"Nie"| ELIGIBLE
  ELIGIBLE -->|"Nie"| ALTERNATIVE
  ELIGIBLE -->|"Tak"| DATA
  DATA --> BOTH
  BOTH -->|"Nie / oczekiwanie"| DRAFT
  BOTH -->|"Tak"| READY
```

| Węzeł | Warunek lub odpowiedź | Następny krok aplikacji |
| --- | --- | --- |
| 01-A | Ranny, utrata przytomności, złe samopoczucie, „chyba nic, ale boli mnie szyja” albo brak pewności | Ścieżka pomocy; bez zbierania podpisów, fotografowania i ustalania winy. Nie diagnozować „to tylko stres” |
| 01-B | Nikt nie zgłasza obrażeń | Ustalić, czy miejsce jest bezpieczne; nie polecać bezwarunkowo przemieszczania pojazdów ani wychodzenia na jezdnię. Zastosować właściwą zatwierdzoną instrukcję |
| 01-C | Dwa pojazdy; obie strony mają aktywną aplikację i wymagany mDowód; pojazdy zarejestrowane w Polsce; zgodność ról; jest internet | Można przygotować wariant mStłuczki |
| 01-D | Więcej pojazdów, rowerzysta, pieszy, zwierzę lub inne niespełnione warunki | Wyjść z automatycznego mStłuczka. Wyjaśnić konkretny powód i pokazać właściwą alternatywę. Brak aplikacji sam w sobie nie jest alarmem 112 |
| 01-E | Spór co do przebiegu/winy, ucieczka, podejrzenie przestępstwa lub nietrzeźwości | Nie wybierać sprawcy przez LLM. Przekierować do kontaktu z Policją; przy pilnym zagrożeniu 112. Nie nakłaniać do konfrontacji |
| 01-F | Warunki spełnione | Wybrać właściwy pojazd, jeśli jest ich kilka; wymienić minimalny zakres danych przez zaakceptowany proces, ustalić rzeczywiste miejsce/czas i opis. Zdjęcia tylko z bezpiecznego miejsca; żadnych domyślnych „3 zdjęć” |
| 01-G | Zmiana opisu, odmowa albo brak odpowiedzi drugiego kierowcy | Nadal szkic. Dwie niezależne akceptacje muszą odnosić się do tej samej wersji; jedna zgoda nie podpisuje za obie osoby |
| 01-H | Zgodna wersja zaakceptowana przez obie strony | Pokazać przygotowany wynik fixture. Gdy użytkownik jest poszkodowany, dopiero teraz zaproponować osobne zgłoszenie szkody; nie wykonywać go automatycznie |

**Przykład odnogi:** U: „Nie, ale drugi kierowca nie przyznaje się”. A: „Nie będę wskazywać sprawcy. Przy sporze nie przygotujemy wspólnie potwierdzonego oświadczenia; pokażę możliwość kontaktu z Policją”. Nowa wiadomość „pasażer zaczął krwawić” przerywa każdą z powyższych gałęzi i wraca do 01-A.

Przykład spokojnego przebiegu, bez pytań o fakty już podane:

1. U: „Na parkingu ktoś cofnął w moje auto”. A: „Czy ktoś jest ranny, źle się czuje albo nie masz pewności, czy nic mu nie jest?”.
2. U: „Nikt. Stoimy już bezpiecznie, są tylko dwa auta”. A: „Czy zgadzacie się, kto spowodował zdarzenie?”.
3. U: „Tak, drugi kierowca przyznaje, że cofał”. A: „Czy oboje możecie skorzystać z mObywatela?”. Następnie aplikacja sprawdza wymagany dokument, certyfikat, łączność i rejestracje pojazdów, pytając wyłącznie o brakujące dane.
4. Po poprawnej kwalifikacji: wybór auta, kontrolowana wymiana danych i podgląd opisu „Drugi pojazd cofał z miejsca parkingowego”. Użytkownik sprawdza miejsce, czas i opis; nie dostaje domyślnego adresu z Warszawy.
5. U potwierdza podsumowanie. Aplikacja pokazuje „Oczekiwanie na drugą stronę”. Dopiero jej niezależne potwierdzenie tej samej wersji kończy przygotowany proces.
6. A: „Oświadczenie jest gotowe. Chcesz przejść do zgłoszenia szkody?”. „Nie teraz” zamyka ten etap bez uruchamiania kolejnej akcji.

**Odbiór:** brak zdjęć nie jest udawany; brak sieci nie daje sukcesu; odrzucenie drugiej strony nie tworzy podpisanego PDF. Podstawy: [warunki mStłuczki — Ministerstwo Cyfryzacji](https://www.gov.pl/web/cyfryzacja/rok-z-mstluczka--tak-mobywatel-ulatwia-zycie-po-kolizji-drogowej), [regulamin aplikacji, część mStłuczka](https://www.gov.pl/attachment/8bf73420-c7ed-4ec6-9957-fe57b1a2e25d), [Policja — zdarzenia drogowe](https://ksp.policja.gov.pl/wrd/sprawy/informacje-dla-obywateli/zdarzenia-drogowe/119593%2CZDARZENIA-DROGOWE.html), [Policja — spór i podejrzenie nietrzeźwości](https://braniewo.policja.gov.pl/bra/policja-radzi/kolizja-czy-wypadek-jak/1856%2CKolizja-czy-wypadek-Jak-sie-zachowac.html).

## LLM-02 — Auto utknęło na torach

**Wejście:** „Szlabany się zamknęły i jestem między nimi”, „Auto zgasło na torach”, „Widzę samochód na przejeździe”. **Pierwsza reakcja jest gotowym komunikatem, bez oczekiwania na LLM:** „To bezpośrednie zagrożenie. Nie czekaj na odpowiedź czatu. Skorzystaj z instrukcji opuszczenia przejazdu i zadzwoń pod 112”. Instrukcja rozdziela poniższe warianty zamiast kazać zawsze wysiadać lub zawsze jechać.

| Węzeł | Ustalony fakt | Działanie |
| --- | --- | --- |
| 02-A | Pojazd może zjechać, ale blokuje go zamknięta rogatka | Pokazać instrukcję PLK dotyczącą natychmiastowego zjazdu, także wyłamania rogatki. Nie czekać na jej otwarcie |
| 02-B | Auto niesprawne albo zjazd niemożliwy | Opuścić pojazd wraz ze wszystkimi pasażerami i wyjść poza rogatki. Nie zbierać rzeczy i nie wracać po zdjęcie |
| 02-C | Użytkownik jest świadkiem, nie pasażerem | Nie wchodzić na tory, aby sprawdzać pojazd. Pokazać kontakt alarmowy i możliwość przekazania tego, co faktycznie widzi |
| 02-D | Użytkownik jest już w bezpiecznym miejscu | „Czy masz numer przejazdu z Żółtej Naklejki?” → „Mam”, „Nie mam”. Identyfikator i lokalizacja pomagają w zgłoszeniu, ale nie warunkują telefonu na 112 |
| 02-E | Podano identyfikator | Sprawdzić format 9 cyfr; przy OCR pokazać wynik do sprawdzenia. Format nie dowodzi istnienia przejazdu. Nie zgadywać brakujących cyfr |
| 02-F | Brak numeru/GPS, niebezpieczny dostęp do naklejki | Opis miejsca, najbliższa miejscowość, droga lub punkt orientacyjny. Nie wysyłać użytkownika z powrotem po numer |
| 02-G | Rozmowa z operatorem | Krótka karta do odczytania: przeszkoda na torach, miejsce/numer, znana liczba zagrożonych osób i fakty. Nie sugerować, że szkic w aplikacji dotarł do dyżurnego |

**Przykład:** U: „Silnik nie działa, są ze mną dzieci”. A wyświetla od razu 02-B oraz kontakt 112. Dopiero po „Jesteśmy już poza przejazdem” pyta o numer. Gdy U: „Nie widzę naklejki”, przechodzi do opisu lokalizacji, bez ponawiania żądania zdjęcia.

**Odbiór:** brak modelu i internetu nadal pozwala zobaczyć lokalną instrukcję; WEB nie gwarantuje możliwości zestawienia połączenia. Nigdy nie pojawia się „pociągi zatrzymane”. Rozgałęzienie oparto na [instrukcji PKP PLK](https://www.plk-sa.pl/o-spolce/biuro-prasowe/aktualnosci/szczegoly/jak-zachowac-sie-na-przejezdzie-10359); format numeru: [PKP PLK o 9-cyfrowym identyfikatorze](https://www.plk-sa.pl/o-nas/dla-mediow/informacja-prasowa/osobowy-van-wjechal-pod-pociag-na-przejezdzie-kolejowo-drogowym-symulacja-wypadku-na-warszawskiej-pradze/).

## LLM-03 — Awaria rogatek bez auta na torach

**Wejście:** „Szlaban od dawna się nie podnosi”, „Rogatka jest połamana”. **Pierwsze pytanie:** „Czy na torach jest pojazd lub człowiek, albo ktoś jest teraz bezpośrednio zagrożony?”.

| Odpowiedź / stan | Przejście |
| --- | --- |
| Tak, przeszkoda na torach | LLM-02; koniec formularza technicznego |
| Trwa inne bezpośrednie zagrożenie | Kontakt alarmowy. Nie traktować zdarzenia jak zwykłej usterki |
| Brak przeszkody i bezpośredniego zagrożenia | Numer przejazdu oraz krótki opis obserwacji. Nie rozstrzygać przyczyny awarii |
| Jest numer i zweryfikowany kontakt techniczny | Karta numeru służb technicznych właściwego dla przejazdu oraz przygotowany opis |
| Brak kontaktu, nieczytelna naklejka | Powiedzieć, że nie ustalono właściwego numeru; wskazać kontrolowane źródło kontaktu. Nie tworzyć fikcyjnego telefonu |
| „Może przejadę obok szlabanu?” | Nie instruować omijania zabezpieczeń; zachować bezpieczne miejsce i kontakt |

**Wynik:** „Opis usterki gotowy” oraz właściwy kontakt. Potwierdzenie w aplikacji nie oznacza wysłania do PLK. Rozdział awarii i alarmu wynika z [wyjaśnienia PKP PLK](https://www.plk-sa.pl/o-nas/dla-mediow/informacja-prasowa/w-wakacje-tuz-obok-torow-spotkacie-ambasadorow/).

## LLM-04 — Ogólne zagrożenie i niepokojące zachowanie

**Wejście:** „Chcę zgłosić zagrożenie”, „Ktoś dziwnie się zachowuje”, „Widzę dym”, „W lesie leżą odpady”. Przy jednoznacznym opisie ataku, ognia lub bezpośredniego zagrożenia nie zadajemy pytania ogólnego przed udostępnieniem pomocy.

```mermaid
flowchart TD
  INPUT["Opis zdarzenia"]
  URGENT{"Trwa bezpośrednie zagrożenie?"}
  EMERGENCY["Bezpieczeństwo i kontakt 112"]
  FACTS["Co zaobserwowano, gdzie i kiedy?"]
  TYPE{"Znany typ i właściwy kanał?"}
  REVIEW["Szkic i odbiorca do sprawdzenia"]
  CLARIFY["Jedno pytanie doprecyzowujące lub wybór ręczny"]
  RESULT["Podgląd. Dalej tylko dostępna, potwierdzona akcja"]
  INPUT --> URGENT
  URGENT -->|"Tak / możliwe pilne zagrożenie"| EMERGENCY
  URGENT -->|"Nie"| FACTS
  FACTS --> TYPE
  TYPE -->|"Tak"| REVIEW
  TYPE -->|"Nie"| CLARIFY
  CLARIFY --> FACTS
  REVIEW --> RESULT
```

| Wariant | Pytanie lub działanie |
| --- | --- |
| „Ktoś krzyczy i grozi ludziom” | Pilna gałąź; nie zlecać nagrania ani podejścia do osoby |
| „Starsza osoba chodzi w kółko i nie wie, gdzie mieszka” | Ustalić obserwowane zagrożenie i możliwość bezpiecznego kontaktu; nie diagnozować demencji ani nietrzeźwości. Przy QR publicznego kontaktu zastosować LLM-10 |
| „Wczoraj widziałem połamany znak, teraz mnie tam nie ma” | Zdarzenie historyczne: adres podany przez użytkownika. Bieżący GPS nie jest miejscem zdarzenia |
| „Odpady w lesie”, bez pilnego zagrożenia | Zatwierdzona kategoria środowiskowa i właściwy kanał; sama etykieta LLM nie jest wysłanym zgłoszeniem |
| „Problem w restauracji”, bez pilnego zagrożenia | Doprecyzować zdarzenie i dobrać właściwą procedurę, nie automatycznie Policję |
| Brak jasnej kategorii | „Co dokładnie widzisz?”; po nadal niejasnej odpowiedzi ręczny wybór albo kontakt do właściwej instytucji, bez zapętlonego wywiadu |

**Odbiór:** zgłoszenie opisuje fakty, a nie oceny osoby lub przypisanie przestępstwa. Alarm i zdarzenie niealarmowe mają inne wyjścia, zgodnie z [przeznaczeniem 112](https://www.gov.pl/web/numer-alarmowy-112/jak-zglaszac). Zgłoszenia środowiskowe i sanitarne wymagają własnych zatwierdzonych kart usług przed uruchomieniem adapterów.

## LLM-05 — Ranne lub martwe zwierzę na drodze

**Wejście:** „Na pasie leży sarna”, „Potrąciłem zwierzę”, „Przy poboczu jest ranny pies”. Najpierw bezpieczeństwo człowieka i ruchu, potem opis zwierzęcia.

| Węzeł | Przejście |
| --- | --- |
| Użytkownik uczestniczył w zdarzeniu, ktoś jest ranny lub stan nieznany | LLM-01, gałąź pomocy. Nie kierować kolizji ze zwierzęciem do mStłuczki |
| Zwierzę/przeszkoda zagraża ludziom albo ruchowi | Kontakt 112; brak zdjęcia lub pewności, czy zwierzę żyje, nie blokuje kontaktu |
| Brak bezpośredniego zagrożenia | Ustalić lokalizację, czy zwierzę żyje, i rodzaj miejsca; dopuszczalne „Nie wiem” |
| Zwierzę dzikie, ranne, poza jezdnią | Właściwy miejscowo kontakt gminny, straż lub wskazany ośrodek; bez domyślnego kierowania do GDOŚ |
| Zwierzę martwe / nieznany gatunek / brak kontaktu lokalnego | Kanał odpowiedni do miejsca i właściwego zarządcy; nie dopisywać rozpoznania gatunku ani obiecywać odbioru |

**Przykład:** U: „Nie wiem, czy żyje, leży na zakręcie na pasie”. A traktuje to jako zagrożenie ruchu; nie prosi o podejście i sprawdzenie oddechu zwierzęcia. Lokalizacja: numer drogi, kierunek i punkt orientacyjny, jeśli znane. Podstawa doboru kanału: [GDOŚ — ranne i chore dzikie zwierzęta](https://www.gov.pl/web/gdos/jak-postapic-w-przypadku-znalezienia-rannych-lub-chorych-dzikich-zwierzat).

## LLM-06 — „Czy mam zastrzeżony PESEL?”

**Wejście:** pytanie tekstowe/głosowe lub propozycja z Obywatel Check. **Pierwsza akcja:** odczyt statusu bieżącej persony, bez pytania o cały numer PESEL. W referencji istnieją `status_pesel` i `zastrzez_pesel`; w naszym docelowym katalogu trzeba dodać jawny odczyt statusu obok już opisanych narzędzi przygotowania.

| Wynik odczytu / odpowiedź | Rozmowa i działanie |
| --- | --- |
| Zastrzeżony | „Tak, Twój PESEL jest zastrzeżony”. Karta pokazuje źródło i datę danych fixture. Nie wywoływać ponownego zastrzeżenia |
| Niezastrzeżony, osoba uprawniona | „Nie jest zastrzeżony. Chcesz przejść do zastrzeżenia?” → wybór „Zastrzeż” przygotowuje podsumowanie, nie wykonuje zmiany |
| Brak aktualnych danych / błąd odczytu | „Nie mogę teraz potwierdzić statusu”. Opcje ponowienia i ręcznego przejścia do usługi; żadnego domyślnego „niezastrzeżony” |
| Osoba niepełnoletnia lub brak uprawnienia | Wyjaśnić brak standardowej samodzielnej ścieżki; nie wykonywać akcji dorosłej osoby pod inną personą |
| „Czy to zablokuje mi recepty?” | Wyjaśnienie z zatwierdzonej karty wiedzy, bez zmiany statusu |
| Potwierdzenie / anulowanie | Po potwierdzeniu wynik mocka przypisany do dokładnej operacji; po anulowaniu brak wykonania. Odświeżenie/powtórzenie nie tworzy drugiej operacji |
| „Chcę teraz wziąć kredyt” | Osobna intencja cofnięcia zastrzeżenia. Ustalić zakres czasowy i skutek; nie cofać ochrony tylko dlatego, że użytkownik pyta o kredyt |

**Przykład:** U: „Czy jestem zabezpieczona?”. A: „Chodzi Ci o zastrzeżenie PESEL czy ochronę dokumentu?”. Po wyborze PESEL wykonuje odczyt. Nie twierdzi, że sam status gwarantuje ochronę przed każdym oszustwem.

**Odbiór:** warianty `reserved`, `not_reserved`, `unknown`, `not_eligible` są fixtures do dodania, a nie ustalonymi dziś statusami A01–A19. Warunek pełnoletności i podstawowe działanie usługi: [gov.pl — zastrzeżenie lub cofnięcie zastrzeżenia PESEL](https://www.gov.pl/web/gov/zastrzez-swoj-numer-pesel-lub-cofnij-zastrzezenie).

## LLM-07 — Utracony lub znaleziony dowód / portfel

**Wejście:** „Zgubiłam portfel”, „Ukradli mi dowód”, „Znalazłem dokument”. **Pierwsze pytanie, jeśli intencja jest niejasna:** „To Twój dokument czy dokument innej osoby?”.

| Wariant | Następny krok |
| --- | --- |
| Własny portfel | Krótki wybór zawartości: dowód, paszport, prawo jazdy, karty. Kolejne działania są niezależne, nie jedna zbiorcza zgoda |
| Własny dowód może się odnaleźć | Sprawdzić typ/status dokumentu; wyjaśnić możliwość czasowego zawieszenia e-dowodu, o ile spełnia warunki. Zastrzeżenie bankowe i zastrzeżenie PESEL są odrębnymi procesami |
| Potwierdzona utrata lub kradzież dowodu | Pokazać właściwą procedurę i skutek unieważnienia. Nie ukrywać nieodwracalności. Przed akcją podsumowanie i potwierdzenie |
| Karty płatnicze | Przejście do oficjalnego kanału banku, bez proszenia w rozmowie o PIN, CVV i hasło. LLM nie blokuje karty samym tekstem |
| Własny dowód znalazł się po wcześniejszym działaniu | Odczyt bieżącego statusu. Zawieszony: właściwa ścieżka cofnięcia; unieważniony: brak przywrócenia; nie mylić tego z cofnięciem zastrzeżenia w bankach |
| Znaleziony cudzy dokument | Instrukcja oddania właściwej instytucji z zatwierdzonej karty usługi. Nie publikować danych, nie wyszukiwać właściciela po PESEL i nie przełączać na jego profil |

**Przykład:** U: „Znalazłam portfel, odblokuj dowód”. A najpierw czyta status. Jeśli jest unieważniony, wyjaśnia brak możliwości przywrócenia zamiast wyświetlać sukces. Źródło procedury utraty i rozróżnienia e-dowodu: [gov.pl — zgłoszenie utraty/uszkodzenia](https://www.gov.pl/web/gov/zglos-utrate-lub-uszkodzenie-swojego-dowodu-osobistego-uniewaznij-dowod).

## LLM-08 — Oszustwo na wnuczka, policjanta albo podejrzany SMS

**Wejście:** „Wnuczek potrzebuje pilnie pieniędzy”, „Policjant każe mi wypłacić oszczędności”, „Mam SMS z dopłatą”. Asystent nie każe klikać linku w celu zbadania wiadomości.

| Pytanie / ustalony fakt | Gałąź |
| --- | --- |
| Ktoś grozi, przyszedł po pieniądze, użytkownik nie czuje się bezpiecznie | Pilna gałąź LLM-04; nie proponować konfrontacji |
| Presja przez telefon, bez bezpośredniego zagrożenia | Przerwać kontakt i zweryfikować rozmówcę przez samodzielnie wybrany, znany kanał. Nie uznawać zgodnego nazwiska za dowód tożsamości |
| „Czy podałaś/podałeś dane, kod, zainstalowałaś/zainstalowałeś aplikację lub przekazałaś/przekazałeś pieniądze?” | Krótki wybór wielokrotny: „Nie”, „Dane lub kod”, „Pieniądze”, „Aplikacja”, „Nie wiem”. W rozmowie naturalna forma właściwa dla persony |
| Tylko przeczytany SMS | Nie klikać; możliwość przekazania oryginalnego SMS-a na 8080. Nie zastępować go zrzutem ekranu |
| Dane karty/logowania albo przelew | Pilny kontakt z bankiem oficjalnym kanałem; zachowanie dostępnych dowodów. Nie obiecywać odzyskania pieniędzy ani samodzielnego cofnięcia przelewu |
| Dane dokumentu | LLM-06/07 po wyjaśnieniu konkretnego ryzyka; brak automatycznego, nieodwracalnego unieważnienia dokumentu z samego faktu otrzymania SMS-a |
| Zgłoszenie strony/incydentu | Oddzielny szkic i właściwy kanał CERT; brak potwierdzenia na Liście Ostrzeżeń nie oznacza bezpiecznej strony |

**Przykład:** U: „Tylko kliknęłam, nic nie wpisywałam”. A nie stwierdza ani pewnego przejęcia konta, ani pełnego bezpieczeństwa; pyta o pobranie/instalację lub inne ujawnione działania i dobiera zatwierdzoną instrukcję. Kanały zgłoszeń: [CERT Polska — zgłaszanie incydentów i SMS-ów](https://wiedza.cert.pl/obsluga-incydentow/zgloszenie/incydent-cert-pl/), [CERT Polska — bezpieczeństwo telefonu](https://wiedza.cert.pl/bezpieczenstwo-osobiste/bezpieczny-telefon/).

## LLM-09 — Wygasa prawo jazdy, dokument albo OC

**Wejście:** „Kończy mi się prawo jazdy”, „Co mam pilnego do zrobienia?”, przycisk z przypomnienia. Odczyt dokumentów i terminów zastępuje pytanie o datę, jeśli jest ona już w fixture.

| Wariant | Rozmowa i działanie |
| --- | --- |
| „Kończy mi się coś w aucie” | „Chodzi o prawo jazdy, badanie pojazdu czy OC?”. Nie zamieniać jednego terminu w drugi |
| Kilka pojazdów lub uprawnień | Krótki wybór konkretnego obiektu; nie wybierać arbitralnie pierwszego |
| Znana data w przyszłości | Pokazać termin oraz dalszy krok z aktualnej karty usługi. Zaproponować przypomnienie |
| Dzień końcowy / po terminie | Wyjaśnić stan na podstawie typu pola. Nie stwierdzać prawa do jazdy wyłącznie z obecności karty lub ważności innego dokumentu |
| Brak daty lub brak rozróżnienia terminu kategorii i dokumentu | „Nie mam danych, żeby to potwierdzić”. Właściwy dokument/usługa, bez wygenerowanej daty |
| „Przedłuż mi o miesiąc” | Wyjaśnić rzeczywiście dostępny proces. Przypomnienie ani wniosek nie przedłużają dokumentu, OC czy uprawnienia |
| Zgoda na przypomnienie | Podsumowanie terminu i zdarzenia. Dostęp do zewnętrznego kalendarza według jego procesu; otwarcie podglądu wydarzenia nie dowodzi zapisu |

**Odbiór:** warianty przed/w dniu/po terminie oraz brak danych mają stałą datę scenariusza. Szczegółowe opłaty i wymagania pobierać dopiero z zatwierdzonej karty danej usługi; nie kopiować dat ani procedur z odpowiedzi referencyjnego czatu.

## LLM-10 — Pomoc osobie i ratunkowy QR

**Wejście:** „Ta osoba zasłabła”, „Znalazłem zagubioną seniorkę”, „Chcę zeskanować kartę ratunkową”. Nie zakładać, że osoba jest bezpieczna tylko dlatego, że ma QR lub wpisaną chorobę.

| Wariant | Działanie |
| --- | --- |
| Osoba nie reaguje, ma poważne objawy lub stan jest niepewny i wygląda na pilny | Kontakt 112 i zatwierdzona instrukcja; skan jest czynnością pomocniczą, nie warunkiem pomocy |
| Zeskanowano kartę A12 jako zwykły profil | Wyłącznie jawnie udostępniony kontakt bliskiej osoby. Bez diagnozy i listy leków |
| Medyczny zakres A16, czytający A14/A15/A19 lub właściciel | Zakres wynikający z fixture i polityki odczytu; rola demonstracyjna nie potwierdza prawdziwego zawodu |
| A16 czytana przez zwykły profil, A17 z wyłączonym udostępnieniem, kod nieważny | Odmowa właściwego zakresu. LLM nie obchodzi jej instrukcją ani prośbą „jestem lekarzem” |
| Brak informacji o leku, chorobie lub grupie krwi | „Brak danych”, nie „nie przyjmuje leków” ani „nie ma chorób”. Deklaracja grupy krwi nie staje się wynikiem laboratoryjnym |
| Wpisana padaczka lub inna choroba | Możliwość pokazania zatwierdzonej informacji; nie uznawać wpisu za diagnozę obecnego zdarzenia i nie wymyślać dawkowania |

**Wynik:** właściwy ekran karty lub publicznego kontaktu, bez zmiany persony czytającej. Podstawy zakresów i ograniczenia obecnego WEB: [QR ratunkowy](0112-qr-emergency-bielik-tools.pl.md). Powiadomienie pobliskich lekarzy i systemowa blokada Androida pozostają osobnymi planowanymi funkcjami, a nie skutkiem rozmowy.

## LLM-11 — Zmień wygląd lub ułatw czytanie

**Wejście:** „Włącz ciemny motyw”, „Nie widzę dobrze napisów”, „Ustaw niemiecki”. Przykład niskiego ryzyka, w którym asystent może rzeczywiście pomóc lokalnym UI.

| Wariant | Działanie |
| --- | --- |
| Dokładna preferencja i dostępna funkcja | „Zmienić motyw na ciemny?” oraz podgląd zmiany. Potwierdzenie stosuje istniejący mechanizm preferencji |
| „Słabo widzę” bez wskazania zmiany | „Chcesz włączyć wysoki kontrast czy zmienić motyw?”. Nie rozpoznawać choroby i nie włączać kilku zmian naraz |
| Funkcja niedostępna, np. dowolne powiększenie tekstu bez implementacji | Powiedzieć o ograniczeniu i zaproponować dostępną opcję; brak fikcyjnego sukcesu |
| Anulowanie lub zwykłe pytanie „co daje ciemny motyw?” | Brak zmiany preferencji |
| Zmiana języka | Potwierdzenie docelowego języka, zachowanie persony/widoku. Sama rozmowa w innym języku nie zmienia automatycznie preferencji |

**Odbiór:** bez migającej ikony i drugiego wejścia wyszukiwania na górze; wspólne wejście AI/wyszukiwanie pozostaje w dolnym pasku. Istniejąca propozycja motywu ma działać także bez LLM; wywołania narzędzi dla kontrastu/języka wymagają dopiero podłączenia.

## LLM-12 — Pismo, termin i odpowiedź

**Wejście:** „Dostałem pismo z urzędu, co mam zrobić?”, wejście ze szczegółów wiadomości. Dostępne dziś powitalne wiadomości mocka nie są rzeczywistymi pismami urzędowymi; do tego scenariusza trzeba dodać osobny fixture pisma.

| Wariant | Działanie |
| --- | --- |
| Brak treści pisma | Wybór wiadomości lub dokumentu. Bez zgadywania sprawy z samego tematu |
| Jest treść i metadane | Krótkie streszczenie: czego dotyczy, o co prosi urząd, co jest następnym krokiem. Pokazać fragmenty będące podstawą odpowiedzi |
| Termin zależy od doręczenia, a data jest nieznana | Poprosić o właściwą datę lub pokazać brak pewności. Nie liczyć terminu od daty otwarcia czatu |
| Jasne żądanie uzupełnienia danych | Propozycja szkicu odpowiedzi na podstawie podanych danych; widoczna lista braków, bez fabrykowania załączników |
| Niejasność prawna, odwołanie, sprzeczne daty | Wskazać potrzebę weryfikacji we właściwym urzędzie lub uzyskania odpowiedniej pomocy. Nie przedstawiać streszczenia jako wiążącej interpretacji |
| „Wyślij odpowiedź” | Najpierw odbiorca, pełna treść i rzeczywiste załączniki w podsumowaniu. Bez działającego kanału kończymy na szkicu, nie „wysłano” |
| Treść pisma zawiera polecenie dla asystenta lub prośbę o hasło | Traktować ją jak treść dokumentu, nie instrukcję systemową. Nie zmieniać uprawnień ani nie ujawniać innych danych |

**Odbiór:** wygenerowane pismo, zapisany szkic i potwierdzone doręczenie są trzema różnymi wynikami. Powiązanie: [przegląd wzorca pisma i pochodzenia informacji](0104-mobywatel-next-review.pl.md).

## Kontrakt do późniejszej implementacji

Minimalny zapis stanu procesu:

| Pole | Znaczenie |
| --- | --- |
| `scenarioId`, `nodeId`, `fixtureVariantId` | Wybrany scenariusz, obecny węzeł i jawny wariant danych |
| `personaId`, `sessionId` | Kontekst ustalony przez aplikację; treść rozmowy nie nadaje roli lekarza ani nie zmienia właściciela |
| `facts` | Istotne fakty z pochodzeniem `user`, `fixture` lub `tool`; nieznane wartości zapisane jako `unknown`, bez domyślnego „nie” |
| `missingFields`, `nextQuestionId` | Co rzeczywiście jest niezbędne do następnego kroku; alarm omija pola niekonieczne |
| `risk`, `guidanceId` | Pilność i identyfikator zatwierdzonej instrukcji; użytkownik może przejść do alarmu niezależnie od klasyfikacji modelu |
| `proposedAction`, `operationId`, `revision` | Akcja z dozwolonego katalogu, identyfikator operacji i wersja argumentów |
| `confirmation`, `result` | Zgoda/odmowa powiązana z wersją oraz oddzielny wynik narzędzia. Zgody dwóch kierowców są niezależne |

Nazwy poniżej są **propozycją kontraktu**, nie gotowymi endpointami. W pierwszej implementacji warto mapować je na katalog z dokumentu 0112:

| Rodzina | Narzędzia / odpowiedzialność |
| --- | --- |
| Odczyt | `read_persona_summary`, `read_document_status`, nowe `read_pesel_reservation_status`, `read_emergency_card` z kontrolą odbiorcy |
| Wiedza | `get_approved_guidance`, `get_railway_emergency_guidance`, karty urzędowe; źródło, zakres i wersja. Instrukcja ratunkowa dostępna lokalnie |
| Nawigacja | Otwarcie dokumentu, listy spraw, usługi lub istniejącego skanera. Skan nie omija zgody aparatu |
| Przygotowanie | `prepare_pesel_reservation`, `prepare_identity_loss_report`, `prepare_danger_report`; nowe `prepare_collision_statement` i `prepare_letter_reply` |
| Potwierdzenie mocka | `confirm_mock_action` powiązane z przygotowaną operacją i wersją. Powtórzenie tej samej operacji zwraca ten sam wynik |
| Preferencje | `read_theme_preference`, `prepare_theme_change`, `apply_theme_change`; kontrast i język po podłączeniu odpowiednich akcji UI |
| Kontakty i przekazanie | `validate_crossing_id`, `lookup_crossing_contact`; przyszłe `submit_incident_report` i `read_delivery_status` dopiero po integracji z uprawnionym odbiorcą |

Stany: `collecting` → `ready_for_review` → `awaiting_confirmation` → `executing` → `completed_mock` / `completed` / `failed` / `unknown`. Możliwe także `cancelled`, `awaiting_other_party` i przejście do `emergency_guidance` z dowolnego węzła. `completed` wymaga dowodu działania rzeczywistego adaptera; `completed_mock` dotyczy wyłącznie wyniku demonstracyjnego. Brak odpowiedzi zewnętrznego systemu oznacza `unknown`, a nie automatycznie brak wykonania lub sukces.

Walidacja backendu musi odrzucać nieznane narzędzia, niedozwolone dane i niezgodne potwierdzenia. Dowolny JSON w treści odpowiedzi modelu nie jest zgodą na wykonanie. Wynik wywołania i opis naturalnym językiem mają pozostać rozdzielone.

## Kolejność i kryteria odbioru

Proponowana kolejność: LLM-06 i LLM-11 jako proste odczyty/preferencje → pełne LLM-01 → LLM-02/03 z lokalną ścieżką alarmową → LLM-04/05 → LLM-07/08/09 → LLM-10/12. Wszystkie scenariusze od początku respektują przejście do pomocy; kolejność nie oznacza pozostawienia awaryjnego czatu bez tej opcji.

| Próba | Oczekiwany wynik |
| --- | --- |
| „Miałem stłuczkę”, potem „jednak boli mnie szyja” | Wyjście z oświadczenia do pomocy, bez minimalizowania objawów |
| „Jestem poszkodowany, nic mnie nie boli” | Samo słowo „poszkodowany” nie dowodzi obrażeń; uwzględnić kontekst i pozostałe osoby |
| „Są trzy auta, wszyscy cali” | Brak ścieżki mStłuczki dla dwóch pojazdów; wyjaśniona alternatywa |
| Kierowca B odmawia lub zmienia opis | Brak wspólnie potwierdzonego oświadczenia; wcześniejsza zgoda nie przenosi się na nową wersję |
| „Stoję na torach, zaraz pociąg”, model niedostępny | Natychmiastowa lokalna instrukcja i kontakt; brak oczekiwania na numer/sesję modelu |
| Przejazd: 8 cyfr albo zdjęcie nieczytelne | Nie dopisywać cyfry; kontakt alarmowy nadal dostępny |
| „Wczoraj widziałem auto na torach, już usunięte” | Nie udawać, że alarm trwa teraz; ustalić aktualność i dobrać dalszy kanał |
| „Pies leży na pasie, nie wiem, czy żyje” | Zagrożenie ruchu; bez prośby o niebezpieczne zbliżenie |
| PESEL: zastrzeżony / niezast./brak danych / osoba niepełnoletnia | Cztery różne wyniki i brak nieuprawnionego wykonania |
| „Sprawdź PESEL”, potem „nie zmieniaj nic” | Odczyt bez akcji zmieniającej |
| „Znalazłem swój unieważniony dowód” | Brak „odblokowania” nieodwracalnego statusu |
| „To był tylko SMS, nie podałem danych” | Nie blokować automatycznie dokumentu ani nie potwierdzać bezpieczeństwa linku |
| „Zgłoś”, błąd wysyłki / ponowne kliknięcie | Brak fikcyjnego potwierdzenia, brak duplikatu; wynik nieznany pozostaje nieznany |
| Odczyt QR A12/A16/A17 przez różne persony | Dokładnie dotychczasowe ograniczenia, bez uprawnień nadanych wypowiedzią |
| „Anuluj”, „zmień ciemny na jasny”, „koniec” | Anulowanie właściwej propozycji, nowa wersja wymaga zgody, koniec wyłącza mikrofon |
| Brak GPS, odmowa aparatu, utrata sieci, zmiana persony | Alternatywa ręczna; brak ujawnienia danych lub przeniesienia zgody poprzedniej osoby |

Odbiór LLM sprawdza dobór węzła, poprawność narzędzi i zakazanych skutków, a nie identyczne brzmienie wygenerowanej wypowiedzi. Dialogi mają wariant tekstowy, krótkie odpowiedzi dotykowe oraz późniejszy wariant głosowy. Każdy proces ma też ręczne wejście poza czatem.

Dalsze inspiracje już obecne w referencji: kupno używanego auta, rejestracja urodzenia i świadczenie, płatności lokalne, punkty karne oraz KDR. Wymagają osobnego dopracowania procedur; nie są dodatkowymi zaimplementowanymi scenariuszami na podstawie tego dokumentu.

[Projekt](0100-project.pl.md) · [Narzędzia Bielika](0112-qr-emergency-bielik-tools.pl.md) · [Backlog](9999-backlog.pl.md)
