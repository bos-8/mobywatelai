---
file: .ai/memories/2026-11-28/20261128-020452-2a05eb30-shared-mocks-personas-qr.md
brief: 'Uzgodnione stałe mocki, prawdziwy LLM, katalog awatarów i niezależne konteksty QR.'
created: 2026-11-28T02:04:52.0177655+01:00
updated: 2026-11-28T02:04:52.0177655+01:00
tags: [handoff, decisions, mock-data, personas, qr, llm]
---

# Aktualne ustalenia: mocki, persony i QR

## Najważniejsze doprecyzowanie użytkownika

- **D-33: dane demo są wspólne, stałe i mockowane; rzeczywiście generowana ma być odpowiedź LLM.** Persony, dokumenty, mandaty, świadczenia, informacje zdrowotne, przykładowe sprawy oraz wyniki symulowanych narzędzi są wcześniej przygotowane i jednakowe na urządzeniach.
- Model odpowiada na podstawie mocków i dobiera dozwolone narzędzia. Nie tworzy nowych faktów o osobie, nie zmienia katalogu i nie wykonuje rzeczywistych zgłoszeń urzędowych, kolejowych ani medycznych.
- Osobne rozmowy, zgody, identyfikatory, terminy ważności oraz statusy QR są zmiennym stanem technicznym. Sam katalog mocków nie wymaga bazy danych. Magazyn i retencja stanu runtime nadal pozostają do wyboru.
- Ten zapis zastępuje wcześniejszą interpretację polegającą na tworzeniu niezależnych, zmieniających się kopii danych obywatela lub synchronizowanego świata postaci. Ten sam awatar ma te same dane źródłowe wszędzie; osobne są jego konteksty obsługi.
- Qwen3 32B przez Bedrock/AgentCore we Frankfurcie pozostaje dotychczasowym wariantem bazowym. Użytkownik dopuszcza Qwen lub Bielik; konkretny endpoint Bielika i sposób wyboru modelu nie są jeszcze ustalone ani zweryfikowane. Nie zmieniać samodzielnie regionu, modelu ani infrastruktury.

## Dokumentacja przygotowana po poprzednim commicie

- `docs/0105-demo-personas.pl.md`: macierz pokrycia wieku, rodziny, pracy, kierowców, zdrowia i dostępności.
- `docs/0107-avatar-catalog.pl.md`: roboczy katalog 18 fikcyjnych postaci A01–A18, daty urodzenia i wiek dla daty scenariusza 2026-11-28, zajęcia, krótkie historie, dokumenty demo, relacje rodzinne oraz sześć par/testów QR. Bez prawdziwych identyfikatorów i danych zdrowotnych. To dokument, nie aplikacyjne fixtures ani gotowe ilustracje.
- `docs/0106-danger-reporting-sos.pl.md`: wspólne wejście zgłaszania zagrożenia, LLM wybierający narzędzia, SOS medyczny i przejazdy kolejowe. W bazowym demo narzędzia zwracają przygotowane rezultaty DEMO.
- `docs/0207-multi-session-qr.pl.md`: wspólne mocki i osobne konteksty kart/urządzeń; proponowane kontrakty, zakresy danych i kryteria odbioru.
- Uaktualniono README, mapy projektu/architektury, założenia do D-33, architekturę docelową i backlog IDEA-08–IDEA-11 oraz P0-06/P1-04. Wszystkie zadania implementacyjne pozostają otwarte.

## Równoległe persony i QR

