---
file: .ai/router.md
brief: "Repository memory router."
updated: 2026-11-30T10:29:13+01:00
---

# Repository memory

- [Aktualny stan: persony, ustawienia, 16 narzędzi LLM i punkty karne](./memories/2026-11-30/20261130-102913-d3675c13-llm-personas-settings-handoff.md)

- [Aktualny stan: OAuth/JWT, streaming, wdrożony agent i Lightsail v2](./memories/2026-11-30/20261130-003444-29fab29c-oauth-streaming-lightsail-handoff.md)

- [Aktualny stan: wspólne AI/wyszukiwanie, poczta, powiadomienia i 12 scenariuszy LLM](./memories/2026-11-29/20261129-210026-b9014a2e-inbox-notifications-llm-scenarios.md)

- [Aktualny stan: godło, tytuł z dropdownem/cofaniem i trzy prawe ikony](./memories/2026-11-29/20261129-195152-8f3a910c-unified-phone-header.md)

- [Aktualny stan: stałe karty, wynik QR, Więcej, lupka i dodatkowe DEMO](./memories/2026-11-29/20261129-193654-b27c6e40-fixed-cards-qr-more-demo.md)

- [Aktualny stan: szczegóły kart oraz URL osoby, ekranów i etapów QR](./memories/2026-11-29/20261129-014043-7c94a6e1-document-details-url-navigation.md)

- [Aktualny stan: ekran spraw, katalog usług, tła kart, blokada i wybór QR](./memories/2026-11-29/20261129-010931-920d6e3e-services-tasks-qr-choice-handoff.md)

- [Aktualny stan: rotacja QR, układy kart, animowane menu, blur i krótkie opisy osób](./memories/2026-11-29/20261129-000324-969a0ec3-qr-layout-dropdown-handoff.md)

- [Aktualny stan: dolna nawigacja, 19 person, zdrowie, blokada, tapety i gesty](./memories/2026-11-28/20261128-224032-e39569c2-phone-navigation-personas-handoff.md)

- [Aktualny stan: szczegóły wszystkich kart i tytuł obok godła](./memories/2026-11-28/20261128-204327-5e3345e6-document-sheets-header-handoff.md)

- [Aktualny stan: blokada telefonu w menu i pasku, Bootstrap Icons i testy](./memories/2026-11-28/20261128-193145-fdc26542-phone-lock-controls-handoff.md)

- [Aktualny stan: QR ratunkowy, Bielik, HTTPS/HMR i testy](./memories/2026-11-28/20261128-191404-1afe96f4-qr-emergency-bielik-handoff.md)

- [Aktualny stan: selektor, podglądy osób, nowe portrety i mDowód](./memories/2026-11-28/20261128-173713-d339dfde-person-picker-portraits-handoff.md)

- [Aktualne ustalenia: wspólne mocki, persony, QR i LLM](./memories/2026-11-28/20261128-020452-2a05eb30-shared-mocks-personas-qr.md)

- [Aktualny UI: telefon, wysuwany aside i dalsze kroki](./memories/2026-11-28/20261128-012114-e0e78dde-phone-workspace-handoff.md)

- [Stan projektu: Next.js, UI/i18n i dalsze kroki](./memories/2026-11-27/20261127-221401-78f66109-nextjs-project-handoff.md)

- [Session checkpoint 2026-11-27T20:12:54.476Z](./memories/2026-11-27/20261127-201254-476-3bc4ae677412-session.md)

## TODO

- Domknąć pełny odbiór scenariuszy, politykę telemetrii, obciążenie, rollback i odtworzenie stanu. Reset działa, rozmowy mają TTL 30 minut, a bieżącym modelem jest Qwen3 Next 80B A3B; Bielik pozostaje przyszłą opcją.
- Aktualny stan publikacji i współpracy sprawdzać przez Git. Starsze hashe i informacje o braku integracji w historycznych notatkach nie opisują bieżącego kodu.
- Użytkownik potwierdził HTTPS z telefonu. Nadal otwarte są fizyczny aparat Android/iOS, zimny start workera po jednostkowym timeoutcie produkcyjnego smoke oraz pełny audyt dostępności; kamera w Edge była testowym MediaStream z canvas.

