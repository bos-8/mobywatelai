---
file: .ai/memories/2026-11-30/20261130-102913-d3675c13-llm-personas-settings-handoff.md
brief: 'Lokalny stan: dane kierowców i postęp odczytu LLM, 16 narzędzi, panele Więcej, persony i poprawiony aside.'
created: 2026-11-30T10:29:13+01:00
updated: 2026-11-30T10:29:13+01:00
tags: [handoff, llm, tools, personas, settings, ui, validation]
---

# Persony, ustawienia i odczyt danych LLM — stan przekazania

## Status prac

- Zapis na wyraźne polecenie użytkownika. Ostatnie funkcje są lokalne: bez commitu, pusha i wdrożenia. Przy zapisie branch `main`, HEAD `1849668`; duży diff obejmuje również wcześniejsze ukończone zadania. Zachować cudze i wcześniejsze zmiany.
- Poniżej zapisano implementację i faktycznie wykonane kontrole. Historyczny deployment opisuje poprzednia notatka OAuth/Lightsail; w tych zadaniach nie wykonywano nowego audytu AWS ani publikacji.
- Katalog nadal zawiera 19 fikcyjnych person. Wspólne, stałe dane mają datę odniesienia 2026-11-28. Rozmowy/sesje są odrębne; zmienna odpowiedź pochodzi z LLM. Bez rzeczywistych rejestrów i wysyłki do służb.

## Asystent i punkty karne

- Nazwa **Osobisty Bielki**, skrót **mBielki**, jest zamierzona. Aktywnym modelem pozostaje Qwen3 Next 80B A3B; **Bielik PERUN ready!** to kierunek rozwoju, nie aktywna integracja Bielika.
- `schema/demo-driver-points.ts` zawiera niezmienne dane 11 person z kartą prawa jazdy: datę pierwszych uprawnień, aktywne/tymczasowe punkty, limit, rezerwę i przekroczenie. A04/A16: 6 aktywnych, limit 24, pozostaje 18. A02: 4/20, pozostaje 16. A09: 22 aktywne i 2 tymczasowe osobno. A10: nieznany stan punktów i wygasły dokument.
- `read_driver_documents` zwraca te dane zamiast bezwarunkowego null; mandaty nadal pozostają nieznane. Limit wynika z pierwszego wydania uprawnień, nie wieku, odnowienia czy tymczasowego dokumentu. Osiągnięcie limitu nie jest przekroczeniem; rezerwa nie staje się ujemna. Null nie oznacza zera.
- Reguły 20/24 sprawdzono 2026-11-30 w https://www.gov.pl/web/gov/sprawdz-swoje-punkty-karne. Źródło i data są też w kodzie oraz `docs/0212-llm-application-integration.pl.md`. Nie wyliczać z pamięci terminów usunięcia punktów ani nie deklarować decyzji urzędu.
- `tool-routing.ts` wymaga właściwego natywnego odczytu dla rozpoznanych pytań o dane: m.in. punkty, PESEL, dokumenty, zdrowie, terminy i podsumowanie obywatela. `answer-gate.ts` blokuje dosłowne nazwy narzędzi i odpowiedź przed wymaganym odczytem. Jeden ograniczony retry naprawia błędną odpowiedź; tekst modelu nigdy nie jest wykonywany jako narzędzie. Ten sam runtime session i prawidłowe native toolResult pozostają wymagane.
- `publicState` pomija stare odpowiedzi będące nazwą funkcji, zachowując rozmowę. Citizen Check zwraca właściciela, dokumenty, jawne statusy ważności, terminy, kompletność zdrowia i trójstanowy PESEL. Nieznany status nie odbiera prawnych uprawnień do zastrzeżenia.
- NDJSON ma przejściowy event `progress`: `collecting` → `answering`. Nowy klient wysyła **X-Assistant-Progress: 1**; starszy klient nie dostaje dodatkowego typu zdarzenia. UI pokazuje „Zbieranie danych użytkownika…”, potem generowanie odpowiedzi. Status nie trafia do historii i znika po zakończeniu, błędzie lub resecie.

## Więcej i narzędzia nawigacji

- Wszystkie 15 pozycji mają panele `/[locale]/more/[item]?persona=Axx`. `phone-more.ts` jest listą dozwolonych identyfikatorów; `phone-navigation.ts` odrzuca nieznane ścieżki.
- Wygląd: działające selecty motywu system/light/dark i kontrastu normal/high, używające istniejących providerów oraz cookie. Język: PL/EN/DE, z zachowaniem persony i adresu panelu. Powiadomienia: linki do istniejących list powiadomień i poczty.
- Pozostałe panele prezentują dostępne dane i zakres: bez zmiany hasła, prawdziwej biometrii, edycji danych, wystawiania certyfikatów, wysyłki opinii/pomysłów czy usuwania kont.
- Katalog `infra/aws/harness/config/tools.json` ma **16 narzędzi**, używanych także jako kontrolowany override wywołania z aplikacji. `read_app_settings` odczytuje preferencje; `show_app_setting` tworzy przycisk z dozwolonym ID, nigdy dowolnym URL. `read_app_guide` ma instrukcje wszystkich paneli i również tworzy ich przycisk.
- „Jak zmienić motyw?” daje instrukcję i przycisk; nie zmienia motywu. Ręczny select zmienia go od razu. „Zmień motyw na ciemny” nadal wymaga `prepare_preferences` oraz potwierdzenia w UI. Powrót z panelu odtwarza tę samą rozmowę. Ustawienia są też uwzględniane w wyszukiwaniu.

