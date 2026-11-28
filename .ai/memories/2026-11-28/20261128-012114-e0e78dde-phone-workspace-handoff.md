---
file: .ai/memories/2026-11-28/20261128-012114-e0e78dde-phone-workspace-handoff.md
brief: 'Aktualny layout telefonu, wysuwany aside, konwencje Next.js i stan weryfikacji.'
created: 2026-11-28T01:21:14.4177024+01:00
updated: 2026-11-28T01:21:14.4177024+01:00
tags: [handoff, nextjs, ui, aside, i18n, decisions]
---

# Stan projektu po zmianach interfejsu

Ten zapis aktualizuje starszy handoff z 27 listopada. Przy rozbieżnościach najpierw sprawdzić bieżący kod. Repozytorium ma wiele niezatwierdzonych i nowych plików; zachować je. Ostatni sprawdzony commit: `79613bc`. Ten zapis nie wykonuje commita ani pusha.

## Architektura i konwencje

- Next.js WEB + SERVER w `app/`; root pnpm deleguje `dev`, `dev:http`, `check`, `build`, `start` do aplikacji. Jeden workspace i lockfile.
- Next.js 16.4.6, React 19.3.1, TypeScript 6.0.3, next-intl 4.15.1. Przed zmianami Next czytać lokalne przewodniki z node_modules zgodnie z app/AGENTS.md.
- Źródła: `src/ui/{basic,components,layout}`, `schema/`, `i18n/`, `server/`. Nie importować sekretów ani modułów serwerowych do komponentów klienta.
- Root layout i strony są pod `src/app/[locale]/`; zawsze prefiks `/pl`, `/en` lub `/de`. URL rozstrzyga język przed cookie. Wejścia bez prefiksu przekierowują do `/pl`. API i zasoby publiczne pozostają bez prefiksu.
- Wspólne teksty: `i18n/{pl,en,de}/common.json`; home.json dla `/`, about.json dla `/about`, team.json dla `/team`. Jawny rejestr w catalogs.ts. Lokalizowane Link/router z i18n/navigation.ts.
- `/team` to samodzielna strona, trzecia pozycja nawigacji. Stare `/[locale]/about/team` przekierowuje do `/[locale]/team`. Opis zespołu nadal do uzupełnienia.
- Docelowo Frankfurt, Qwen3 32B `qwen.qwen3-32b-v1:0` przez Bedrock/AgentCore Harness. Terraform Harness i build/deploy kontenera Lightsail to osobne warstwy infra. DEV lokalnie, QA lokalny Docker, PROD Lightsail z LB; wspólne API, oddzielone sesje. Nie wykonano wdrożenia, wywołań modelu ani konfiguracji chmurowej.

## Aktualny interfejs