- Odróżniać działający skaner publicznych fixture od prawdziwej autoryzacji lekarza, systemowej blokady i bezpiecznej wymiany backendowej: [QR i Bielik](../docs/0112-qr-emergency-bielik-tools.pl.md).

## Planned

- Dalszy odbiór eksploatacyjny oraz ewentualny wspólny magazyn wielu instancji. Poprzedni odbiór Harness, Qwen, QA Docker i publicznego Lightsail opisuje [notatka infrastruktury](./memories/2026-11-30/20261130-003444-29fab29c-oauth-streaming-lightsail-handoff.md). Najnowsze funkcje aplikacji są lokalne i nie zostały jeszcze opublikowane w tych zadaniach.

- Obecny katalog ma 16 wąskich narzędzi: odczyty danych persony, pomoc, bezpieczne przyciski ustawień, przygotowanie zgód, wyszukiwanie, zmianę wyglądu i szkice raportów. Bielik oraz prawdziwe integracje służb/rejestrów pozostają do wdrożenia. [Zakres](../docs/0212-llm-application-integration.pl.md).
- Kanoniczne [12 scenariuszy rozmów LLM](../docs/0113-llm-conversation-scenarios.pl.md) zawierają rozgałęzienia i odbiór. Wybrane ścieżki działają już przez narzędzia, lecz cały katalog nie ma odbioru. Instrukcje pilnej pomocy i kontakt alarmowy muszą działać bez modelu.

## Project direction

- Routing telefonu jest już oparty o URL: prefiks języka, `?persona=Axx`, szczegóły dokumentów, usługi, sprawy, AI i etapy QR. Wspólny layout `(phone)` zachowuje workspace podczas przejść standardowym routerem Next.js; odświeżanie, historia i zmiana języka odtwarzają osobę i ekran. Ten stan zastępuje wcześniejsze opisy wyłącznie lokalnej nawigacji. [Kontrakt i testy](./memories/2026-11-29/20261129-014043-7c94a6e1-document-details-url-navigation.md).
- Szczegóły kart mają osobny status, tabelkę pól i cztery okrągłe akcje. Pokaż/Ukryj dane odsłania kompaktowe pola obok zdjęcia bez powiększania karty. Szczegóły mDowodu/prawa jazdy mają proporcje 85.6/53.98; stos główny zachowuje 358/234. Pełne dane są poniżej. Ważność wynika z fixture; zdrowie pokazuje kompletność/deklarację. Zachować oryginalne nasycone grafiki kart; wygasłe prawo jazdy A10 jest czerwone.
- Po odczycie QR skaner znika, pojawiają się dane subject i dolny Zeskanuj ponownie. Persona czytającego i ograniczenia zdrowia pozostają bez zmian. Więcej ma trzy sekcje, 15 pozycji z panelami /more/[item] i czerwone wylogowanie. Wygląd i język mają działające selecty; pozostałe panele wyjaśniają zakres lub prowadzą do list. Koperta/dzwonek mają zróżnicowane treści dla person. Brak rzeczywistych usług konta i edycji danych. [Bieżący stan](./memories/2026-11-30/20261130-102913-d3675c13-llm-personas-settings-handoff.md).
- Wiążący nagłówek: godło → tytuł z dropdownem na głównej / Cofnij przy tytule na podstronach → koperta → dzwonek; także w QR. Lupka usunięta z góry. Dolne AI/wyszukiwanie ma wspólny symbol bielika z rozłożonymi skrzydłami i małą lupą, bez migania. Ten sam bielik jest w wysyłaniu, asystencie i aside. Panel projektu otwiera się z dropdownu tytułu. [Bieżący stan](./memories/2026-11-30/20261130-102913-d3675c13-llm-personas-settings-handoff.md).

- Główna: wyszarzone Dodaj dokument po prawej, szerokie Sprawy do załatwienia z jedną czerwoną liczbą; kliknięcie otwiera osobny ekran listy, nie akordeon. Zbędny tekst o dokumentach i sprawach usunięty. Zdrowie/kalendarz wracają na listę.
- Usługi: 10 kolorowych sekcji/36 wskazanych pozycji, wspólny PhoneActionRow z QR. Ikony mają kolor sekcji; nowe usługi są makietą, karta zdrowia pozostaje czynna przy przypisaniu.
- Grafiki: zachować zarys godła mDowodu i tło zdrowia. Wcześniej gładkie karty mają card-linework.svg; użytkownik odrzucił kółka/rozety. Narożniki odpowiadają odcieniom grafiki, wspólnym dla kart i hero.


