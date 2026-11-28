---
brief: 'Proponowane fikcyjne profile demonstracyjne: wiek, sytuacja życiowa, dokumenty, dostępność i scenariusze SOS.'
tags: [personas, demo, fixtures, accessibility, coverage]
---

# Profile demonstracyjne i awatary

## Status i zakres

Użytkownik wymaga zróżnicowania wieku i sytuacji życiowej oraz profili do scenariuszy kierowcy, zdrowia i SOS. Dla poniższych 18 postaci wykonano aplikacyjny katalog podstawowych danych, [nowe portrety i selektor z podglądem informacji](0111-avatar-portraits.pl.md). Każda osoba ma mDowód zgodnie z założeniem mockupu D-43. [Szczegółowy katalog](0107-avatar-catalog.pl.md) opisuje także przyszłe warianty i procesy, których sam przełącznik UI nie wdraża. To macierz pokrycia scenariuszy, bez deklaracji reprezentatywności statystycznej mieszkańców Polski.

Awatar jest ilustracją osoby. Profil zawiera oddzielnie wiek, rodzinę, zajęcie, dokumenty, potrzeby dostępności i warianty zdarzeń. Mandat, choroba i pobieranie świadczenia są stanami danych, nie cechami wyglądu. Nie tworzyć osobnego awatara dla każdej kombinacji.

Doprecyzowanie użytkownika: dane i wyniki scenariuszy są wspólnymi, stałymi mockami. Zmieniają się odpowiedzi generowane przez LLM oraz stan obsługi rozmowy i wymiany QR. Warianty poniżej należy przygotować wcześniej, bez generowania danych osoby przez model.

## Proponowany zestaw bazowy

| ID | Fikcyjna osoba | Pokrywane sytuacje | Dokument lub proces demonstracyjny |
| --- | --- | --- | --- |
| A01 | Lena, 16 lat | Osoba niepełnoletnia, uczennica z rodziny wielodzietnej | Legitymacja szkolna, Karta Dużej Rodziny dziecka |
| A02 | Kuba, 18 lat | Osiągnięcie pełnoletności, uczeń i początkujący kierowca | Dokument tożsamości, wariant tymczasowego prawa jazdy po spełnieniu warunków |
| A03 | Natalia, 22 lata | Młoda dorosła, studentka, wynajem mieszkania | Legitymacja studencka, pismo i termin urzędowy |
| A04 | Michał, 28 lat | JDG, mieszkaniec miasta, kierowca | Usługa Firma, dokumenty pojazdu, przypomnienia |
| A05 | Anna, 35 lat | Matka trojga dzieci, pracuje | Karta Dużej Rodziny, dokumenty dzieci, sprawy rodziny |
| A06 | Marek, 41 lat | Osoba bezrobotna z przyznanym w demo zasiłkiem | Przykładowa decyzja, termin i kontakt z urzędem pracy |
| A07 | Karolina, 32 lata | Samodzielnie wychowuje dziecko, pobiera wskazane w fixture świadczenie | Decyzja i wniosek dotyczący świadczenia; bez automatycznego przypisywania KDR |
| A08 | Paweł, 46 lat | Zawodowy kierowca | Kategorie i terminy uprawnień, wariant wygasania dokumentu lub badania |
| A09 | Tomasz, 59 lat | Dojrzały dorosły przed emeryturą, pracownik | Sprawy i pisma; kierowca z wariantem mandatu lub punktów |
| A10 | Helena, 72 lata | Emerytka, słabszy wzrok | Legitymacja emeryta-rencisty, duży tekst i kontrast |
| A11 | Jan, 68 lat | Rolnik, mieszka na wsi, niestabilny internet | Pismo i termin, podgląd danych offline; bez zakładania odrębnej karty rolnika w mObywatelu |
| A12 | Irena, 82 lata | Samotna seniorka, małe doświadczenie cyfrowe | Prosty tryb, kontakt alarmowy i pomoc opiekuna |
| A13 | Krzysztof, 44 lata | Osoba z niepełnosprawnością ruchową, rencista | Legitymacja osoby niepełnosprawnej, legitymacja emeryta-rencisty, dostępność sterowania |
| A14 | Ewa, 38 lat | Lekarka, dobrowolnie dostępna do pomocy w scenariuszu | Prawo wykonywania zawodu lekarza; oddzielna rola odbiorcy alarmu SOS |
| A15 | Piotr, 36 lat | Ratownik medyczny, dobrowolny odbiorca alarmów | Weryfikowany w docelowym rozwiązaniu profil pomagającego; brak założenia, że kwalifikacje wynikają z samego awatara |
| A16 | Ola, 26 lat | Osoba z padaczką | Dobrowolna karta medyczna, QR i wariant SOS po zasłabnięciu |
| A17 | Adam, 34 lata | Osoba z cukrzycą leczoną insuliną | Drugi wariant karty medycznej i odrębnej, zatwierdzonej instrukcji pomocy |
| A18 | Oksana, 30 lat | Mieszkanka Polski objęta ochroną czasową, bariera językowa | Dokument ochrony czasowej i prosty język; dodatkowy język poza PL/EN/DE wymaga osobnej decyzji |