- Navbar bez logo, nazwy marki, logowania i subnavbaru. Linki Home/About/Team mają ikonę obok etykiety oraz separatory; etykiety nie znikają po przewinięciu.
- Footer: `for mObywatel.ai project` (szablon w common, nazwa z runtime APP_NAME), status Web przez `/api/health`, rok, opcjonalna firma, wersja i kontrolki.
- Małe dropdowny PL/EN/DE wzorowane na Modulonie: 128 px, wyśrodkowane względem rodzica, navbar w dół, footer w górę, obracany szewron, tooltip, Escape i klawiatura. Motyw i kontrast współdzielą preferencje. Opcjonalny tooltipTopLayer w kontrolkach/Button pozwala pokazać tooltip nad natywnym dialogiem.
- Strona główna renderuje HomeWorkspace; do klienta trafiają słowniki common/home i nazwa cookie języka. PhonePreview zachowuje logiczne 390 × 844 px z pobranego mobywatel-ai, ramkę w stylu S25 Ultra i centralną okrągłą kamerkę. ResizeObserver dopasowuje skalę do miejsca.
- Od 1024 px aside domyślnie zajmuje 50% okna i pełną wysokość. Wysuwa się z prawej z animacją 200 ms, rezerwując miejsce wspólnie dla navbaru, main i footera. Zwijanie pozostawia szynę 48 px. Minimum panelu 280 px, powłoki 320 px.
- Uchwyt na lewej krawędzi aside pozwala przeciągać szerokość, strzałki ją zmieniają (Shift: większy krok), Home/End wybierają granice, dwuklik przywraca 50%. W czasie przeciągania wyłączona animacja szerokości. Nasłuch pointermove/up/cancel na window zapewnia zmianę również poza samym uchwytem. Szerokość i rozwinięcie nie są utrwalane po przeładowaniu.
- Trzy kropki uchwytu wyśrodkowane przez flex i SVG 10 × 16 px. Tło aside/rail/dialog subtelnie przyciemnione przez color-mix: 94% koloru panelu i 6% czerni.
- Przy 768–1023 px panel domyślnie zwinięty, otwierany jako nakładka. Poniżej 768 px strona główna pokazuje sam ekran aplikacji: bez ramki, kamerki, sztucznego paska stanu oraz zewnętrznego navbaru/footera. Hamburger otwiera natywny dialog z nawigacją i preferencjami. Tab pozostaje w dialogu; Escape/tło/przycisk zamykają go i przywracają fokus.
- Pozostałe strony zachowują zwykły navbar i footer także na telefonie; przejście do Team/About i powrót sprawdzono.
- Androidowy pasek w podglądzie: po lewej bieżąca lokalna godzina urządzenia HH:mm, aktualizowana co sekundę i przy zmianie widoczności dokumentu. Zaraz po niej czerwone `• DEMO`, literalnie bez tłumaczenia. Zegar uruchamiany w efekcie klienta; początkowy placeholder unika różnic hydratacji.
- Na obszarze telefonu, także nad przyciskami i inputem, dla myszy obowiązuje okrągły kursor dotyku z `public/cursors/touch.svg`. To wygląd kursora, bez emulowania zdarzeń dotykowych. Reguła ograniczona do hover/fine pointer.
- PhoneScreen zawiera demonstracyjne karty, przypomnienia i composer. Kliknięcia ujawniają komunikaty demonstracyjne; wysłanie wiadomości informuje o niepodłączonym API. Nie udawać odpowiedzi modelu ani wykonanej operacji urzędowej.
- Skopiowano tylko trzy tła kart do public/demo; bez zdjęć i danych osobowych. public/licenses/mobywatel-ai.txt zachowuje zastrzeżenia referencji dotyczące oznaczeń i wyglądu dokumentów.

## Dowody i granice sprawdzeń

- Ostatni build po dodaniu kursora przeszedł, w tym TypeScript. `pnpm check` przeszedł po zmianie zegara/DEMO; lint przeszedł również po implementacji przeciągania.
- Edge wcześniej potwierdził wszystkie trzy tryby, logiczny rozmiar ekranu, brak przepełnienia, zwijanie i otwieranie, przeciąganie myszy i klawiaturę oraz wspólną zmianę szerokości navbar/main/footer.
- Sprawdzono PL/DE/EN, mobilną nawigację do Team i powrót, Tab/Escape i przywracanie fokusu, tooltipy nad dialogiem, motyw systemowy/ciemny, kontrast i ograniczenie ruchu; bez błędów runtime w tych przebiegach.
- Po wyśrodkowaniu kropek pomiar Edge dał zerowe przesunięcie środka ikony względem uchwytu w obu osiach. Obejrzano zrzuty; tło panelu sprawdzono w jasnym i ciemnym motywie.
- Dla ostatnich drobnych zmian zegara/DEMO i kursora wykonano kontrole kompilacji/lintu opisane wyżej; nie twierdzić, że przeprowadzono osobny test czasu lub renderowania kursora w przeglądarce.
- Testy Edge używały izolowanego profilu i własnego lokalnego serwera, później zamkniętych. Skrypty/zrzuty były w ignorowanym app/.next; kolejny build je usuwa. Nie zakładać, że nadal istnieją. Brak odbioru na fizycznym telefonie i pełnego audytu WCAG.
- Prywatne env i certyfikaty pozostają poza Git. Nie kopiować ich zawartości do pamięci. Nie wykonano commita, pusha ani zmian AWS w tym etapie.

## Dalsza praca

- Wybrać pierwszy proces oraz rozstrzygnąć dane, autoryzację, domenę i budżet według istniejącego backlogu.
- Harness Terraform, integracja API, sesje i scenariusze, Docker QA oraz Lightsail deploy pozostają do realizacji. Nie oznaczać ich jako gotowych na podstawie demonstracyjnego UI.
- Kanoniczne dokumenty: docs/0101-assumptions.pl.md, docs/0206-nextjs-source-structure.pl.md i docs/9999-backlog.pl.md. D-22/D-23 oraz DONE-17/DONE-18 opisują branding i workspace; najnowsze szczegóły zegara, DEMO i kursora są w kodzie i tej notatce.
