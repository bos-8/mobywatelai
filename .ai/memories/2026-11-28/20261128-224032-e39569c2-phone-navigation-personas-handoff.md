---
file: .ai/memories/2026-11-28/20261128-224032-e39569c2-phone-navigation-personas-handoff.md
brief: 'Aktualny kontrakt telefonu: dolna nawigacja, 19 person, zdrowie i QR, blokada z tapetami, gesty i grafiki kart.'
created: 2026-11-28T22:40:32.7803698+01:00
updated: 2026-11-28T22:40:32.7803698+01:00
tags: [handoff, phone, navigation, personas, qr, health, gestures, assets, validation]
---

# Telefon, nawigacja i persony — aktualny stan

Ten zapis zastępuje starsze opisy wejścia do skanera, liczby person, wyglądu blokady i zachowania wysokiego kontrastu. Starsze notatki zachować jako historię.

## Nawigacja i QR

- Dolny pasek ma kolejność **Dokumenty, Usługi, Kod QR, AI, Więcej**. Pozostaje widoczny w szczegółach i ekranach QR, znika na blokadzie. Aktywna pozycja ma aria-current.
- Skaner został przeniesiony z nagłówka do **Kod QR**. Oferuje aparat i wczytanie zdjęcia; nie ma przełącznika skanowania/własnego mDowodu/karty ratunkowej. Nowy selektor testowy to `[data-phone-tab=qr]`, dawny `[data-phone-scan]` został usunięty.
- Własny mDowód QR otwiera wyłącznie ikona w prawym górnym rogu szczegółów mDowodu: `[data-document-identity-qr]`. Powrót zachowuje dokument i fokusuje tę ikonę. Usunięto powielony dolny przycisk QR mDowodu.
- Kod ratunkowy otwiera przycisk w karcie zdrowia albo rozwijane powiadomienie na blokadzie. Wejście do skanera nie udostępnia własnych kodów.
- Usługi mają działające wejście do karty zdrowia. Pozycje PESEL i zgłoszenia nadal pokazują komunikat niedostępności. AI ma osobny widok i formularz; ukryty poza AI formularz zachowuje szkic. Wysyłanie nadal nie wywołuje modelu.
- Więcej otwiera istniejące menu/panel. HomeWorkspace zapamiętuje element otwierający dialog i po zamknięciu oddaje mu fokus; po przebudowie telefonu stosuje fallback.
- [PhoneScreen](../../../app/src/ui/components/phone-screen.tsx) utrzymuje section, documentKind, qrMode i źródła powrotu fokusu. [PhoneBottomNav](../../../app/src/ui/components/phone/bottom-nav.tsx) oraz sections.tsx są osobnymi komponentami. Opis działania: [QR/Bielik](../../../docs/0112-qr-emergency-bielik-tools.pl.md) i [konwencje Next.js](../../../docs/0206-nextjs-source-structure.pl.md).

## Blokada, tapety i dolna krawędź

- Blokada przypomina Androida: aktualna godzina i data, powiadomienie mObywatela rozwijające się w miejscu, imię z inicjałem nazwiska, np. „Irena K.”, ratunkowy QR i przycisk odcisku palca na dole. Przycisk jest odblokowaniem makiety, bez biometrii systemowej.
- Powiadomienie rozwija się animacją 280 ms; ograniczony ruch wyłącza przejście. Otwarcie QR nie odblokowuje telefonu. Przy wyłączonym udostępnianiu A17 kod nie jest pokazywany. Menu mobilne pozostaje dostępne na blokadzie.
- [PhoneLockScreen](../../../app/src/ui/components/phone/lock-screen.tsx) ma własny moduł i CSS; dawną blokadę usunięto z qr-panel.tsx. Nie przywracać starego osobnego ekranu QR zamiast rozwijania powiadomienia.
- Każda z **19 osób** ma przypisaną fotograficzną tapetę. demo-wallpapers.ts używa pełnego, zamrożonego Record, więc nowa persona wymaga jawnego przypisania. Istnieją trzy współdzielone motywy: jezioro, Tatry i Warszawa; pliki WebP 640 × 1280 są w public/wallpapers.
- Motyw jasny/ciemny/systemowy zmienia warstwę kontrastu, kolor zegara, ikon, powiadomienia i paska Home. **Wysoki kontrast zachowuje fotografię**; wzmacnia zegar, obramowania i powierzchnię powiadomienia. Nie przywracać background-image:none ani nieprzezroczystego tła całej sekcji blokady.
- Ostatnia korekta odstępu: wspólna zmienna `--phone-home-area: 24px` w phone-preview.css zastąpiła wcześniejsze 44 px. PhoneScreen rezerwuje tyle miejsca pod nawigacją; na mobilnym dodaje safe-area-inset-bottom. Obszar Home nie może nachodzić na etykiety zakładek.

