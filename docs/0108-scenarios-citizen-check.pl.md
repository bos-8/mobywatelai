---
brief: 'Scenariusze zgłoszeń, terminów, urodzin i Obywatel Check: dane demo, działania, źródła i kryteria odbioru.'
tags: [scenarios, citizen-check, reminders, safety, health, fixtures]
---

# Scenariusze i Obywatel Check

## Status i zakres

Użytkownik wskazał zgłaszanie auta zablokowanego na przejeździe, usterek i zagrożeń, zwierzęcia na drodze oraz niepokojącego zachowania. Dodał wygasające prawo jazdy i inne terminy, torcik na urodziny oraz checklistę bezpieczeństwa z grupą krwi i zastrzeżeniem PESEL. Poniżej rozpisano te wymagania i propozycje uzupełniające. To dokument do implementacji; obecna aplikacja nie realizuje tych procesów ani nie kontaktuje służb, rejestrów czy systemów medycznych.

Obowiązuje D-33: wspólne, stałe mocki osób, dokumentów i rezultatów operacji; rzeczywiście generowana jest wypowiedź Bielika lub Qwen. Model wyjaśnia dane i proponuje dozwolone działania. Terminy, status PESEL, stan zdrowia i wynik zgłoszenia pochodzą z danych oraz backendu. Konkretny endpoint Bielika pozostaje nieustalony.

Zgłoszenie przez asystenta i ręcznie w aplikacji prowadzi do tej samej karty sprawy. Kontakt 112 jest dostępny bez oczekiwania na model; nie jest objęty 15-sekundowym przytrzymaniem rozsyłania medycznego SOS. Pełne zasady: [zgłoszenia i SOS](0106-danger-reporting-sos.pl.md).

## Katalog scenariuszy

Przypisania do [awatarów](0107-avatar-catalog.pl.md), nowe daty i rezultaty poniżej są propozycją fixtures. Nie zmieniają bazowego katalogu postaci ani nie potwierdzają rzeczywistych uprawnień.

