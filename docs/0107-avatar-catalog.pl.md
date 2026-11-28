---
brief: 'Fikcyjne dane 18 awatarów: tożsamość demonstracyjna, rodzina, praca, dokumenty, krótkie historie i scenariusze wymiany danych.'
tags: [avatars, personas, fixtures, demo, scenarios]
---

# Katalog awatarów i ich danych

## Zasady danych

Imiona, nazwiska, daty urodzenia, historie, świadczenia i informacje zdrowotne są wymyślone. Miejscowości stanowią tło scenariuszy. Nie są to dane z rejestrów ani prawdziwych pacjentów. Wykonano nowe portrety A01–A18, stały katalog aplikacyjny i selektor z wyszukiwaniem oraz tabelką informacji. Aktualizuje on podstawowe karty telefonu. Pełne procesy domenowe, sesje i QR pozostają do implementacji. [Wygląd, prompty i pliki](0111-avatar-portraits.pl.md).

Wiek poniżej obliczono dla stałej **daty odniesienia demo: 2026-11-28**. Przyszła aplikacja ma jawnie używać daty scenariusza albo przeliczać wiek według aktualnego dnia; nie mieszać tych trybów. Lokalny zegar podglądu telefonu jest niezależny od daty fixture.

- `personaId`: A01–A18, stały identyfikator wzorca. Portret ma ścieżkę `/avatars/a01.webp` itd.; grafika nie jest dokumentem tożsamości. Korekcja wzroku jest jawnie zapisana w katalogu wyglądu: sześć osób w okularach i A16 w soczewkach, bez wywodzenia rozpoznania z fotografii.
- Identyfikator osoby w fixture: `DEMO-PERSON-A01` itd. Identyfikator przykładowego dokumentu: `DEMO-A01-SCHOOL-01` itd. Nie stosować realistycznych numerów PESEL, dowodów, PWZ ani telefonów.
- Domyślne dane: język PL, brak udostępnienia danych obcej sesji, brak zgody na rozsyłanie SOS i brak automatycznie włączonej lokalizacji. Wyjątki są jawne w scenariuszu, nie wynikają z zawodu czy choroby.
- Dokumenty i świadczenia są przypisane jawnie do fikcyjnej postaci; ten katalog nie ocenia ustawowych uprawnień. Przypisanie dokumentu w fixture nie jest jego rzeczywistym wydaniem.
- Zgodnie z D-43 każda osoba A01–A18 ma w aplikacji mDowód, także niepełnoletnia A01 i A18 z dodatkowym dokumentem ochrony czasowej. Pozostałe przypisania pozostają osobne.
- Dane profili i dokumentów są stałymi, wspólnymi mockami. Każde uruchomienie dostaje własny kontekst rozmowy, zgód i stanu procesu, ale odczytuje te same dane bazowe. Dwa uruchomienia A14 nie oznaczają jednej współdzielonej rozmowy. LLM generuje odpowiedzi na podstawie mocków, nie generuje danych osoby. [Zasady sesji i QR](0207-multi-session-qr.pl.md).

## Indeks