- **D-32:** osoba A na komputerze oraz B na telefonie mogą działać równocześnie. B skanuje QR A, otrzymuje tylko wybrane dane, zachowuje własny profil i rozmowę.
- Rozdzielić `personaId` (wspólny wzorzec) od `contextId` (konkretna karta/urządzenie) i sesji AgentCore. Nie używać jednej globalnej aktywnej persony w cookies, localStorage ani module serwera.
- Proponowany przepływ: A wybiera zakres → krótko ważne zaproszenie QR → B skanuje → A zatwierdza konkretnego odbiorcę → B dostaje ograniczony wynik DEMO. QR nie zawiera całego dokumentu, diagnozy ani poświadczenia sesji. Początkowe 120 sekund jest propozycją do odbioru.
- Zgody i wyniki wymiany są izolowane. Trzecia osoba może wybrać ten sam fikcyjny wzorzec, lecz nie może odczytać cudzej rozmowy, zgód ani wyniku wymiany.
- Zmiana persony tworzy nowy kontekst i unieważnia oczekujące zaproszenia starego. Trzeba obsłużyć odświeżenie i duplikowanie kart, równoczesne skany, wygaśnięcie, odmowę, powtórzenie i brak sieci.
- Wspólny stan zaproszeń musi mieć atomowe rozstrzygnięcia przy wielu instancjach. Nie wybrano magazynu ani nie zaimplementowano endpointów.
- Skan QR nie wymaga LLM. Fizyczny test komputer–telefon wymaga osiągalnego HTTPS i zgody na aparat; obecny launcher DEV jest na loopback i wymaga osobnego przygotowania do takiego testu.

## SOS i zgłaszanie zagrożeń

- Rozróżnić utratę dokumentów od medycznego SOS. Dla medycznego SOS użytkownik wskazał zasłabnięcie/wypadek, padaczkę i inne karty zdrowia, minimalny odczyt bez odblokowania, pobliskich pomagających oraz hold 15 sekund do rozesłania alertu.
- Odczyt informacji i kontakt alarmowy mają niezależną natychmiastową ścieżkę. Minimalna karta ratunkowa wymaga wcześniejszego dobrowolnego udostępnienia; nie omija się zgody zwykłego QR przez zmianę etykiety na SOS.
- Instrukcje medyczne wymagają zatwierdzenia merytorycznego; model nie generuje doraźnie nowej procedury leczenia. Zawód lekarza w fixture nie nadaje automatycznie dostępu do całej karty innej osoby.
- Zgłoszenie kolejowe rozróżnia bezpośrednie zagrożenie, np. auto na torach, od samej usterki infrastruktury. Oficjalne źródła i zasady Żółtej Naklejki są w docs/0106. Nie deklarować powiadomienia służb, PLK ani zatrzymania pociągów na podstawie odpowiedzi LLM lub mocka.
- Prawdziwa blokada ekranu, praca w tle i lokalne powiadamianie offline nie są zaimplementowane w WEB. Ewentualna próba natywna to przyszły zakres; demonstracja może je jawnie symulować.

## Stan i sprawdzenia

- Ostatni sprawdzony commit to `56daf55` — aplikacja Next.js, responsywny telefon, wysuwany aside i wcześniejsza dokumentacja. Nie wykonano pusha.
- Po nim zmieniano dokumentację; nowa dokumentacja profili/SOS/QR i doprecyzowanie D-33 pozostają niezatwierdzone. Nie zmieniano kodu aplikacji w tym etapie planowania.
- Sprawdzenie 18 unikalnych identyfikatorów, odpowiadających kart i poprawności wieku dla daty odniesienia przeszło. Kontrole taksonomii, linków, Markdown i diff przeszły po ostatnich zmianach dokumentacji.
- Nie wykonano jeszcze testu działających sesji/QR ani prawdziwego LLM w aplikacji. Nie utożsamiać planu z zaimplementowaną funkcją.
- Szczegóły działającego UI i poprzednich testów są w starszym checkpointcie UI. Dane środowiskowe, certyfikaty, tokeny i logi nie należą do pamięci repo.

## Następne decyzje

1. Wybrać pierwszy kompletny scenariusz; sprawdzenie danych przez QR było rekomendacją, nie zatwierdzonym wyborem.
2. Ustalić sposób wyboru modelu: konfiguracja serwera lub przełącznik Qwen/Bielik, po potwierdzeniu endpointów.
3. Ustalić reset i retencję rozmów, zgód oraz wymian. Reset nie zmienia stałego katalogu mocków.
4. Następnie wdrażać zatwierdzony zakres według backlogu, bez automatycznego deployu i bez uruchamiania płatnych zasobów na podstawie samej dokumentacji.
