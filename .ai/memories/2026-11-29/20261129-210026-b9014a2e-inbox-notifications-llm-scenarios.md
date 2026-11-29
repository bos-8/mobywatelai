---
file: .ai/memories/2026-11-29/20261129-210026-b9014a2e-inbox-notifications-llm-scenarios.md
brief: 'Aktualny nagłówek bez lupki, wspólne AI/wyszukiwanie, poprawka route, poczta i powiadomienia oraz 12 scenariuszy przyszłego LLM.'
created: 2026-11-29T21:00:26+01:00
updated: 2026-11-29T21:00:26+01:00
tags: [handoff, phone, navigation, inbox, notifications, llm, scenarios, validation]
---

# Poczta, powiadomienia i scenariusze LLM

## Wiążący stan UI

- Nagłówek telefonu: **godło → grupa tytułu z dropdownem na głównej / Cofnij na podstronach → koperta → dzwonek**. Obowiązuje też w QR. Lupka została usunięta z góry na późniejsze polecenie użytkownika; wcześniejsze notatki o trzech prawych ikonach są historyczne.
- Jedno wejście AI/wyszukiwanie w dolnej zakładce AI. Statyczna ikona `SearchAssistantIcon` łączy chmurkę i lupę; nie miga. Kontrolowany wspólny formularz obsługuje lokalne wyszukiwanie dokumentów i usług oraz propozycję rozmowy. Powrót z dokumentu zachowuje zapytanie i fokus wyniku.
- Lokalna propozycja zmiany motywu respektuje docelowy jasny/ciemny wariant, potwierdzenie i anulowanie. Preferencję stosuje istniejący ThemeProvider. Bielik/Qwen i Harness nie są podłączeni; brak udawanej odpowiedzi modelu.
- Zachować stałe proporcje kart, istniejące reguły QR/zdrowia, menu Dokumenty z dostępem do panelu projektu i dolne Dokumenty / Usługi / Kod QR / AI / Więcej.

## Poprawka błędu route

- Użytkownik zgłosił destrukturyzację `tasksOpen` z niezdefiniowanego `route` w PhoneScreen. Przy odczycie źródeł jedyny rodzic przekazywał route, a hook zawsze je zwracał. Oryginalnego błędu nie odtworzono; niespójny DEV/HMR pozostał hipotezą.
- PhoneScreen pobiera teraz personę, route, navigate i back bezpośrednio z `usePhoneNavigation`. HomeWorkspace nie przekazuje tych propsów; nadal korzysta z hooka dla panelu i gestu Home.
- Nie przedstawiać starego HMR jako potwierdzonej przyczyny. Zweryfikowano działanie poprawionego kodu w buildzie produkcyjnym i przeglądarce.

## Poczta i powiadomienia — wykonane lokalnie

- Wspólny komponent `app/src/ui/components/phone/communications.tsx`, jego CSS i fixtures `app/src/schema/phone-communications.ts`.
- URL z prefiksem języka i `?persona=Axx`: `/inbox`, `/inbox/welcome`, `/inbox/documents`, `/inbox/security`; `/notifications`, `/notifications/identity`, `/notifications/health`, `/notifications/safety`.
- Koperta i dzwonek otwierają prawdziwe podstrony aplikacji, również z nagłówka QR. Listy mają nadawcę, datę, temat, skrót, status przeczytania i oznaczenie wszystkich jako przeczytane. Szczegóły mają pełną treść oraz przejście do dokumentu, spraw albo usług ochrony danych.
- Stan przeczytania i kropki przy ikonach są lokalnym stanem PhoneScreen: reset przy odświeżeniu, zmianie persony, blokadzie lub geście Home wymuszającym ponowne zamontowanie komponentu. Brak trwałej skrzynki i zewnętrznej integracji. Własne URL odtwarzają widok, nie utrwalają statusu przeczytania.
- Powiadomienie zdrowia dostępne tylko przy przypisanej karcie medical; niekompatybilny deep link wraca do listy. Nieznane identyfikatory odrzuca parser. Widoki PL/EN/DE, zwrot fokusu i powrót do widoku otwierającego listę. Podczas tych podstron dolny pasek nie oznacza fałszywie aktywnej zakładki Dokumenty.