| ID | Imię i nazwisko | Data urodzenia | Wiek | Miejscowość | Główny kontekst |
| --- | --- | --- | --- | --- | --- |
| A01 | Lena Zielińska | 2010-04-12 | 16 | Lublin | Uczennica, rodzina wielodzietna |
| A02 | Jakub Nowak | 2008-09-03 | 18 | Łódź | Uczeń, początkujący kierowca |
| A03 | Natalia Wiśniewska | 2004-02-18 | 22 | Kraków | Studentka, wynajem mieszkania |
| A04 | Michał Wójcik | 1998-06-21 | 28 | Warszawa | JDG, kierowca z mandatem |
| A05 | Anna Zielińska | 1991-03-08 | 35 | Lublin | Pracująca matka trojga dzieci |
| A06 | Marek Kamiński | 1985-01-15 | 41 | Radom | Bezrobotny z przyznanym świadczeniem demo |
| A07 | Karolina Lewandowska | 1994-05-25 | 32 | Toruń | Samodzielnie wychowuje dziecko |
| A08 | Paweł Dąbrowski | 1980-08-09 | 46 | Poznań | Kierowca zawodowy, zbliżający się termin |
| A09 | Tomasz Szymański | 1967-10-02 | 59 | Katowice | Pracownik przed emeryturą, punkty karne |
| A10 | Helena Woźniak | 1954-04-17 | 72 | Gdańsk | Emerytka, słabszy wzrok |
| A11 | Jan Mazur | 1958-06-04 | 68 | Wieś w okolicach Siedlec | Rolnik, niestabilna łączność |
| A12 | Irena Krawczyk | 1944-01-23 | 82 | Opole | Samotna seniorka, prosty interfejs |
| A13 | Krzysztof Kaczmarek | 1982-11-08 | 44 | Wrocław | Rencista, ograniczona sprawność ruchowa |
| A14 | Ewa Piotrowska | 1988-07-14 | 38 | Kraków | Lekarka, odbiorczyni SOS w scenariuszu |
| A15 | Piotr Grabowski | 1990-03-30 | 36 | Kraków | Ratownik medyczny, pomagający |
| A16 | Aleksandra Zając | 2000-09-16 | 26 | Kraków | Pracuje, choruje na padaczkę |
| A17 | Adam Pawlak | 1992-02-06 | 34 | Kraków | Pracuje, cukrzyca leczona insuliną |
| A18 | Oksana Melnyk | 1996-05-11 | 30 | Rzeszów | Mieszkanka Polski objęta ochroną czasową |

## Krótkie karty postaci

### A01 — Lena Zielińska

- **Kim jest:** uczennica szkoły średniej. Córka Anny A05; lubi wycieczki i dojeżdża do szkoły komunikacją.
- **Dokumenty demo:** mDowód `DEMO-A01-ID-01`, legitymacja szkolna `DEMO-A01-SCHOOL-01`, KDR dziecka `DEMO-A01-KDR-01`. Brak prawa jazdy.
- **Co robi:** okazuje uprawnienie do ulgi, sprawdza termin ważności legitymacji i pyta o dokument potrzebny podczas podróży.
- **Scenariusz danych:** może udostępnić wybrany dokument w demonstracji. Zasady zgody osoby niepełnoletniej i opiekuna wymagają osobnego odbioru; relacja rodzinna nie daje automatycznie pełnego dostępu do sesji dziecka.

### A02 — Jakub Nowak, „Kuba”

- **Kim jest:** osiemnastoletni uczeń; właśnie zdał pierwszy egzamin na prawo jazdy w scenariuszu.
- **Dokumenty demo:** dokument tożsamości `DEMO-A02-ID-01`, legitymacja szkolna i tymczasowe prawo jazdy przypisane jawnie jako ważne w fixture.
- **Co robi:** sprawdza swoje nowe uprawnienie, pyta o dalszy dokument i potwierdza wybrane dane drugiej osobie.
- **Scenariusz danych:** osoba sprawdzana w podstawowym teście QR; na komputerze pokazuje kod, telefon osoby B go skanuje. Osiągnięcie 18 lat samo nie generuje prawa jazdy.

### A03 — Natalia Wiśniewska

- **Kim jest:** studentka, wynajmuje pokój i pracuje dorywczo.
- **Dokumenty demo:** dokument tożsamości, legitymacja studencka `DEMO-A03-STUDENT-01`, fikcyjne pismo urzędowe `DEMO-A03-LETTER-01`.
- **Co robi:** prosi o wyjaśnienie pisma prostym językiem, zapisuje termin i okazuje legitymację.
- **Scenariusz danych:** udostępnia wyłącznie potwierdzenie wybranego dokumentu; treść pisma i rozmowa pozostają w jej kontekście.

### A04 — Michał Wójcik

- **Kim jest:** prowadzi jednoosobową działalność usługową i porusza się prywatnym autem.
- **Dokumenty demo:** dokument tożsamości, ważne prawo jazdy B, pojazd `DEMO-A04-VEHICLE-01`, dane działalności `DEMO-A04-BUSINESS-01` bez prawdziwego NIP/REGON.
- **Co robi:** sprawdza dane firmy, porządkuje sprawy i ma w scenariuszu jeden nieopłacony mandat `DEMO-A04-FINE-01`. Nie zakładać automatycznie punktów za każdy mandat.
- **Scenariusz danych:** okazuje wybrane dane działalności lub dokument kierowcy. Dane firmy nie dają odbiorcy dostępu do mandatu.

