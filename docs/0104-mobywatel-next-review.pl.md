---
brief: 'Analiza pakietu mobywatel-next: przydatne wzorce UX, dane i tokeny, rozbieżności oraz propozycje adaptacji do obecnego projektu.'
tags: [reference, analysis, ux, accessibility, fixtures, product]
---

# Co warto wykorzystać z mObywatel NEXT

## Wniosek i status materiału

Pakiet `../mobywatel-next` względem katalogu głównego repozytorium jest materiałem projektowym, a nie implementacją Next.js. Najwięcej wartości wnoszą opis pełnego procesu pisma, nawigacja niezależna od czatu, model centrum spraw, przejrzystość dostępu do danych oraz wymagania odbioru.

Wnioski poniżej są propozycjami do wyboru, nie zatwierdzonym rozszerzeniem zakresu. Nie skopiowano kodu ani zasobów do `app/`; nie zmieniono uzgodnionych Next.js, Lightsail, AgentCore Harness, Qwen3 32B ani regionu Frankfurt.

## Co zawiera pakiet

| Materiał | Potwierdzony zakres |
| --- | --- |
| Cały katalog | 31 plików: 4 Markdown, 1 HTML, 2 JSON i 24 SVG |
| `README.md` | Jawnie określa pakiet jako nieoficjalną koncepcję i niegotowy prototyp konkursowy |
| `preview.html` | Galeria 7 ekranów; jedyna zakodowana interakcja przełącza obrazy jasne/ciemne |
| `assets/` | 14 makiet SVG: 7 ekranów w dwóch motywach, tokeny i fikcyjne dane JSON |
| `docs/NAWIGACJA.md` | Specyfikacja 15 tras i przejść; trasy nie są zaimplementowane |
| `PROMPT_CODEX.md` | Proponowany zakres i instrukcja przyszłej implementacji, nie istniejący kod |
| `docs/raport/README.md` i jego assets | Raport koncepcyjny, 10 dodatkowych schematów, propozycje priorytetów, harmonogramu i KPI |

Nie ma `package.json`, kodu React/Next.js, backendu, testów aplikacji ani definicji infrastruktury. Elementy na obrazach nie są kontrolkami HTML. Przycisk zmiany motywu galerii nie oznacza, że działają formularze, asystent, nawigacja lub zapis sprawy.

Źródła odczytano statycznie. Nie renderowano makiet ani nie wykonywano audytu w przeglądarce. Nie wykonywano zawartej w `PROMPT_CODEX.md` instrukcji rozpoczęcia implementacji; stanowi ona analizowany materiał.

## Wzorce warte zanotowania

| ID | Wzorzec | Wartość dla naszego projektu | Dowód w pakiecie |
| --- | --- | --- | --- |
| NEXT-01 | Start / Dokumenty / Usługi / Sprawy / Profil, asystent jako dodatkowa droga | Użytkownik SOS lub słabowidzący nie musi zaczynać od rozmowy; funkcje mają przewidywalne położenie | `docs/NAWIGACJA.md:3–19,42`, `PROMPT_CODEX.md:18` |
| NEXT-02 | Centrum spraw: status, wymagane działanie, szkic, potwierdzenie i wznowienie | Sprawa może trwać dłużej niż rozmowa; pasuje do przypomnień i powrotu po przerwaniu | `docs/raport/README.md`, F01; `assets/sprawy-light.svg:1` |
| NEXT-03 | Analiza pisma: podsumowanie → źródło → data doręczenia → termin → działanie | Łączy pomysł MCP z dokumentami i kalendarzem; istotne ustalenie jest sprawdzalne przez użytkownika | `PROMPT_CODEX.md:21`, `assets/pismo-light.svg:1` |
| NEXT-04 | Historia dostępu do danych: kto, po co i kiedy | Uzupełnia scenariusze PESEL i kontrolę prywatności o zrozumiałe zdarzenia i zgłoszenie wątpliwości | `docs/raport/README.md`, F02; `assets/prywatnosc-light.svg:1` |
| NEXT-05 | Tryb prosty: mało głównych intencji, duże elementy i tekstowa alternatywa dla głosu | Bezpośrednio wspiera IDEA-01 SOS i IDEA-02 ograniczonego widzenia | `assets/dostepnosc-light.svg:1`, `PROMPT_CODEX.md:15,24` |
| NEXT-06 | Pełny przepływ zamiast zbioru niezależnych ekranów | Daje sensowną jednostkę implementacji i odbioru; nie trzeba od razu budować całego katalogu usług | `PROMPT_CODEX.md:20–26` |
| NEXT-07 | Powrót, zachowanie szkicu, reset i jawne stany niepowodzenia | Pozwala sprawdzić utratę połączenia, anulowanie i wznowienie, nie tylko idealny przebieg | `docs/NAWIGACJA.md:42`, `PROMPT_CODEX.md:29,32–36` |

