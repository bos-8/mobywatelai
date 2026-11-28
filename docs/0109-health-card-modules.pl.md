---
brief: 'Proponowane choroby i informacje na dobrowolnej karcie zdrowia/SOS oraz opisy modułów funkcjonalnych aplikacji.'
tags: [health, conditions, sos, modules, consent, demo]
---

# Karta zdrowia: choroby i moduły aplikacji

## Status i zakres

Wykonany podzbiór: skaner QR i fikcyjna karta ratunkowa A16. Dane leków, choroby, deklarowanej grupy krwi i osoby do powiadomienia są stałymi fixture. A17 ma wyłączone udostępnienie. To odczyt w pokazie, bez integracji medycznej, prawdziwego uwierzytelniania lekarza i dostępu z systemowej blokady. [Szczegóły implementacji i celu](0112-qr-emergency-bielik-tools.pl.md).

Użytkownik rozszerzył kartę zdrowia o choroby, np. padaczkę, oraz poprosił o listę i opisy możliwych modułów. Poniższy katalog jest propozycją funkcjonalną do wyboru i implementacji. Nie wykonano formularzy, instrukcji medycznych, integracji zdrowotnych ani prawdziwego SOS. „mPacjent” pozostaje roboczą nazwą naszej karty DEMO.

Katalog rozwija [Obywatel Check](0108-scenarios-citizen-check.pl.md) i [zasady SOS](0106-danger-reporting-sos.pl.md). Moduły należą do uzgodnionej aplikacji Next.js oraz wspólnego API Harness. Dane zdrowotne i rezultaty pozostają stałymi, fikcyjnymi mockami według D-33; model generuje wypowiedź na ich podstawie.

## Choroby do wyboru na karcie

Właściciel wybiera konkretne informacje i zakres ich udostępnienia. Posiadanie rozpoznania nie oznacza obowiązku publicznego ujawnienia ani tego, że jest ono przyczyną obecnego zdarzenia. Lista jest katalogiem kandydatów do demo, a nie rankingiem medycznym lub algorytmem diagnozy.

| ID | Choroba / grupa | Co może zawierać dobrowolna karta | Proponowany przykład demo |
| --- | --- | --- | --- |
| MED-01 | Padaczka | Jawnie podana nazwa rozpoznania, kontakt ICE, odwołanie do zatwierdzonej instrukcji i ewentualnego indywidualnego planu | Istniejąca A16; świadek otwiera minimalną kartę i instrukcję, bez ujawnienia całej historii |
| MED-02 | Cukrzyca typu 1 lub 2 | Typ i jawnie wskazana terapia, np. insulina; urządzenie, jeżeli właściciel je dodał; kontakt ICE | Istniejąca A17; odczyt karty nie oznacza pomiaru glukozy ani rozpoznania przyczyny zasłabnięcia |
| MED-03 | Astma | Nazwa rozpoznania i odwołanie do własnego planu postępowania, jeśli istnieje; wybrane leki w osobnej sekcji | Nowy wariant danych z przygotowaną kartą; bez generowania zaleceń dawkowania przez LLM |
| MED-04 | Przewlekła obturacyjna choroba płuc — POChP | Rozpoznanie, istotne informacje wybrane przez właściciela i kontakt; sprzęt w osobnym polu | Odrębny wariant karty choroby układu oddechowego, bez utożsamiania z astmą |
| MED-05 | Choroby serca, np. rozpoznana arytmia lub niewydolność serca | Konkretna nazwa podana w danych, wybrane leki i odwołanie do karty urządzenia, jeśli jest | Karta zdrowia i niezależna karta stymulatora/ICD; model nie rozpoznaje zawału ani aktualnego rytmu |
| MED-06 | Hemofilia lub inna rozpoznana skaza krwotoczna | Dokładne rozpoznanie, kontakt do własnego ośrodka, odwołanie do indywidualnej karty postępowania | Wariant z informacją dla personelu medycznego; leczenie pozostaje poza decyzjami modelu |
| MED-07 | Przewlekła choroba nerek, w tym osoba dializowana | Rozpoznanie oraz jawna informacja o dializach i własnym ośrodku, jeżeli dodano je do danych | Wariant z kartą i przypomnieniem o zapisanym terminie; sam wpis o chorobie nie oznacza dializoterapii |
| MED-08 | Choroba Parkinsona | Rozpoznanie, wybrane informacje o lekach oraz indywidualne potrzeby komunikacyjne | Wariant z prostymi komunikatami i dodatkowym czasem na odpowiedź, według preferencji osoby |
| MED-09 | Choroby otępienne, np. choroba Alzheimera | Dobrowolnie przygotowana informacja o potrzebach wsparcia i kontakcie do wskazanego bliskiego | Pomoc w kontakcie z bliskim; bez publicznego adresu, automatycznego śledzenia i domniemania uprawnień opiekuna |

