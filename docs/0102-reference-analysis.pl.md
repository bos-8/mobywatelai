---
brief: 'Potwierdzone elementy pobranego prototypu Python i JavaScript, symulacje oraz wyniki sprawdzeń offline.'
tags: [reference, analysis, migration, validation]
---

# Analiza pobranego prototypu

## Materiał i granice analizy

Analizowana kopia projektu znajduje się w katalogu `../mobywatel-ai` względem katalogu głównego tego repozytorium. Nie została tu skopiowana ani przepisana. Ustalenia dotyczą tej kopii, a nie kodu oficjalnej aplikacji mObywatel.

Przeczytano README, konfigurację kontenera i kluczowe moduły backendu oraz interfejsu. Wykonano sprawdzenia offline bez wywoływania płatnego modelu. Nie przeprowadzono pełnego testu w przeglądarce z mikrofonem, aparatem i rzeczywistym dostawcą AI.

## Obecna budowa

| Obszar | Implementacja | Najważniejsze pliki w kopii referencyjnej |
| --- | --- | --- |
| HTTP i API | Python, `ThreadingHTTPServer`, biblioteka standardowa | `serwer/server.py` |
| Agent | Pętla do 10 kroków, obsługa dostawców i zdarzeń UI | `serwer/agent.py` |
| Narzędzia | 33 odczytowe, 27 akcji, 6 interfejsu; łącznie 66 | `serwer/narzedzia.py` |
| Akcje | Oddzielne funkcje podglądu i wykonania | `serwer/akcje.py` |
| Dane | Fikcyjne profile i rejestry, data świata 18.10.2026 | `serwer/dane.py`, `serwer/persony.py` |
| Wiedza | Lokalne wyszukiwanie BM25 po JSONL | `serwer/wiedza.py`, `serwer/wiedza/` |
| Frontend | HTML, CSS, JavaScript bez Reacta | `mockup/` |
| Tryb bez modelu | Gotowe scenariusze rozmów | `mockup/scenarios.js` |
| Głos | OpenAI lub ElevenLabs | `serwer/server.py`, `mockup/agent.js` |
| Tłumaczenia | Statyczne słowniki; tłumaczenie rozmowy zależy od OpenAI | `serwer/tlumacz.py`, `serwer/i18n/`, `serwer/glosariusz/` |
| Wymiana danych | Własny znak optyczny, kamera i polling API | `mockup/znak.js`, `mockup/znak-kod.js`, `serwer/server.py` |

Baza zawiera 1844 podstawowe karty i 17 dodatkowych, łącznie **1861 kart**, oraz 22 676 podstawowych fragmentów i 93 dodatkowe, łącznie **22 769 fragmentów**. Liczba rekordów nie oznacza pokrycia wszystkich aktualnych usług urzędowych.

Instrukcja systemowa ma około 11,8 tys. znaków, a serializowane definicje narzędzi około 29,9 tys. znaków. Są to znaki, nie zmierzone tokeny Qwen. Przed migracją należy zmierzyć faktyczny koszt kontekstu wraz z historią i wynikami narzędzi.

## Mechanizm rozmowy

1. Przeglądarka wysyła do `/api/agent` historię `messages`, stan `stan`, profil `osoba` i ewentualne `confirm`.
2. Agent wywołuje dostawcę modelu oraz wybrane narzędzia.
3. Odczyty zwracają dane i karty; akcje najpierw zwracają kartę potwierdzenia.
4. Przy kolejnym żądaniu z potwierdzeniem serwer wykonuje wskazaną akcję i odsyła nowy stan.
5. Odpowiedź jest zwracana jako kompletny JSON po zakończeniu przetwarzania, bez strumieniowania tokenów do klienta.

Dobrym wzorcem do zachowania jest rozdzielenie danych, kart prezentacji oraz podglądu i wykonania akcji. Migracja wymaga jednak zmiany źródła zaufanego stanu.

## Symulacje i ograniczenia