### A05 — Anna Zielińska

- **Kim jest:** pracuje w administracji niewielkiej firmy i wychowuje troje dzieci: Lenę A01 oraz dwoje zależnych bohaterów fixture — Jana, ur. 2014-07-19, i Ninę, ur. 2019-10-05.
- **Dokumenty demo:** dokument tożsamości, KDR rodzica `DEMO-A05-KDR-01`, powiązania do kart dzieci. Rodzina ma wspólny identyfikator `DEMO-FAMILY-01`.
- **Co robi:** przygotowuje wyjazd z dziećmi, okazuje KDR i sprawdza potrzebne dokumenty rodzinne.
- **Scenariusz danych:** pokazuje własną kartę lub osobno wybrane dane dziecka zgodnie z regułami scenariusza. Powiązanie rodzinne nie kopiuje rozmów i pełnych profili dzieci.

### A06 — Marek Kamiński

- **Kim jest:** szuka pracy po zakończeniu poprzedniego zatrudnienia.
- **Dokumenty demo:** dokument tożsamości, fikcyjna decyzja o przyznanym zasiłku dla bezrobotnych `DEMO-A06-DECISION-01`, termin kontaktu z urzędem pracy.
- **Co robi:** pyta, co wynika z pisma, jakie ma dalsze kroki i kiedy powinien skontaktować się z urzędem.
- **Scenariusz danych:** wariant z przyznanym świadczeniem oraz osobny wariant bez prawa do niego. Status bezrobotnego nie oznacza automatycznie przyznania zasiłku.

### A07 — Karolina Lewandowska

- **Kim jest:** wychowuje samodzielnie syna Igora, ur. 2020-02-10, i łączy opiekę z pracą w niepełnym wymiarze.
- **Dokumenty demo:** dokument tożsamości, fikcyjna decyzja o świadczeniu rodzinnym `DEMO-A07-DECISION-01`, pismo do uzupełnienia. W bazowym wariancie nie ma KDR.
- **Co robi:** sprawdza, jak odpowiedzieć na pismo, gromadzi wskazane załączniki i ustawia przypomnienie.
- **Scenariusz danych:** dokumenty dziecka są jawnie przypisane do jej kontekstu opiekuna. Wariant innego typu świadczenia jest osobnym scenariuszem z osobną decyzją.

### A08 — Paweł Dąbrowski

- **Kim jest:** pracuje jako zawodowy kierowca transportu towarowego.
- **Dokumenty demo:** dokument tożsamości, prawo jazdy z przypisanymi kategoriami B/C/CE, dane pojazdu służbowego i odrębny termin badania lub uprawnienia zawodowego.
- **Co robi:** w bazowym scenariuszu sprawdza przypomnienie o badaniu z terminem 2026-12-08. To termin fixture; nie oznacza automatycznie końca ważności wszystkich kategorii lub dokumentu.
- **Scenariusz danych:** odbiorca może sprawdzić wybrane uprawnienie. Oddzielne warianty: termin się zbliża, termin minął, brak danych o badaniu. Może też być świadkiem auta zablokowanego na przejeździe.

### A09 — Tomasz Szymański

- **Kim jest:** pracownik techniczny przed emeryturą; dojeżdża autem i pomaga rodzicom w sprawach urzędowych.
- **Dokumenty demo:** dokument tożsamości, ważne prawo jazdy B, pojazd, osiem punktów karnych zapisanych jako dane scenariusza.
- **Co robi:** sprawdza wykaz punktów i pyta o znaczenie poszczególnych wpisów. Dokument nie deklaruje progu ani daty ich usunięcia.
- **Scenariusz danych:** okazuje potwierdzenie tożsamości. Punkty nie są częścią domyślnego zakresu QR. Status „przed emeryturą” opisuje postać, nie decyzję o świadczeniu.

### A10 — Helena Woźniak

- **Kim jest:** emerytka, korzysta z komunikacji publicznej i telefonu z większym tekstem.
- **Dokumenty demo:** dokument tożsamości i legitymacja emeryta-rencisty `DEMO-A10-PENSION-01`.
- **Co robi:** okazuje legitymację, szuka terminu sprawy i przechodzi instrukcję krok po kroku w wysokim kontraście.
- **Scenariusz danych:** sprawdzenie uprawnienia na drugim urządzeniu bez przekazywania całej historii spraw. Powiększenie tekstu nie może ukrywać treści zgody.