## Persony, karty i projekty

- A16 Aleksandra Zając jest także doktorantką informatyki na trzecim roku. Jako jedyna ma `doctoral`: fioletowa legitymacja z danymi, ważnością 2027-03-31, szczegółami, QR/8 cyframi, terminem w kalendarzu i powiadomieniem edukacyjnym. Nie zyskuje roli medycznej.
- Łącznie 11 osób ma prawo jazdy, 10 pojazd. Lekarka A14 ma Toyotę, ratownik A15 Škodę, chirurżka A19 BMW. Wygasłe prawo jazdy A10 ma czerwony stan w kartach, szczegółach, zadaniach, powiadomieniu i odczycie QR.
- Zachować oryginalne nasycone grafiki mDowodu i prawa jazdy. Nowe awersy pokazują realistyczny układ pól i zamaskowany PESEL; ujawnienie danych nie powiększa karty. Szczegóły identity/driving mają proporcje 85.6/53.98, odrębne od stosu głównego 358/234. Pełna tabela pozostaje poniżej.
- Poczta i powiadomienia mają treści oraz przejścia zależne od persony. Nowe dane nie nadają uprawnień medycznych: pełny ratunkowy odczyt nadal wymaga właściciela lub A14/A15/A19 i włączonego udostępniania; publiczny ICE A12 jest osobnym zakresem.
- Publiczne strony `/projects`, `/projects/sos`, `/projects/mbielki` w trzech językach. 13 przykładów AI ma dozwolone identyfikatory `scenario`; personę i przykład odtwarza URL. Linki QR do uruchomienia aplikacji powstają z bieżącego publicznego origin, także po deploymencie.
- SOS ma trzy role i opis planowanej rejestracji medycznej/przyjęcia nieprzytomnej osoby. To opis kierunku HIS/EDM; nie wdrożona integracja, potwierdzenie tożsamości z samego telefonu ani rzeczywista blokada Androida.
- Dokumentowe QR i cyfry rotują co dwie minuty. Publiczne fixture nie są poświadczeniami. Pojemność 8-cyfrowego mapowania podniesiono do 100 przypisań; nie przywracać wcześniejszego limitu 64.

## Aside i symbol asystenta

- Kolejność: przycisk blokady → dropdown persony sortowany po wieku → tabela osoby → sekcja Osobisty Bielki / Bielik PERUN ready! z jawną informacją o Qwen i linkiem scenariuszy. Podglądy, wybór osoby i blokada działają również w mobilnym panelu.
- `ui/basic/bielki-mark.tsx` zawiera własny symbol bielika z rozłożonymi skrzydłami; zastępuje wcześniejszą nieczytelną głowę/szyję w nagłówku asystenta, wysyłaniu i aside. Dolne AI ma ten sam symbol z małą lupą; bez migania i bez lupki w górnym pasku.

## Sprawdzenia i granice odbioru

- Ostatni pełny wynik: **95/95 testów**, typecheck, lint i build produkcyjny przeszły; diff check bez błędów. Testy obejmują granice 20/24, przekroczenie, zero/null, izolację person, wymagany odczyt i kolejność postępu/odpowiedzi.
- Przy zmianach katalogu narzędzi przeszło **7 testów Terraform z mock providerem**, bez tworzenia zasobów AWS. Nie jest to dowód nowego wdrożenia.
- Rzeczywisty Qwen sprawdzony dla podsumowania obywatela, wygasłego dokumentu, nieznanego PESEL, instrukcji ustawień, linku języka, preferencji i punktów. Przykłady punktów: A02 4/20/16, A09 22 aktywne + 2 tymczasowe, A16 6/24/18. Status odczytu poprzedzał pierwszą deltę; zgodność starszego klienta potwierdzona.
- Edge: wszystkie 45 lokalizowanych paneli Więcej przy 320 px, preferencje po reloadzie, język/osoba, powiadomienia/cofanie, powrót do rozmowy, aside/blokada/tabela, karty/QR i symbol asystenta. To nie pełny audyt dostępności ani odbiór fizycznego skanera na Android/iOS.
- Testy przeglądarkowe muszą czekać na hydratację/fokus edytora przed wstrzyknięciem inputu oraz koniec animacji panelu przed zrzutem. Tymczasowe skrypty/zrzuty w TEMP nie są trwałym pakietem testowym; testy `.test.mjs` pozostają w repo.
- Własne serwery testowe na 3015 zatrzymano. Nie zatrzymywać serwera DEV użytkownika. Autoryzację, bieżący runtime i stan Git sprawdzać przed kolejną operacją; nie zapisywać env, poświadczeń, logów ani historii rozmów do pamięci.