| Ustalenie | Dowód w kodzie | Konsekwencja migracji |
| --- | --- | --- |
| Face ID to animacja | `mockup/core.js`, funkcja `faceid()`, timery `setTimeout` | Nie traktować jej jako dowodu tożsamości ani zgody biometrycznej |
| Odczyt zdjęcia jest wpisany na stałe | `mockup/agent.js`, obsługa przycisku `#cam` wysyła gotowy tekst | Rzeczywisty OCR musi mieć osobny przepływ pliku i test |
| Stan i historia pochodzą od klienta | `serwer/server.py`, `/api/agent`; `serwer/agent.py`, `_run()` | Backend ma sam ustalać uprawnioną sesję i oczekującą akcję |
| Potwierdzenie opiera się na danych żądania | `_run()` szuka `tool_use` w przesłanej historii i sprawdza `confirm.ok` | Sam identyfikator i flaga z klienta nie wystarczają do wykonania prawdziwej operacji |
| Brak logowania i limitów płatnych wywołań | README i publiczne ścieżki API w `server.py` | Dodać kontrolę dostępu do API i ograniczenia kosztu |
| Rejestry i wyniki urzędowe są demonstracyjne | `dane.py`, `persony.py`, `akcje.py` | Zachować jasne oznaczenie symulacji |
| Lista ostrzeżeń CERT jest lokalną listą demo | `serwer/dane.py`, obsługa analizy wiadomości | Nie deklarować bieżącej weryfikacji w CERT bez integracji |
| Wymiana danych między urządzeniami korzysta z pamięci procesu | Globalny słownik `ZN` w `server.py` | Przy wielu instancjach potrzebny wspólny stan i projekt bezpieczeństwa protokołu |
| Logi zawierają treści rozmów i rozpoznany tekst | `log()`, ścieżki agenta i STT | Zaprojektować minimalizację i retencję przed publikacją |
| Wiedza jest statycznym zbiorem | JSONL oraz `_wczytaj()` w `wiedza.py` | Aktualizacja źródeł nie odbywa się automatycznie |

Test offline ze spreparowaną historią `tool_use` i `confirm.ok=true` zmienił demonstracyjny stan PESEL. Wywołanie modelu zostało zastąpione atrapą; nie wykonano żadnej rzeczywistej operacji urzędowej. Test potwierdza granicę zaufania w prototypie, nie atak na zewnętrzny system.

## Co wykorzystać

- Scenariusze i fikcyjne profile jako materiał do testów oraz demonstracji.
- Nazwy i semantykę wybranych narzędzi jako punkt wyjścia do kontraktów TypeScript.
- Podział akcji na podgląd i wykonanie.
- Karty danych, potwierdzeń, wyniku oraz przyciski dalszych odpowiedzi.
- Lokalny zbiór wiedzy i BM25, po sprawdzeniu aktualności i warunków wykorzystania.

Nie trzeba przenosić wszystkich dostawców modeli, języków i narzędzi do pierwszego zakresu. Bezpośrednie przepisanie całej pętli z Pythona do Next.js nie jest przesądzone, ponieważ orkiestracja ma działać w AgentCore.

## Wyniki sprawdzeń

| Sprawdzenie | Rzeczywisty wynik | Ograniczenie |
| --- | --- | --- |
| Parsowanie składni Python | 8 plików poprawnych | Nie jest testem wszystkich ścieżek wykonania |
| `node --check` | 9 plików JS poprawnych | Nie sprawdza zachowania DOM i urządzeń |
| Powiązanie akcji | Wszystkie 27 akcji mają podgląd i wykonanie | Nie dowodzi poprawności reguł domenowych |
| Parsowanie JSONL i zliczenie wiedzy | Zbiory odczytane poprawnie | Nie potwierdza aktualności prawnej treści |
| Zapytanie BM25 o dowód osobisty | Zwróciło właściwe karty gov.pl | Jedno zapytanie nie mierzy jakości całego wyszukiwania |
| Lokalne GET | `/api/health`, `/aplikacja`, `/komputer`, `/api/i18n?lang=en`: HTTP 200 | Tryb bez kluczy, bez płatnej integracji |
| Lokalne POST bez klucza | `/api/agent`: oczekiwane HTTP 503 | Brak testu rzeczywistego modelu |
| Test spreparowanego potwierdzenia | Demonstracyjna akcja została przyjęta | Model zastąpiony atrapą; brak rzeczywistej biometrii |

Sprawdzenia dotyczyły pobranej kopii, a nie nieistniejącej jeszcze aplikacji Next.js. Nie są deklaracją gotowości produkcyjnej ani odbioru wdrożenia AWS.

## Warunki ponownego wykorzystania

README kopii deklaruje MIT dla kodu oraz wyjątki dotyczące oznaczeń mObywatela, godła, wyglądu dokumentów, zdjęć i treści usług. Przy przenoszeniu kodu zachować informacje licencyjne; przed publikacją sprawdzić osobno wykorzystane materiały. Nie skopiowano tych zasobów do tego repozytorium.

[Projekt](0100-project.pl.md) · [Założenia](0101-assumptions.pl.md) · [Backlog](9999-backlog.pl.md)