### A11 — Jan Mazur

- **Kim jest:** rolnik w małej miejscowości, sam prowadzi gospodarstwo i korzysta z auta. Status zatrudnienia i ewentualne świadczenie pozostają osobnymi danymi fixture.
- **Dokumenty demo:** dokument tożsamości, ważne prawo jazdy B, dane pojazdu i pismo dotyczące gospodarstwa. Nie dodaje się niepotwierdzonego dokumentu „karta rolnika”.
- **Co robi:** odczytuje zapisane informacje przy słabym internecie i przygotowuje odpowiedź na pismo.
- **Scenariusz danych:** próbuje skanowania przy utracie sieci. UI ma wskazać brak możliwości potwierdzenia online, bez fikcyjnego sukcesu. Osobny wariant zgłoszenia usterki rogatki.

### A12 — Irena Krawczyk

- **Kim jest:** mieszka sama; córka pomaga jej przy trudniejszych sprawach. Potrzebuje prostego języka i niewielu decyzji naraz.
- **Dokumenty demo:** dokument tożsamości, legitymacja emeryta-rencisty i fikcyjny kontakt alarmowy `ICE-A12`, bez działającego numeru telefonu.
- **Co robi:** sprawdza dokument i prosi o wyjaśnienie kolejnego kroku. Wariant SOS pokazuje zasłabnięcie i pomoc świadka.
- **Scenariusz danych:** obecność córki w historii nie daje jej automatycznego dostępu do telefonu ani sesji. Udostępnienie informacji wymaga właściwego trybu i zgody albo uprzednio skonfigurowanej karty ratunkowej.

### A13 — Krzysztof Kaczmarek

- **Kim jest:** porusza się na wózku i ma ograniczoną sprawność jednej ręki; w fixture przyznano mu rentę.
- **Dokumenty demo:** dokument tożsamości, legitymacja osoby niepełnosprawnej i legitymacja emeryta-rencisty. Zakres ujawnianych danych jest konfigurowany osobno.
- **Co robi:** okazuje wybrany dokument i obsługuje aplikację klawiaturą lub jednym wskaźnikiem.
- **Scenariusz danych:** test dostępnej alternatywy dla długiego przytrzymania SOS. Orzeczenie i informacje medyczne nie należą automatycznie do potwierdzenia tożsamości.

### A14 — Ewa Piotrowska

- **Kim jest:** lekarka; w scenariuszu zgodziła się przyjmować lokalne alerty, gdy jest dostępna.
- **Dokumenty demo:** dokument tożsamości i PWZ `DEMO-A14-PWZ-01`; status uprawnienia i dostępność to dwa odrębne pola.
- **Co robi:** skanuje kartę osoby potrzebującej pomocy, odczytuje udostępnione informacje i może przyjąć alarm demonstracyjny.
- **Scenariusz danych:** główna odbiorczyni skanu A16. Pozostaje zalogowaną w demo osobą A14; odczyt karty A16 nie przełącza jej profilu i nie daje dostępu do reszty danych A16.

### A15 — Piotr Grabowski

- **Kim jest:** ratownik medyczny. Poza rolą pomagającego może wystąpić jako zwykły użytkownik i świadek zdarzenia.
- **Dokumenty demo:** dokument tożsamości i rekord kwalifikacji `DEMO-A15-QUAL-01`, bez deklarowania rzeczywistego potwierdzenia w rejestrze.
- **Co robi:** w scenariuszu odbiera alert, przyjmuje go albo zaznacza brak dostępności. Żaden z tych stanów nie oznacza przyjazdu służb.
- **Scenariusz danych:** drugi potencjalny odbiorca QR lub SOS, służący do testu równoczesnych prób i izolacji odbiorców.

### A16 — Aleksandra Zając, „Ola”