Propozycję pięciu sekcji należy sprawdzić z naszym pierwszym procesem. Nie oznacza ona obowiązku zbudowania wszystkich 15 tras przed pokazem. SOS powinien być łatwo osiągalny z głównego ekranu, także bez wpisywania intencji do asystenta.

## Przepływ pisma jako kandydat do MVP

W pakiecie szczególnie spójny jest opis: Start → Sprawy → pismo → analiza → fragment źródłowy → potwierdzenie danych potrzebnych do ustalenia terminu → lista działań → załącznik demo → podgląd → zgoda → fikcyjne pokwitowanie.

Warto zastosować ten sposób modelowania również do wybranego przez użytkownika SOS: osobne kroki, jawny stan sprawy, konkretna karta potwierdzenia i wynik zapisany przy sprawie. Wybór pisma jako pierwszego procesu nadal wymaga decyzji; źródło nie zastępuje naszego P0-01.

Termin demonstracyjny musi mieć jawną regułę i pochodzenie. Sam tekst „7 dni od doręczenia” w fixture nie określa daty doręczenia ani nie potwierdza rzeczywistego terminu prawnego. Kalendarz i ewentualna prośba o przedłużenie wymagają rozdzielenia zgodnego z IDEA-05.

## Tokeny i wygląd: materiał startowy

`assets/tokens.json` zawiera:

- kolory: navy `#102544`, primary `#2458C6`, red `#E63946`, light `#F4F7FB`, dark `#0C1220`, success `#16835B`;
- promienie: karta 18, przycisk 14;
- odstępy: 4, 8, 12, 16, 24, 32;
- deklarację Inter/system-ui i docelowego obszaru interakcji 44 px.

Warto zachować ideę jednej biblioteki tokenów i wspólnych kart. Przed adaptacją trzeba zdefiniować role semantyczne, np. tło, powierzchnia, tekst główny/pomocniczy, obramowanie, fokus i statusy, osobno dla motywów.

Obecny JSON ma jedną mapę sześciu kolorów, bez kompletnych map light/dark. SVG używają Arial i miejscami innych promieni; deklaracje tokenów i grafiki nie tworzą jeszcze spójnego design systemu. Część tekstów makiet ma 10–12 px. Nie zmierzono kontrastu ani dostępności działania.

Do `app/` należałoby przenosić wzorce jako semantyczne komponenty React, nie jako gotowe ekrany SVG. Ogólne „Przejdź do następnego kroku”, obecne na różnych makietach, trzeba zastąpić nazwą konkretnej akcji.

## Dane demonstracyjne i konkretne rozbieżności

| Obiekt | Co istnieje w `assets/demo-data.json` | Co trzeba dopracować przed użyciem |
| --- | --- | --- |
| Cały zestaw | `demo`, `user`, `cases`, `accessLog`, `letter` | Spójny scenariusz, jawna wersja danych i reset demo |
| Użytkownik | `firstName`, `synthetic` | Izolację profilu i sesji; brak rzeczywistych danych osobowych |
| Sprawy | Dwie pozycje z `id`, `title`, `status`; ID `case-1` i `case-2` | Następny krok, szkic, daty, zdarzenia, dowód wyniku i powiązania z pismem |
| Historia dostępu | Jeden wpis: `institution`, `purpose`, `synthetic` | ID zdarzenia, czas, zakres danych i rozróżnienie danych demonstracyjnych od prawdziwego audytu |
| Pismo | `body`, `synthetic` | ID dokumentu i sprawy, datę doręczenia, wersję, źródło i lokalizację cytatu |

W JSON nie ma pól dat ani źródeł. ID spraw już istnieją; brak identyfikatorów dotyczy tu wpisu dostępu i pisma, nie wszystkich obiektów.

Rozbieżności wymagające naprawy przed demonstracją:

1. `sprawy-light.svg` i `sprawy-dark.svg` pokazują trzy sprawy, w tym zakończoną aktualizację adresu; fixture ma dwie.
2. Makiety prywatności pokazują dwa wpisy z czasem: urząd miasta i ZUS; fixture ma jeden wpis bez daty/czasu.
3. Makieta pisma pokazuje „strona 1, akapit 2”, ale fixture nie zawiera metadanych tego cytatu.

W naszym projekcie docelowe dane sprawy i oczekujące akcje nadal mają być kontrolowane przez backend. Przykładowe JSON mogą służyć jako fixtures; nie uzasadniają przeniesienia autorytatywnego stanu spraw do localStorage.

## Czego nie przejmować automatycznie

| Element źródła | Decyzja dla obecnego projektu |
| --- | --- |
| React + Vite + HashRouter i hosting statyczny | Zachowujemy istniejący Next.js App Router i plan Lightsail |
| Demonstracja bez backendu jako wariant domyślny | Można rozważyć jawnie oznaczony tryb fixtures do testów UI; docelowo pozostaje Next.js SERVER i API Harness |
| Opcjonalne Bielik/PLLuM i lokalne API | Pozostaje uzgodniony Qwen3 32B; Bielik jest osobnym pomysłem wymagającym decyzji i próby |
| Cztery ścieżki nazwane P0 w promptcie | To propozycja źródła, nie przyjęty zakres naszego konkursowego MVP |
| Szeroki raport o finansach, zdrowiu, kompetencjach i integracjach państwowych | Materiał do późniejszego wyboru; nie dopisujemy automatycznie pełnych modułów do implementacji |
| Wartości KPI i harmonogram 0–18+ miesięcy | Cele i szacunki autora; nie wyniki badania ani nasza estymacja |
| Historia dostępu i status PESEL na makiecie | Fikcyjne dane, nie potwierdzenie dostępu do rejestrów lub skutecznego zastrzeżenia |

Źródło ma też niespójne priorytety: analiza pisma jest P0 w `PROMPT_CODEX.md`, lecz P1 w raporcie; kalendarz odpowiednio P1 i P2. Należy wybrać jedną kolejność dla naszego MVP zamiast scalać etykiety.

W pakiecie nie znaleziono pliku LICENSE. Deklaracja autorskiego charakteru grafik nie określa sama zasad ich dalszego udostępniania; przed bezpośrednim kopiowaniem zasobów ustalić warunki wykorzystania.

## Co warto włączyć do odbioru

Proponowana macierz dla wybranego procesu: widoki 320/390/1280 px, motyw jasny i ciemny, tryb prosty, klawiatura, powiększenie, odświeżenie i bezpośredni link, Wstecz, zachowanie szkicu, anulowanie, pusty stan, błąd modelu oraz brak źródła.

Źródło proponuje automatyczne testy dostępności i testy przeglądarkowe. Można wykorzystać tę intencję, ale dobrać narzędzia do naszego repozytorium przy implementacji. Nie deklarować zgodności WCAG ani działających ścieżek na podstawie samych makiet lub listy przyszłych testów.

## Weryfikacja i następny krok

- Odczytano komplet czterech dokumentów i pełny spis 31 plików.
- Wydzielona analiza `assets/` i `preview.html` objęła tokeny, fixtures oraz makiety jako XML/tekst, bez renderowania.
- Sprawdzono 18 lokalnych odnośników Markdown w źródle; cele istnieją.
- Nie uruchamiano testów aplikacji, bo pakiet nie zawiera implementacji ani manifestu.
- Nie weryfikowano ponownie oficjalnych stron, statusu naboru ani źródeł starszego raportu. Samo występowanie tekstu o zamknięciu formularza w odczycie strony nie rozstrzyga jego bieżącego stanu.

Najpierw wybrać proces zgodnie z P0-01, następnie uzgodnić nawigację, model sprawy i kryteria odbioru. Dopiero potem adaptować komponenty i fixtures. Powiązania do istniejących zadań zebrano w [backlogu](9999-backlog.pl.md) jako notatki NEXT-01–NEXT-07, bez automatycznej zmiany priorytetów.

[Projekt](0100-project.pl.md) · [Pomysły użytkownika](0103-feature-ideas.pl.md) · [Założenia](0101-assumptions.pl.md) · [Backlog](9999-backlog.pl.md)