Nazwy chorób mogą występować razem w przygotowanym wariancie. Nie przypisujemy ich automatycznie ze względu na wiek, zawód lub wygląd awatara. MED-03–MED-09 nie tworzą nowych osób ani rozpoznań w istniejącym katalogu; wymagają osobnego wyboru fixtures. Rzadkie lub inne choroby mogą później dostać pole własnego rozpoznania i indywidualnego planu po sprawdzeniu zakresu.

Źródła do opracowania i merytorycznego sprawdzenia treści: [NFZ — padaczka](https://pacjent.gov.pl/aktualnosc/atak-padaczki-udziel-pomocy), [NFZ — astma](https://pacjent.gov.pl/czy-masz-astme), [Akademia NFZ — POChP](https://akademia.nfz.gov.pl/artykuly/przewlekla-obturacyjna-choroba-pluc-pochp-kiedy-wciaz-brakuje-tchu/), [Narodowe Centrum Krwi — hemofilia](https://www.gov.pl/web/nck/hemofilia-informacje-ogolne), [NFZ — choroba nerek](https://koordynowana.nfz.gov.pl/wp-content/uploads/2024/10/Wytyczne-dotyczace-diagnostyki-i-leczenia-Przewleklej-Choroby-Nerek-z-dnia-19.07.2024.pdf), [GIS — choroby otępienne](https://www.gov.pl/web/gis/choroby-otepienne). Zestawienie nie jest instrukcją leczenia; publiczne karty pomocy wymagają odrębnego opracowania i zatwierdzenia.

## Pozostałe informacje — osobne sekcje

| Sekcja | Przykłady | Zasada prezentacji |
| --- | --- | --- |
| Alergie i wcześniejsze ciężkie reakcje | Na leki, pokarmy lub jad owadów; podana reakcja, jeżeli jest znana | „Brak danych” jest odrębne od świadomej deklaracji „nie znam alergii”; nie ustalać ciężkości reakcji z domysłu |
| Leki i terapia | Wybrane leki istotne w karcie, np. insulina lub leki przeciwkrzepliwe | To informacja o terapii, z datą i pochodzeniem; model jej nie zmienia i nie wyznacza dawki |
| Urządzenia i implanty | Stymulator serca, ICD, pompa insulinowa, sensor glukozy, implant ślimakowy | Sam wpis nie zapewnia połączenia z urządzeniem ani odczytu pomiarów |
| Inne stany i kontekst opieki | Ciąża, stan po przeszczepie, aktualnie wskazane leczenie immunosupresyjne | Osobne, dobrowolne dane; nie przedstawiać ciąży jako choroby i nie publikować automatycznie |
| Komunikacja i dostępność | Słabszy słuch/wzrok, potrzeba prostych komunikatów, więcej czasu, indywidualne preferencje osoby w spektrum autyzmu | Preferencje są samodzielną sekcją; nie wymagać diagnozy do użycia dostępności ani przypisywać choroby na ich podstawie |
| Grupa krwi i dokumenty wyniku | Deklaracja, załączony przykładowy wynik, informacja o jego pochodzeniu | Zachować rozróżnienie źródeł z CHK-05; sam wpis w aplikacji nie jest klinicznym potwierdzeniem |
| ICE i wsparcie | Wybrana osoba kontaktowa, relacja i dopuszczalny zakres kontaktu | Kontakt ICE nie oznacza automatycznie przedstawiciela ustawowego ani uprawnienia do całej historii |

## Moduły wewnątrz karty zdrowia

- **Moje choroby:** lista wielu rozpoznań, nazwa, pochodzenie, data aktualizacji i osobne ustawienie widoczności. Wariant „brak informacji” nie oznacza zdrowia.
- **Alergie:** osobna lista substancji i zgłoszonych reakcji, z rozróżnieniem braku danych i deklaracji.
- **Leki i urządzenia:** wybrane informacje o terapii i sprzęcie, z datą oraz źródłem; aktualizacje w docelowym produkcie wymagają świadomego działania.
- **Moje wyniki:** grupa krwi i wybrane dokumenty; deklaracja oraz dokument mają różne oznaczenia. DEMO nie udaje klinicznej weryfikacji.
- **Kontakt ICE i preferencje pomocy:** kontakt, sposób komunikacji oraz wcześniej zapisany indywidualny plan, jeśli istnieje.
- **Instrukcje:** krótka, wcześniej zatwierdzona karta z identyfikatorem, wersją, źródłem, językiem i datą przeglądu. Nieopracowana instrukcja jest oznaczona jako niedostępna; model nie wypełnia jej własnym leczeniem.
- **Podgląd i zgody:** widok właściciela, zakres zwykłego QR i minimalna karta SOS; użytkownik widzi dokładnie, co będzie udostępnione.

W Obywatel Check te sekcje rozwijają CHK-07 i CHK-08: „czy chcesz uzupełnić lub przejrzeć istotne dane?” oraz „co udostępniasz?”. Odmowa podania chorób jest dozwolona i nie obniża żadnego wyniku bezpieczeństwa. Domyślnie pełna karta jest prywatna; pola publicznego SOS wymagają wcześniejszego, jawnego wyboru właściciela.

## Proponowane moduły całej aplikacji

Nazwy są robocze. To podział funkcji jednej aplikacji, bez decyzji o dodatkowych usługach chmurowych. Obecna powłoka UI i preferencje są podstawą; procesy domenowe poniżej pozostają do implementacji lub rozbudowy.

| ID | Moduł | Rola i przykładowa zawartość |
| --- | --- | --- |
| MOD-01 | Start i moje sprawy | Najbliższy termin, ważne komunikaty, skróty oraz opcjonalny torcik. Pilne sprawy mają pierwszeństwo |
| MOD-02 | Dokumenty i uprawnienia | Karty dokumentów i pojazdów, przypisane kategorie, terminy i przejście do właściwej sprawy; wyniki DEMO |
| MOD-03 | Asystent Bielik / Qwen | Wyjaśnia pismo, odczytuje mocki i proponuje dozwolone działania; backend kontroluje narzędzia i potwierdzenia |
| MOD-04 | Obywatel Check | Lista rzeczy do sprawdzenia: PESEL, dokumenty, terminy, ICE i dobrowolna karta zdrowia; źródło i „brak danych” |
| MOD-05 | Karta zdrowia / „mPacjent” | Prywatna karta z chorobami, alergiami, lekami, sprzętem, wynikami i kontaktami; wybór pól do SOS |
| MOD-06 | SOS i karta ratunkowa | Minimalny odczyt według uprzedniej zgody, kontakt alarmowy i osobna aktywacja rozsyłania SOS. Blokada systemowa, offline i powiadomienia wymagają osobnej próby mobilnej |
| MOD-07 | Instrukcje pomocy | Zatwierdzone, wersjonowane materiały dla wybranych sytuacji; dostęp bez czekania na odpowiedź LLM. Dostępność offline wymaga przygotowania kopii |
| MOD-08 | Zgłoś sytuację | Tory/rogatki, zwierzę na drodze i inne zdarzenia; ręczne wejście oraz asystent prowadzą do tej samej karty |
| MOD-09 | Terminy, pisma i kalendarz | Zbliżające się końce ważności, odpowiedzi i załączniki, szkice, przypomnienia; integracja kalendarza jest do wyboru |
| MOD-10 | QR, zgody i udostępnienia | Pokazanie wybranych danych drugiej sesji, zgoda, zakres, wygaśnięcie i cofnięcie. Zwykły QR nie ujawnia zdrowia |
| MOD-11 | Profile i scenariusze | Wybór A01–A18 oraz stałego wariantu i daty; wspólne dane na urządzeniach, osobne rozmowy i zgody |
| MOD-12 | Preferencje i dostępność | Rozbudowa obecnych PL/EN/DE, motywu i kontrastu o tryb prosty, preferencje komunikacji i ograniczenie dekoracji |

Moduły mogą współdzielić karty UI; pojedynczy moduł nie wymaga osobnej strony. Samo udostępnienie funkcji w asystencie nie zastępuje ręcznego wejścia w zgłoszenie lub kontakt alarmowy. Lista nie jest zatwierdzeniem realizacji wszystkich modułów przed pierwszym pokazem. D-37 dotyczy wszystkich modułów: jedyne oznaczenie DEMO znajduje się przy godzinie, bez powtórzeń w kartach, wynikach i odpowiedziach asystenta.

## Proponowany zakres i odbiór

Pierwszy pakiet zdrowia: **MED-01 padaczka + MED-02 cukrzyca**, zgodne z istniejącymi A16 i A17; dodatkowo jedna nowa karta astmy albo ciężkiej alergii po wyborze wariantu. Pozostałe choroby są rozszerzeniami do wyboru, z tym samym formatem danych.

Przed uznaniem funkcji za gotową:

- Rozdzielić chorobę, alergię, lek, urządzenie i preferencję komunikacji; osoba może mieć wiele wpisów. Sprawdzić brak danych, deklarację i przykładowy dokument.
- Pokazać prywatny widok właściciela oraz minimalny widok świadka dla tego samego wariantu. Brak zgody ukrywa właściwe pola; skan tożsamości ich nie odsłania.
- Sprawdzić niezatwierdzoną/brakującą instrukcję, jej wersję i język. Identyfikator `GUIDE-EPILEPSY` w katalogu nie oznacza, że treść została już opracowana.
- Wykluczyć wnioskowanie o aktualnym zdarzeniu z samej diagnozy. Model nie wymyśla rozpoznań, pomiarów ani terapii; błąd modelu nie blokuje kontaktu alarmowego.
- Dane nie trafiają do publicznego QR, powiadomień, nazw URL lub logów bez uzgodnionego zakresu. Weryfikacja zawodu lekarza i kontakt ICE nie nadają automatycznego dostępu do pełnej karty.
- Zweryfikować odczyt A16/A17 na dwóch urządzeniach, odmowę udostępnienia, PL/EN/DE, klawiaturę i czytnik ekranu; nadal na fikcyjnych danych.

[Projekt](0100-project.pl.md) · [Scenariusze i Check](0108-scenarios-citizen-check.pl.md) · [SOS](0106-danger-reporting-sos.pl.md) · [Backlog](9999-backlog.pl.md)