## Gesty i wygląd kart

- Dolny pasek Home: przytrzymanie co najmniej 350 ms, przesunięcie w górę co najmniej 36 px, większe niż ruch w bok, i puszczenie wraca do Dokumentów. Krótki lub boczny ruch jest ignorowany; klawiatura Enter/Space też działa.
- HomeWorkspace zwiększa homeRevision w kluczu PhoneScreen. Powrót czyści otwarte szczegóły, QR, komunikat i formularz, a odmontowanie uruchamia istniejące zatrzymanie aparatu. Zachowuje personę i phoneLocked; na blokadzie jedynie zwija powiadomienie.
- [PhoneDocumentCard](../../../app/src/ui/components/phone/document-card.tsx): przytrzymanie 450 ms odsłania całą kartę przed stosem, puszczenie ją chowa i nie otwiera szczegółów. Zwykłe kliknięcie otwiera szczegóły. Ruch ponad 12 px przed aktywacją, pointercancel/lost capture, blur lub Escape kończą podgląd; timer ma cleanup. Touch-action:pan-y zachowuje przewijanie.
- Na desktopie hover podnosi kartę o 6 px, a następne karty odsuwa o 42 px. Dolny margines stosu rezerwuje miejsce nad przypomnieniami. Hover ustępuje pełnemu odsłonięciu przez przytrzymanie; wyjazd kursorem przywraca stos. Reduced motion wyłącza przejścia.
- Wszystkie 12 rodzajów kart ma prawy górny emblemat **32 × 32 px, 16 px od obu krawędzi**. Wspólna powierzchnia narożnika zakrywa symbole wrysowane w starsze tła. Godło w card-eagle.svg pochodzi z istniejącego wektora, z usuniętym czerwonym tłem. Tytuły mają zarezerwowane miejsce i ellipsis; pełna nazwa pozostaje etykietą i nagłówkiem szczegółów.
- Nowe ozdobne tła: card-health-pattern.webp z sercem/ECG oraz card-vehicle-pattern.webp z motywem technicznym. Dla pojazdów ornament łączy się z indywidualnym autem przez soft-light. Rejestracja jest tekstem aplikacji, nie częścią wygenerowanego obrazka.
- demo-vehicles.ts jest wspólnym źródłem modelu, rejestracji i grafiki karty oraz szczegółów. Pięć pojazdów: A04 niebieski liftback, A08 ciężarówka, A09 srebrny sedan, A11 czerwony hatchback, A19 zielony sedan premium. Grafiki WebP 768 × 512 są w public/vehicles.

## Persony, zdrowie i ograniczenia