| ID | Sytuacja i przykładowa postać | Zachowanie aplikacji | Wynik lub następny krok |
| --- | --- | --- | --- |
| SC-01 | Auto utknęło między rogatkami lub na torach; świadek A08 | Natychmiastowa karta zagrożenia i kontakt 112. Asystent może przygotować opis; ręczne miejsce i identyfikator przejazdu z Żółtej Naklejki są pomocnicze | Opis dla operatora i wynik przygotowanego procesu; bez dodatkowej etykiety DEMO oraz komunikatu o zatrzymaniu pociągów |
| SC-02 | Uszkodzona rogatka; A09 | Rozróżnienie awarii technicznej od bezpośredniego zagrożenia. Kontakt techniczny dla konkretnego przejazdu; w razie zagrożenia ścieżka SC-01 | Podgląd zgłoszenia z miejscem i opisem; nie zgadujemy numeru telefonu |
| SC-03 | Ranne lub martwe zwierzę na jezdni; A04 | Rozróżnienie kolizji/zagrożenia ruchu od niepilnego usunięcia zwierzęcia. Lokalizacja, numer drogi lub kilometr; zdjęcie nie jest wymagane | Pilny kontakt ze służbami albo właściwy zarządca drogi/gmina według lokalnych zasad |
| SC-04 | Niepokojące zachowanie lub inne niebezpieczeństwo; A10 | Obserwowalne fakty: co się dzieje, gdzie i czy ktoś jest zagrożony. Bez diagnozowania osoby na podstawie wyglądu lub zachowania | Bieżące zagrożenie: 112; niepilny problem: właściwy kanał, ewentualnie KMZB, jeżeli odpowiada kategorii |
| SC-05 | Zbliża się koniec ważności prawa jazdy; A09 w osobnym wariancie | Konkretny dokument/kategoria, termin i lista dalszych kroków; warianty „zbliża się”, „minął”, „brak danych” | Przejście do sprawdzonej procedury wymiany; brak automatycznego przedłużenia |
| SC-06 | Kończy się ważność dowodu lub paszportu; A10 albo rodzina A05 | Karta z terminem i przypomnieniem. Rozdzielić dowód fizyczny, mDowód i paszport zamiast jednego ogólnego statusu | Czynności dla wybranego dokumentu, link do właściwej procedury |
| SC-07 | Kończy się OC lub badanie techniczne; A04 | Dwa osobne terminy pojazdu, źródło i przypomnienie | Zaplanowanie czynności; przypomnienie nie odnawia polisy ani badania |
| SC-08 | Zbliża się badanie/uprawnienie zawodowe; A08 | Odrębny wpis z istniejącym terminem fixture 2026-12-08. Nie utożsamiać go z ważnością całego prawa jazdy | Lista spraw i przypomnienie dla konkretnego badania/uprawnienia |
| SC-09 | Kończy się możliwość realizacji e-recepty; A17 | Odczyt przykładowego terminu i wskazanie źródła; bez zmiany dawkowania lub przedłużenia terapii przez model | Sprawdzenie recepty w mojeIKP lub kontakt z prowadzącym, według rodzaju sprawy |
| SC-10 | Pismo wymaga odpowiedzi albo uzupełnienia; A06/A07 | Wyjaśnienie pisma, jawny termin, załączniki i przygotowanie szkicu | Przypomnienie lub projekt odpowiedzi wybrane przez użytkownika; bez samoczynnej wysyłki |
| SC-11 | Urodziny; A10 w wariancie 2027-04-17 | Mały torcik i życzenia na stronie głównej. Wiek wynika z daty scenariusza; nie pokazywać go domyślnie publicznie | Możliwość zamknięcia/wyłączenia dekoracji; ważne ostrzeżenia pozostają widoczne |
| SC-12 | Osiemnaste urodziny; A02 w wariancie 2026-09-03 | Torcik i krótka lista spraw do sprawdzenia po osiągnięciu pełnoletności, dopasowana do danych | Bez automatycznego nadawania prawa jazdy, świadczeń lub dokumentów |
| SC-13 | Zgubiony portfel lub telefon; A03 | Prowadzona lista działań, z osobnymi pozycjami dla dokumentu, PESEL i dostępu do usług | Użytkownik wybiera czynności i widzi wynik wykonanego procesu; bez dodatkowych etykiet trybu |
| SC-14 | Podejrzany SMS, link lub nieznana weryfikacja PESEL; A10/A13 | Sygnały ostrzegawcze i kontrolowane źródło. Nie otwierać automatycznie podejrzanych linków | Plan reakcji, sprawdzenie statusu i historii PESEL; bez obietnicy pewnego rozpoznania oszustwa |
| SC-15 | Wyjazd rodzinny; A05 | Lista terminów dokumentów wybranych członków rodziny, kontaktów alarmowych i potrzebnych kart | Przygotowanie do wyjazdu; bez założenia, że mDowód zastępuje dokument podróży |
| SC-16 | Kończy się decyzja/legitymacja lub zbliża kontakt z urzędem; A06/A07/A13 | Przypomnienie oparte na treści fixture i jawnym przypisaniu dokumentu | Sprawdzenie procedury i przygotowanie dokumentów; bez domniemania uprawnienia do świadczenia |

SC-01–SC-06 i SC-11 oraz Obywatel Check wynikają z bieżących pomysłów użytkownika. Pozostałe pozycje są propozycjami rozszerzeń lub rozwinięciem wcześniejszych ustaleń; nie trafiają automatycznie do pierwszego pokazu.

## Zgłoszenia: kanał i dane

