---
file: .ai/router.md
brief: "Repository memory router."
updated: 2026-11-28T17:37:13.1419383+01:00
---

# Repository memory

- [Aktualny stan: selektor, podglądy osób, nowe portrety i mDowód](./memories/2026-11-28/20261128-173713-d339dfde-person-picker-portraits-handoff.md)

- [Aktualne ustalenia: wspólne mocki, persony, QR i LLM](./memories/2026-11-28/20261128-020452-2a05eb30-shared-mocks-personas-qr.md)

- [Aktualny UI: telefon, wysuwany aside i dalsze kroki](./memories/2026-11-28/20261128-012114-e0e78dde-phone-workspace-handoff.md)

- [Stan projektu: Next.js, UI/i18n i dalsze kroki](./memories/2026-11-27/20261127-221401-78f66109-nextjs-project-handoff.md)

- [Session checkpoint 2026-11-27T20:12:54.476Z](./memories/2026-11-27/20261127-201254-476-3bc4ae677412-session.md)

## TODO

- Wybrać pierwszy proces, reset i retencję sesji oraz sposób wyboru Qwen/Bielik. Dane bazowe są już uzgodnione jako wspólne, stałe mocki: D-33 w [założeniach](../docs/0101-assumptions.pl.md).
- Zachować niezatwierdzony refaktor/UI, nowe obrazy i dokumentację. Ostatni lokalny commit: `8db3988`; zapis pamięci nie wykonuje commita ani pusha.
- Odbiór na fizycznych urządzeniach i pełny audyt dostępności pozostają otwarte; dotychczasowe sprawdzenia Edge używały emulacji rozmiarów i dotyku.

## Planned

- Niezależny Harness przez Terraform, później integracja i pełny proces aplikacji, lokalne QA Docker oraz deploy na Lightsail — według zależności istniejącego backlogu.

## Project direction

- SOS, dostępność, dokumenty/PESEL, kalendarz, Bielik i MCP pozostają do wyboru zakresu i implementacji; [pomysły](../docs/0103-feature-ideas.pl.md), [scenariusze i Check](../docs/0108-scenarios-citizen-check.pl.md), [choroby i moduły](../docs/0109-health-card-modules.pl.md).
- Obowiązują: selektor z wyszukiwaniem zamiast karuzeli, podgląd osoby bez jej wyboru, nowe portrety A01–A18 i mDowód dla wszystkich. Jedyne DEMO jest przy godzinie; karty dokumentów są bez szewronów. [Aktualny kontrakt UI](../docs/0206-nextjs-source-structure.pl.md).
- Zasady folderów i tłumaczeń: [struktura kodu Next.js](../docs/0206-nextjs-source-structure.pl.md).