- Selektor sortuje kopię katalogu od najmłodszej osoby; filtrowanie i indeks klawiatury korzystają z tej samej kolejności. Nie zmieniać kanonicznej tablicy person przez sortowanie w miejscu. Pod selektorem persona-description.tsx pokazuje szczegółowy opis, dokumenty, choroby, leki, braki i informację o publicznym kontakcie, z pogrubionymi wartościami.
- Dodana **A19 — Marta Sokołowska, 45 lat, chirurg ogólna z Warszawy**, okulary. Ma nowy portret a19.webp, mDowód, PWZ ze specjalnością generalSurgery, prawo jazdy B, BMW Serii 5 z rejestracją WA 0A019 i pełną kartę zdrowia. Role, opis i specjalność mają PL/EN/DE.
- A02 ma kategorię **B2 w mockupie**, na wyraźne polecenie użytkownika, na karcie i w szczegółach. To ustawienie scenariusza, nie ustalenie dotyczące rzeczywistych kategorii prawa jazdy.
- Karty zdrowia ma **15 z 19 osób**. Null oznacza nieuzupełnione pole, pusta lista jawną deklarację „Nie zgłoszono”. A04 ma pustą kartę, A10 m.in. brak leków, alergii, grupy krwi i telefonu córki. Komunikat i pozycja Do załatwienia prowadzą do listy braków; formularza edycji danych nie wdrożono.
- A12 Irena ma demencję i jawne publicContactEnabled. Zwykła osoba po skanie widzi rozpoznanie właścicielki oraz kontakt do córki Magdaleny, bez diagnozy, leków, alergii i grupy krwi. getPublicEmergencyContact zwraca tylko name, relationship i phone.
- Pełne udostępnione dane medyczne widzą właściciel oraz profile A14/A15/**A19**. A17 nadal odmawia udostępniania także lekarzom. Numery kontaktowe są celowo fikcyjne; brak integracji połączeń. Wszystkie role i ograniczenia są regułami klientowego pokazu, nie zabezpieczeniem prawdziwych danych pacjentów.
- Docelowe LLM/Harness, zgłoszenia służbom, rejestry, rzeczywista autoryzacja medyczna, bezpieczna wymiana QR, systemowa blokada i biometryka nadal pozostają do wdrożenia.

## Weryfikacja i Git

- W trakcie prac przeszło 20 testów Node po dodaniu A19: dane dokumentów wszystkich 19 osób, translacje, braki danych oraz macierz ról medycznych i projekcja publicznego kontaktu. Nie zmniejszać pokrycia: A19 jest teraz poprawnym ID, nieznany testowy ID to A20.
- Ostatnia korekta odstępu przeszła pnpm check i pnpm build. Edge przy 1280/390/320 potwierdził odstęp 24 px, brak nakładania na przyciski, kliknięcie etykiety Kod QR i działający gest Home. Podczas zapisu pamięci nie ponawiano builda.
- Wcześniejsze zakończone smoke pokryły m.in. dziewięć wariantów dolnej nawigacji PL/EN/DE, zachowanie szkicu AI i fokusu, rzeczywisty odczyt obrazka QR, zatrzymanie kontrolowanego MediaStream po zmianie zakładki, mysz i emulowany dotyk przy przytrzymaniu kart, 76 wariantów tapeta/motyw/kontrast oraz nową personę i grafiki. Sprawdzono zrzuty ekranu. Ostatnie kontrole whitespace, Markdown i linków dokumentacji były poprawne.
- Fizycznego aparatu Android/iOS, rzeczywistej biometrii, produkcyjnej autoryzacji i integracji LLM/usług nie potwierdzono. Wcześniejszy jednostkowy timeout zimnego workera QR nie został rozstrzygnięty tymi pracami UI.
- Skrypty i obrazy testowe w ignorowanym .next są nietrwałe; build je usuwa. Testy przeglądarkowe powinny czekać na montaż aktywnego panelu i nie odczytywać nieaktywnych popoverów. Przy natywnych współrzędnych Edge używać domyślnego renderowania, bez --disable-gpu; uwzględniać skalę telefonu i zakończenie przejść po timerze przytrzymania.
- Aktualny lokalny HEAD to **2c88b003777dbe3cef5fa3e238a2c7d1c6b45a66**. Ostatni potwierdzony push w sesji opublikował go na origin/main. Późniejsze opisane wyżej zmiany aplikacji, grafik, testów i dokumentacji są niezatwierdzone i należy je zachować. Ten zapis pamięci nie wykonuje commita ani pusha.