- **Tory i rogatki:** oficjalna informacja 112 rozdziela zagrożenie, np. zatrzymany pojazd na torach, od kontaktu technicznego dotyczącego infrastruktury. Żółta Naklejka zawiera identyfikator przejazdu i właściwe kontakty. Pomoc nie może zależeć od odczytu naklejki, zdjęcia lub ukończenia formularza. [Numer alarmowy 112 — przejazdy](https://www.gov.pl/web/numer-alarmowy-112/przejazdy-kolejowo-drogowe).
- **Zwierzę:** znaczenie mają zagrożenie ruchu, udział w kolizji i lokalizacja. Odbiorca niepilnego zgłoszenia zależy od zarządcy drogi i lokalnych procedur; nie ma jednego kontaktu dla wszystkich dróg. Nie wymagać zbliżania się, dotykania ani przenoszenia zwierzęcia czy wejścia na jezdnię po zdjęcie. [RDOŚ — ranne i martwe zwierzęta](https://www.gov.pl/web/rdos-warszawa/co-zrobic-w-przypadku-znalezienia-rannego-lub-martwego-zwierzecia-dziko-wystepujacego-gatunku), [Lasy Państwowe — właściwe jednostki](https://www.lasy.gov.pl/pl/informacje/faq/zwierzeta).
- **Niepokojące zachowanie:** opisujemy zdarzenie, np. groźby lub niszczenie mienia, bez etykietowania choroby, pochodzenia czy tożsamości. KMZB służy zgłaszaniu określonych zagrożeń i nie zastępuje 112 przy potrzebie natychmiastowej interwencji. [GUGiK — KMZB](https://www.gov.pl/web/gugik/krajowa-mapa-zagrozen-bezpieczenstwa2).

Wspólne dane: kategoria, obserwacje, miejsce i jego źródło, czas, zagrożone osoby, opcjonalne zdjęcie pozyskane bezpiecznie, wybrany odbiorca i potwierdzenie użytkownika. Odmowa GPS nie blokuje ręcznego miejsca. Model nie dopisuje liczby rannych, diagnozy ani przyjęcia zgłoszenia. Przy niepewności pozostają dostępne bezpośredni kontakt i ręczny wybór.

## Obywatel Check

Proponowana lista **„Co warto sprawdzić”**, z krótkim wyjaśnieniem i jednym następnym krokiem. „mPacjent” oznacza tutaj roboczą nazwę naszej dobrowolnej karty zdrowia/SOS DEMO. Nie potwierdzono tak nazwanej oficjalnej karty mObywatela ani dostępu projektu do danych IKP. Oficjalna aplikacja zdrowotna to m.in. [mojeIKP](https://pacjent.gov.pl/poznaj-mojeikp).

| ID | Co sprawdzamy | Co proponuje karta |
| --- | --- | --- |
| CHK-01 | Status zastrzeżenia PESEL i aktualność odczytu | „Sprawdź status” albo „Zastrzeż PESEL”, z wyjaśnieniem skutków i świadomym potwierdzeniem |
| CHK-02 | Historia sprawdzeń PESEL i nieznane wpisy | Konkretny wpis, źródło i dalsze kroki; nieznany wpis nie jest automatycznym dowodem przestępstwa |
| CHK-03 | Ważność dokumentów tożsamości i prawa jazdy | Dokumenty i terminy; brak daty oznacza brak danych, nie bezterminową ważność |
| CHK-04 | OC i badanie techniczne przypisanego pojazdu | Dwa przypomnienia; „nie dotyczy” dla osoby bez pojazdu w scenariuszu |
| CHK-05 | Czy użytkownik zna grupę krwi i ma wynik badania | Dobrowolne uzupełnienie wraz z pochodzeniem; oddzielić deklarację od dokumentu wyniku, bez automatycznego zalecania badania wszystkim |
| CHK-06 | Czy wskazano kontakt alarmowy ICE | Dodanie lub sprawdzenie kontaktu i zgody na użycie; bez automatycznego udostępniania całej dokumentacji |
| CHK-07 | Czy dobrowolna karta SOS obejmuje aktualne choroby i wybrane informacje istotne dla pomocy | Przegląd m.in. padaczki, cukrzycy, astmy, alergii, leków i urządzeń z datą oraz pochodzeniem; bez oceny leczenia przez LLM |
| CHK-08 | Czy właściciel sprawdził zakres publicznej karty SOS/QR | Podgląd dokładnie tego, co zobaczy znalazca telefonu, i możliwość ograniczenia/cofnięcia udostępnienia |
| CHK-09 | Czy są otwarte pisma i terminy wymagające reakcji | Najbliższa sprawa, jawny termin i następny krok; model nie ustala terminu prawnego z domysłu |
| CHK-10 | Czy zbliża się termin badania zawodowego, decyzji lub legitymacji | Lista właściwa dla profilu; bez automatycznego przypisywania świadczeń |
| CHK-11 | Czy zaplanowana wizyta/recepta ma termin wymagający uwagi | Podgląd danych DEMO i właściwe źródło; bez automatycznej oceny potrzeby badań lub zmiany leków |
| CHK-12 | Czy przejrzano podstawy bezpieczeństwa cyfrowego | Dobrowolne pytania o blokadę urządzenia i znajomość ścieżki zgłoszenia phishingu; WEB nie deklaruje odczytu ustawień telefonu |

Zastrzeżenie PESEL i historia jego weryfikacji to istniejące usługi publiczne. Projekt korzysta z mocków; rzeczywiste wykonanie wymaga osobnej integracji. [Ministerstwo Cyfryzacji — status i historia PESEL](https://www.gov.pl/web/cyfryzacja/chron-swoje-dane-z-mobywatelem-zastrzez-numer-pesel-w-aplikacji).

Grupa krwi: deklaracja użytkownika, załączony dokument i potwierdzony wynik laboratoryjny nie są równoważne. Aplikacja nie potwierdza badania, nie dobiera krwi do transfuzji i nie zastępuje procedur placówki. W DEMO także przykładowy wynik pozostaje fikcyjny, bez klinicznej weryfikacji. [RCKiK Radom — karta grupy krwi](https://www.rckik.radom.pl/dla-dawcow/dawca-krwi/krewkart/), [RCKiK Katowice — potwierdzone i niepotwierdzone wyniki](https://rckik-katowice.pl/app/uploads/2025/08/Instrukcja-zlecania-badan-pobierania-transportu-probek-krwi-i-wydawania-wynikow-badan-immunohematologicznych-wykonywanych-w-Pracowni-Konsultacyjnej-RCKiK-w-Katowicach-dla-podmiotow-leczniczych.pdf).

Rozpoznania rozwija [katalog chorób i modułów karty zdrowia](0109-health-card-modules.pl.md): dziewięć proponowanych grup, osobno alergie, leki, sprzęt i potrzeby komunikacyjne. CHK-07/CHK-08 prowadzą do dobrowolnego przeglądu i wyboru widoczności, bez wymogu ujawnienia całej historii. Dokument zawiera też opisy 12 możliwych modułów aplikacji.

### Statusy i kolejność

- **Sprawdzone / aktualne** — jest konkretna informacja w danych i jej źródło. Oznaczenie trybu pozostaje wyłącznie przy godzinie według D-37.
- **Do sprawdzenia / zbliża się termin** — określony brak lub nadchodząca czynność, z odpowiednią wagą. Dobrowolne nieuzupełnienie karty zdrowia nie jest alarmem.
- **Brak danych** — stan nieustalony; nie zastępować go „wszystko OK” albo „niebezpiecznie”.
- **Nie dotyczy** — brak przypisania danego elementu do profilu, np. pojazdu; nie wynika z wyglądu lub wieku.

Pilne zdarzenia i przekroczone terminy mają pierwszeństwo przed poradami i torcikiem. Bez procentowego „poziomu bezpieczeństwa Polaka/Polki”: kompletna lista nie gwarantuje ochrony ani zdrowia. Deklaracja ma etykietę deklaracji; LLM nie podnosi jej do potwierdzonego odczytu rejestru.

## Terminy, urodziny i powtarzalność demo

- Bazowa data katalogu to **2026-11-28**. Wariant może jawnie wskazać inną `scenarioDate` i `Europe/Warsaw`. Urodziny A10 przy `2027-04-17` oznaczają 73 lata, bez zmiany wieku 72 w bazowym katalogu.
- Ta sama persona i wariant pokazują te same fakty na komputerze i telefonie. Rozmowy i zgody pozostają osobne. Zmiana urządzenia nie losuje dat, grupy krwi ani statusu PESEL.
- Progi przypomnień mogą być konfigurowalne, np. 30/7/1 dni dla wybranego typu sprawy. To propozycja UX, nie ustawowy termin ani deklaracja odtworzenia progów oficjalnej aplikacji. Pokazać pełną datę i liczbę dni, z osobnym stanem dnia końcowego i terminu minionego.
- Datę dnia traktować jako datę kalendarzową w ustalonej strefie; jeżeli źródło wymaga godziny, zachować ją jawnie. Nie przesuwać dat przez konwersję UTC i nie zgadywać godziny końca uprawnienia.
- Reguły terminów i urodzin działają bez LLM. Zegar paska Androida nadal pokazuje czas urządzenia, niezależnie od daty scenariusza.
- Torcik: w dniu urodzin wariantu, opcja zamknięcia/wyłączenia, bez dźwięku i wymuszonego konfetti; respektować ograniczony ruch. Dane zdrowotne nie pojawiają się w życzeniach.
- Stałe wyniki symulowanych akcji nie zmieniają katalogu. Podgląd wyniku i zamknięcie dekoracji dotyczą sesji; trwałość preferencji wymaga decyzji, nie nowego współdzielonego świata symulacji.

Źródła terminów przypisać do konkretnego typu. Oficjalne [Moje pojazdy](https://info.mobywatel.gov.pl/dokumenty/moje-pojazdy) pokazują dane OC i badania technicznego; [mojeIKP](https://pacjent.gov.pl/nowosc-w-mojeikp-termin-waznosci-recepty) udostępnia termin recepty. Repo nie odczytuje tych usług. Przypomnienie o piśmie ani dodanie go do kalendarza nie przedłuża terminu urzędowego.

## Proponowany pierwszy zestaw do pokazania

1. **SC-01:** zagrożenie kolejowe, przez asystenta oraz przycisk aplikacji, z identyczną kartą wyniku.
2. **SC-05:** dokument przed terminem, po terminie i bez daty; oddzielnie od badania SC-08.
3. **CHK-01/05/06/07:** PESEL, grupa krwi z pochodzeniem, kontakt ICE i karta SOS; także „brak danych”.
4. **SC-11:** deterministyczny torcik jako prosty element personalizacji.

To rekomendowana kolejność, nie wybór obowiązkowego procesu P0-01. SC-03, SC-04 i pozostałe terminy mogą rozbudować pokaz po odbiorze jednej pełnej ścieżki.

## Kryteria odbioru przyszłej implementacji

- Zgłoszenie przez model i ręcznie używa tego samego walidowanego kontraktu. Niejasny opis, odmowa GPS, błąd LLM i ponowienie mają czytelny wynik bez duplikatów.
- Kontakt 112 jest niezależny od formularza, internetu do Harness i hold. Wynik DEMO nie oznacza przyjęcia zgłoszenia przez służby.
- Przed terminem, dzień końcowy, termin miniony i brak daty dają odrębne stany. Sprawdzić północ/strefę i urodziny, w tym regułę dla 29 lutego przed dodaniem takiej persony.
- CHECK nie uznaje nieznanego statusu za sprawdzony. Brak pojazdu, brak ICE, deklaracja grupy krwi i przykładowy wynik mają odrębne komunikaty.
- Dwa urządzenia czytają te same fixtures; model nie zmienia terminów i danych zdrowotnych. Zwykły QR tożsamości nie ujawnia karty SOS.
- PL/EN/DE, mały ekran, klawiatura, czytnik i ograniczony ruch obejmują karty oraz dekorację. Życzenia nie przesłaniają zagrożenia ani pilnego terminu.

[Projekt](0100-project.pl.md) · [Katalog awatarów](0107-avatar-catalog.pl.md) · [Sesje i QR](0207-multi-session-qr.pl.md) · [Backlog](9999-backlog.pl.md)