## Scenariusze przyszłych rozmów — dokumentacja

- Kanoniczny dokument: [0113 — scenariusze rozmów z LLM](../../../docs/0113-llm-conversation-scenarios.pl.md), podłączony z routera projektu, dokumentu 0112 i backlogu.
- Przeanalizowano odczytowo `mockup/scenarios.js`, `serwer/agent.py`, `narzedzia.py`, `akcje.py` w sąsiednim projekcie referencyjnym `mobywatel-ai`; bez uruchamiania serwera czy modeli.
- Referencja rozdziela skryptowe dialogi/regex oraz agenta z narzędziami, podglądem i potwierdzeniem. Ma stłuczkę, portfel, PESEL, SMS i sprawy urzędowe. Nie znaleziono dedykowanej ścieżki torów/Żółtej Naklejki. Demonstracyjny wynik akcji nie dowodzi dwóch podpisów ani doręczenia służbom.
- 12 opisanych scenariuszy: kolizja/wypadek; auto na torach; awaria rogatek; zagrożenie; zwierzę na drodze; status PESEL; utracony/znaleziony dokument; oszustwo/SMS; wygasanie dokumentów i uprawnień; pomoc i QR ratunkowy; preferencje/dostępność; wyjaśnienie pisma i odpowiedź.
- Dokument zawiera drzewa, pytania i odpowiedzi, przebieg stłuczki, proponowane narzędzia i stany, warianty fixtures oraz macierz odbioru. To przyszły zakres, bez implementacji LLM i bez zamykania IDEA w backlogu.
- Pilna pomoc jest niezależna od generacji LLM. Obrażenia lub niepewność przerywają oświadczenie; nowy objaw może przerwać dowolny etap. Brak modelu, internetu, GPS, zdjęcia lub numeru przejazdu nie blokuje pokazania lokalnej instrukcji i kontaktu alarmowego. Bez 15-sekundowego oczekiwania przed 112.
- Tory: rozdzielić możliwość zjazdu sprawnym autem, niesprawny pojazd z opuszczeniem przez wszystkich pasażerów oraz świadka. Numer przejazdu 9 cyfr, bez zgadywania. Usterka bez pilnego zagrożenia ma właściwy kontakt techniczny; brak obietnicy zatrzymania pociągów lub wysłania zgłoszenia.
- Zasady oparto na sprawdzonych oficjalnych źródłach PLK, gov.pl, Policji, GDOŚ i CERT, podlinkowanych w dokumencie. Przed produkcyjną integracją procedury wymagają ponownej weryfikacji.
- Fakty/statusy i wyniki pozostają stałymi fixture; zmienne wypowiedzi LLM nie nadają uprawnień, nie modyfikują samodzielnie rejestru i nie zastępują potwierdzenia konkretnej operacji. Dane poszczególnych urządzeń/sesji nie mieszają się.

## Sprawdzenia i przekazanie

- Po zmianach UI przeszły `pnpm check`, `pnpm build`, 7 testów nawigacji/wyszukiwania i pełny `app/tests/identity-details.browser.mjs` w lokalnym Edge na osobnym serwerze produkcyjnym. Nowa poczta/powiadomienia: PL/EN/DE przy 320 px, szczegóły, statusy/kropki, focus, akcje, powrót do QR, deep link, reload i dostępność zdrowia. Pozostała regresja obejmowała wszystkie 19 person i widoki 1280/768/390/320 px. Obejrzano zrzut nowej listy.
- Dokumentacja: przeszły check-taxonomy, check-links, check-markdown oraz `git diff --check -- docs`. Mermaid wykryty; parser ścisłej składni nie był dostępny, więc nie deklarować jego PASS.
- Przy tym zapisie lokalny HEAD to `c8809cc`. Nowa poprawka route, poczta/powiadomienia i dokumentacja 0113 są niezatwierdzone; nie wykonywano teraz commita, fetch ani pusha. Nie traktować tego jako świeżej weryfikacji zdalnego repo.
- Następny etap według użytkownika: późniejsze wdrożenie scenariuszy do Harnessa i LLM. Nie zaczynać samej integracji z polecenia zapisania dokumentacji lub pamięci. Nie cofać istniejących zmian aplikacji przy następnym zadaniu.