Wiek i status emeryta/rencisty są osobnymi polami danych. Uprawnienia, świadczenia i dokumenty wymagają jawnego przypisania w fixture; nie wynikają automatycznie z wieku, płci, choroby czy bezrobocia. Nie zakładać, że każdy profil ma mDowód i komplet takich samych usług.

## Warianty zamiast kolejnych postaci

- Kierowca: ważne uprawnienia; mandat oczekujący; punkty karne; dokument lub konkretna kategoria zbliżająca się do końca ważności; uprawnienie już nieważne; brak danych. Oddzielić ważność dokumentu, kategorii, badań i ubezpieczenia pojazdu. Nie wpisywać progów ani terminów prawnych bez weryfikacji źródła przy implementacji.
- Rodzina: KDR rodzica i dziecka z powiązanymi profilami; rodzic bez KDR; małe dziecko bez własnego telefonu; opiekun dziecka z niepełnosprawnością. Pokazywanie danych dziecka wymaga jawnego powiązania, nie samego wspólnego nazwiska.
- Zdrowie: profil bez udostępnionej karty; karta z padaczką; karta z cukrzycą; wariant ciężkiej alergii; nieaktualna karta; brak zgody. Nie łączyć wszystkich chorób w jednej osobie tylko dla wygody demonstracji.
- Pomagający: lekarz, ratownik, przeszkolony świadek, przypadkowy świadek. Zawód i potwierdzone kompetencje są osobne od aktualnej dostępności, zgody na alarmy i lokalizacji.
- Dostępność: osoba słabowidząca, niewidoma z czytnikiem ekranu, głucha lub słabosłysząca, z ograniczoną sprawnością ręki i osoba potrzebująca prostego języka. Te warianty mogą dotyczyć różnych grup wieku.
- Sytuacja życiowa: pracownik, JDG, działalność zawieszona, bezrobocie bez zasiłku i z przyznanym świadczeniem. Określenie „na zasiłku” trzeba zastąpić konkretnym typem i statusem świadczenia w danych.
- Miejsce i łączność: miasto, mniejsza miejscowość, wieś; internet dostępny, brak internetu, odmowa lokalizacji, brak Bluetooth, żaden odbiorca w pobliżu.
- Zdarzenie: osoba poszkodowana, świadek, opiekun i odbiorca SOS. Każdy może zgłosić zagrożenie na przejeździe; nie potrzeba osobnej persony „kolejarz”.

## Powiązanie z rzeczywistym katalogiem

W oficjalnym katalogu potwierdzono dokumenty szkolne/studenckie, emeryta-rencisty, KDR i osoby niepełnosprawnej oraz usługi Firma, Mandaty i Punkty karne. To odniesienia funkcjonalne, bez deklaracji podłączenia projektu do tych rejestrów. [Dokumenty mObywatela](https://info.mobywatel.gov.pl/dokumenty), [usługi mObywatela](https://info.mobywatel.gov.pl/uslugi).

KDR może dotyczyć rodzica oraz uprawnionego dziecka; posiadanie dzieci samo w sobie nie oznacza jej przyznania. [Karta Dużej Rodziny](https://info.mobywatel.gov.pl/dokumenty/karta-duzej-rodziny).

W katalogu jest Prawo wykonywania zawodu lekarza oraz Dokument ochrony czasowej, wcześniej Diia.pl. Obecność PWZ nie oznacza istnienia usługi powiadamiania pobliskich lekarzy w naszym projekcie. [PWZ lekarza](https://info.mobywatel.gov.pl/dokumenty/prawo-wykonywania-zawodu-lekarza), [mapa dokumentów](https://info.mobywatel.gov.pl/mapa-strony).

## Dane i grafiki do przygotowania

Proponowany kontrakt profilu: stały identyfikator, fikcyjne imię, data urodzenia i data odniesienia demo, relacje rodzinne, dokumenty, uprawnienia, sprawy, potrzeby dostępności, zgody oraz przypisane warianty. Wiek obliczać spójnie dla daty odniesienia. Minimalna karta medyczna jest oddzielna od pełnego profilu.

Grafiki powinny mieć wspólny styl i format, zróżnicowanie wieku i wyglądu oraz odpowiedni opis alternatywny. Bez fotografii rzeczywistych osób, prawdziwych numerów dokumentów, PESEL i danych zdrowotnych. Nie kodować ubóstwa, mandatu ani diagnozy w wyglądzie postaci. Profile rodzinne i medyczne muszą mieć równie wiarygodne warianty bez zdarzenia kryzysowego.

**Proponowana kolejność:** zatwierdzić roboczy katalog danych i zakres dokumentów → przenieść dane do aplikacyjnych fixtures z relacjami → wygenerować ilustracje → dodać przełącznik i izolowane konteksty → przypisać scenariusze i testy. Liczba 18 nie jest jeszcze zatwierdzonym zakresem implementacji wszystkich postaci. Równoległe uruchomienia i skanowanie między nimi opisuje [architektura sesji i QR](0207-multi-session-qr.pl.md).

[Projekt](0100-project.pl.md) · [Zgłoszenia zagrożeń i SOS](0106-danger-reporting-sos.pl.md) · [Backlog](9999-backlog.pl.md)