- **Kim jest:** pracuje w biurze i choruje na padaczkę. Wygląd ilustracji nie sugeruje diagnozy.
- **Dokumenty demo:** dokument tożsamości oraz osobna karta ratunkowa `DEMO-A16-HEALTH-01` z uprzednio udostępnioną informacją „padaczka”, kontaktem `ICE-A16` i odwołaniem do zatwierdzonej instrukcji `GUIDE-EPILEPSY`.
- **Co robi:** normalnie korzysta z dokumentów; wariant kryzysowy pokazuje zasłabnięcie, minimalny odczyt karty i wezwanie pomocy. Treść instrukcji medycznej pozostaje do merytorycznego opracowania.
- **Scenariusz danych:** komputer pokazuje symulowany telefon A16; telefon A14 skanuje kartę. Odblokowany podgląd tożsamości i uprzednio udostępniona karta ratunkowa są różnymi trybami zgody.

### A17 — Adam Pawlak

- **Kim jest:** pracownik sklepu, ma cukrzycę leczoną insuliną. Nie wywodzić aktualnego stanu zdrowia wyłącznie z tej informacji.
- **Dokumenty demo:** dokument tożsamości i dobrowolna karta `DEMO-A17-HEALTH-01`, kontakt `ICE-A17`, identyfikator przyszłej zatwierdzonej instrukcji `GUIDE-DIABETES`.
- **Co robi:** przygotowuje minimalne dane ratunkowe i sprawdza ich odczyt na drugim urządzeniu. Wariant porównawczy ma wyłączone udostępnienie.
- **Scenariusz danych:** przygotowany wariant „udostępnienie karty wyłączone” uniemożliwia nowy odczyt online, a sam tytuł „lekarz” odbiorcy nie omija tego ustawienia. Zmiana wariantu nie modyfikuje wspólnego katalogu. Kopii już odczytanej poza systemem nie można cofnąć.

### A18 — Oksana Melnyk

- **Kim jest:** mieszka i pracuje w Polsce; w fixture ma przypisany status ochrony czasowej. Preferuje ukraiński, a w bieżącym zakresie aplikacji korzysta z prostego polskiego.
- **Dokumenty demo:** mDowód zgodnie z późniejszym ustaleniem D-43 oraz dokument ochrony czasowej `DEMO-A18-TEMP-01`. To przypisanie w fikcyjnym katalogu, bez wnioskowania o prawach w rzeczywistych rejestrach.
- **Co robi:** okazuje dokument i prosi o wyjaśnienie sprawy prostszym językiem. Obsługa ukraińskiego pozostaje propozycją rozszerzenia.
- **Scenariusz danych:** dobór właściwych pól potwierdzenia dla innego typu dokumentu. Model nie może dopisać obywatelstwa ani uprawnienia, których nie ma w danych.

## Zestawy do równoległych demonstracji

| Zestaw | Komputer / urządzenie A | Telefon / urządzenie B | Co demonstruje |
| --- | --- | --- | --- |
| QR-01 | A02 Jakub pokazuje QR wybranego dokumentu | A04 Michał skanuje | Podgląd zakresu, zgoda A, wynik dla B; bez zmiany profilu B |
| QR-02 | A16 Aleksandra pokazuje kartę ratunkową | A14 Ewa skanuje | Minimalny odczyt według uprzednich ustawień; w WEB blokada ekranu jest symulowana |
| QR-03 | A05 Anna pokazuje własną KDR | A03 Natalia skanuje | Udostępnienie jednego dokumentu; bez kart dzieci i rozmów |
| QR-04 | A02 tworzy zaproszenie dla jednego odbiorcy | A14 i A15 próbują równocześnie | Rozstrzygnięcie odbiorcy przez serwer, brak ujawnienia danych drugiej sesji |
| QR-05 | A11 Jan pokazuje kod | A15 Piotr traci internet | Jawny stan braku sieci; brak fikcyjnego potwierdzenia online |
| QR-06 | A16 tworzy zaproszenie, potem wybiera A17 | A14 próbuje użyć starego kodu | Unieważnienie zaproszenia starego kontekstu, brak pomieszania danych A16/A17 |

KDR, dokument tożsamości i karta ratunkowa mają różne zakresy danych. Samo przeskanowanie dokumentu nie ujawnia choroby, punktów, świadczeń, historii rozmowy ani innych dokumentów.

[Projekt](0100-project.pl.md) · [Macierz pokrycia](0105-demo-personas.pl.md) · [Sesje i QR](0207-multi-session-qr.pl.md) · [Backlog](9999-backlog.pl.md)