- Obowiązuje dolny pasek Dokumenty / Usługi / Kod QR / AI / Więcej. Kod QR otwiera ekran startowy Zeskanuj kod / Pokaż kod QR; skaner ma aparat, zdjęcie i przejście do dolnego panelu 8 cyfr. Pokaż kod QR ma pod kodem listę dostępnych dokumentów, domyślnie mDowód; zmiana aktualizuje też cyfry. Bezpośredni QR z rogu karty lub szczegółów zachowuje swój dokument, a blokada udostępnia tylko wariant ratunkowy. QR i cyfry rotują w dwuminutowych oknach publicznego demo, z ograniczeniami opisanymi w najnowszej notatce. Obszar Home pod paskiem ma obecnie 24 px plus mobilne safe area.
- Blokada ma zegar, rozwijane powiadomienie z QR i skróconym nazwiskiem oraz odcisk palca jako przycisk makiety. Odblokuj jest przypięte na dole, a powiadomienie je przykrywa zamiast przesuwać. Wszystkie 19 osób mają tapetę, także w wysokim kontraście. Hover odsłania większy fragment karty, przytrzymanie całą kartę; gest Home zachowuje blokadę.
- Karty zdrowia ma 15 osób. A12 udostępnia każdemu kontakt do córki, a pełny odczyt medyczny jest ograniczony do właściciela oraz A14/A15/A19 przy włączonym udostępnianiu. Dodana A19 to chirurżka z BMW. [Szczegółowy kontrakt i dowody](./memories/2026-11-28/20261128-224032-e39569c2-phone-navigation-personas-handoff.md).

- Tytuł głównej strony jest obok godła. Dropdown Dokumenty ma pięć układów z ikonami, compact picker osoby (wiek + dwuwyrazowy opis, bez pełnych danych) i wejście Panel projektu; animuje się, ponowne kliknięcie zamyka go, a blur obejmuje tylko telefon. Pionowa karuzela ma limit 50dvh. Szczegóły wszystkich kart zawierają ich pełny podgląd nad własnymi polami; sam stos kart nie dostaje animacji wejścia. Najnowsza notatka nagłówków zastępuje historyczny układ z oddzielnym menu lub powrotem przed godłem. [Historia szczegółów kart](./memories/2026-11-28/20261128-204327-5e3345e6-document-sheets-header-handoff.md).

- Blokada aplikacji ma wspólny stan w HomeWorkspace: przycisk „Zablokuj telefon”/„Odblokuj” u góry menu i klikalne Lock/Unlock przed ikonami sieci w symulowanym pasku. Ikony UI pochodzą z react-bootstrap-icons; menu mobilne działa także przy blokadzie.

- Pełna synchronizacja/przypomnienia kalendarza, SOS, dostępność, rzeczywiste operacje dokumentów/PESEL, Bielik i MCP pozostają do wyboru zakresu i implementacji; [pomysły](../docs/0103-feature-ideas.pl.md), [scenariusze i Check](../docs/0108-scenarios-citizen-check.pl.md), [choroby i moduły](../docs/0109-health-card-modules.pl.md).
- W aside obowiązuje kolejność: blokada telefonu, dropdown persony sortowany po wieku, tabela wybranej osoby i sekcja Osobisty Bielki / Bielik PERUN ready! z jawnym wskazaniem Qwen. Pozostają podglądy bez zmiany osoby, portrety A01–A19 i mDowód dla wszystkich; A16 ma także jedyną legitymację doktorancką. DEMO jest przy godzinie i czerwone kursywą po obu stronach paska Home. Karty dokumentów są bez szewronów i mają wspólne pozycjonowanie emblematów. [Bieżący stan](./memories/2026-11-30/20261130-102913-d3675c13-llm-personas-settings-handoff.md).
- Zasady folderów i tłumaczeń: [struktura kodu Next.js](../docs/0206-nextjs-source-structure.pl.md).
