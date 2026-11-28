---
file: .ai/router.md
brief: "Repository memory router."
updated: 2026-11-28T20:43:27.6518502+01:00
---

# Repository memory

- [Aktualny stan: szczegóły wszystkich kart i tytuł obok godła](./memories/2026-11-28/20261128-204327-5e3345e6-document-sheets-header-handoff.md)

- [Aktualny stan: blokada telefonu w menu i pasku, Bootstrap Icons i testy](./memories/2026-11-28/20261128-193145-fdc26542-phone-lock-controls-handoff.md)

- [Aktualny stan: QR ratunkowy, Bielik, HTTPS/HMR i testy](./memories/2026-11-28/20261128-191404-1afe96f4-qr-emergency-bielik-handoff.md)

- [Aktualny stan: selektor, podglądy osób, nowe portrety i mDowód](./memories/2026-11-28/20261128-173713-d339dfde-person-picker-portraits-handoff.md)

- [Aktualne ustalenia: wspólne mocki, persony, QR i LLM](./memories/2026-11-28/20261128-020452-2a05eb30-shared-mocks-personas-qr.md)

- [Aktualny UI: telefon, wysuwany aside i dalsze kroki](./memories/2026-11-28/20261128-012114-e0e78dde-phone-workspace-handoff.md)

- [Stan projektu: Next.js, UI/i18n i dalsze kroki](./memories/2026-11-27/20261127-221401-78f66109-nextjs-project-handoff.md)

- [Session checkpoint 2026-11-27T20:12:54.476Z](./memories/2026-11-27/20261127-201254-476-3bc4ae677412-session.md)

## TODO

- Wybrać pierwszy proces, reset i retencję sesji oraz sposób wyboru Qwen/Bielik. Dane bazowe są już uzgodnione jako wspólne, stałe mocki: D-33 w [założeniach](../docs/0101-assumptions.pl.md).
- Zachować niezatwierdzone szczegóły wszystkich kart, wspólny nagłówek, tłumaczenia, testy i dokumentację. Aktualny HEAD to `fceec5e` na `main`, po scaleniu wcześniejszych szczegółów mDowodu z QR i blokadą; bieżący zapis pamięci nie wykonuje commita ani pusha.
- Użytkownik potwierdził HTTPS z telefonu. Nadal otwarte są fizyczny aparat Android/iOS, zimny start workera po jednostkowym timeoutcie produkcyjnego smoke oraz pełny audyt dostępności; kamera w Edge była testowym MediaStream z canvas.

- Odróżniać działający skaner publicznych fixture od prawdziwej autoryzacji lekarza, systemowej blokady i bezpiecznej wymiany backendowej: [QR i Bielik](../docs/0112-qr-emergency-bielik-tools.pl.md).

## Planned

- Niezależny Harness przez Terraform, później integracja i pełny proces aplikacji, lokalne QA Docker oraz deploy na Lightsail — według zależności istniejącego backlogu.

- Bielik z wąskimi narzędziami: pomoc seniorom, PESEL/utrata dowodu, oszustwa, zmiana motywu po zgodzie i przygotowanie zgłoszeń; rzeczywiste wywołania LLM i służb pozostają do wdrożenia. [Zakres D-45–D-50](../docs/0112-qr-emergency-bielik-tools.pl.md).

## Project direction

- Wszystkie przypisane karty otwierają szczegóły wysuwane od dołu, z własnymi polami; sam stos kart nie dostaje animacji wejścia. W szczegółach nazwa dokumentu jest obok godła, z powrotem i mobilnym menu w jednym nagłówku, bez powtórzonego tytułu nad danymi. [Implementacja i sprawdzenia](./memories/2026-11-28/20261128-204327-5e3345e6-document-sheets-header-handoff.md).

- Blokada aplikacji ma wspólny stan w HomeWorkspace: przycisk „Zablokuj telefon”/„Odblokuj” u góry menu i klikalne Lock/Unlock przed ikonami sieci w symulowanym pasku. Ikony UI pochodzą z react-bootstrap-icons; menu mobilne działa także przy blokadzie.

- SOS, dostępność, dokumenty/PESEL, kalendarz, Bielik i MCP pozostają do wyboru zakresu i implementacji; [pomysły](../docs/0103-feature-ideas.pl.md), [scenariusze i Check](../docs/0108-scenarios-citizen-check.pl.md), [choroby i moduły](../docs/0109-health-card-modules.pl.md).
- Obowiązują: selektor z wyszukiwaniem zamiast karuzeli, podgląd osoby bez jej wyboru, nowe portrety A01–A18 i mDowód dla wszystkich. Jedyne DEMO jest przy godzinie; karty dokumentów są bez szewronów. [Aktualny kontrakt UI](../docs/0206-nextjs-source-structure.pl.md).
- Zasady folderów i tłumaczeń: [struktura kodu Next.js](../docs/0206-nextjs-source-structure.pl.md).
