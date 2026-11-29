---
file: .ai/memories/2026-11-30/20261130-003444-29fab29c-oauth-streaming-lightsail-handoff.md
brief: 'Wdrożony asystent Qwen z OAuth/JWT, rzeczywisty streaming oraz osobny hosting Lightsail ze stałym URL.'
created: 2026-11-30T00:34:44+01:00
updated: 2026-11-30T00:34:44+01:00
tags: [handoff, assistant, oauth, streaming, terraform, lightsail, deployment]
---

# Asystent i hosting — stan przekazania

## Obowiązująca architektura

- Next.js WEB + SERVER pozostaje w `app/`. DEV: `pnpm dev`, lokalny QA: obraz Docker, publiczny hosting: Lightsail Container Service Micro, 1 GB, jedna instancja we Frankfurcie.
- Wspólny AgentCore Harness używa Qwen3 Next 80B A3B przez Bedrock Mantle Chat Completions. To zastępuje wcześniejszy wybór dense 32B. Bielik pozostaje przyszłym wariantem.
- Backend wywołuje Harness bezpośrednio przez Cognito M2M OAuth/JWT, bez mostu Lambda i dodatkowego load balancera. Konfiguracja prywatna pozostaje po stronie serwera; nie zapisywać jej wartości w pamięci repo.
- Godzinny token jest współdzielony w pamięci i odświeżany przed wygaśnięciem. Zwykły DEV nie potrzebuje aktywnego SSO. SSO służy do Terraform i wysyłania obrazów.
- Dwa niezależne lokalne stany: `infra/aws/harness/` i `infra/aws/lightsail/`. Hosting czyta konfigurację agenta; polecenia Terraform wykonywać kolejno ze względu na blokady plików Windows.

## Działająca aplikacja

- `/api/assistant` przekazuje rzeczywiste fragmenty tekstu do UI przez NDJSON. Nie animuje odtwarzania wcześniej zebranej odpowiedzi. Nagłówki zapobiegają buforowaniu, a heartbeat podtrzymuje połączenie.
- Dziesięć narzędzi obejmuje odczyty fixture, przygotowanie operacji, wyszukiwanie i przyciski wyborów. Zmiana motywu wymaga osobnej karty zgody. PESEL, dowód i raporty pozostają operacjami demonstracyjnymi, bez wysyłki do rejestrów lub służb.
- Rozmowy i zgody są izolowane według właściciela, persony, języka i karty przeglądarki. To stan procesu z TTL 30 minut, bez trwałej historii w bazie lub browser storage. Restart/aktualizacja zeruje rozmowy.
- Reset jest w stałym górnym pasku widoku AI i działa także podczas odpowiedzi. Pole pisania otrzymuje fokus. Wyszukiwanie nie zasłania trwającej rozmowy; pozostaje dostępne przez narzędzie.
- Sekcja alarmowa zachowuje przycisk 112 podczas pisania. Scenariusz przejazdu pyta o bezpieczeństwo i numer Żółtej Naklejki; nie deklaruje rzeczywistego doręczenia zgłoszenia.

## Hosting i operacje

- Polecenia root: `infra:agent:plan/deploy/update/destroy/status`, `infra:agent:env`, `qa:build`, `infra:web:plan/deploy/update/destroy/status`.
- Eksport agenta uzupełnia wyłącznie prywatne env DEV/QA/PROD. Stan Terraform, plany, env, certyfikaty i logi nie są publikowane ani kopiowane do obrazu.
- ECR ma niezmienne tagi wydań. Helper buduje i wysyła obraz, zapisuje prywatny znacznik wydania, tworzy deployment i sprawdza publiczne health.
- Magazyn poświadczeń Docker/Windows sprawił błąd przy logowaniu. Helper używa teraz własnej tymczasowej konfiguracji ECR i usuwa ją po uploadzie, zachowując globalny magazyn.
- Provider zastępuje niezmienne wersje deploymentu; jego Delete usuwa stary wpis ze stanu. Guard dopuszcza tylko wymianę wersji w tej samej usłudze z `create_before_destroy`, nadal blokuje zastąpienie/usunięcie infrastruktury.
- Publiczne v1 → v2 zachowało adres usługi; końcowe plany obu rootów nie wykazały zmian. Aktualnego adresu i procedur szukać w kanonicznym runbooku, nie w dawnych notatkach planistycznych.

## Sprawdzenia i granice

- W wykonanym odbiorze przeszły: 59 testów aplikacji, typecheck, lint, produkcyjny build Linux, siedem testów Terraform agenta, czternaście kontroli helpera agenta i siedem kontroli hostingu.
- Rzeczywiste testy Edge potwierdziły przyrost tekstu przed końcem generowania w DEV HTTPS, Docker QA i publicznym HTTPS, również po aktualizacji.
- Sprawdzono odczyt PESEL, anulowanie i potwierdzenie, zmianę motywu, izolację person, widok 320 px, reset podczas oczekiwania oraz cookie i kontrolę Origin na publicznym API.
- Tymczasowy kontener QA usunięto po odbiorze; działający DEV pozostawiono aktywny.
- Nie wykonano destroy, ręcznego rollbacku, odtworzenia po utracie stanu ani odbioru dużego obciążenia. Wiele instancji wymaga wspólnego magazynu; pełny katalog scenariuszy i prawdziwe integracje nadal wymagają odbioru.

## Dokumenty kanoniczne

- [Założenia D-51–D-57](../../../docs/0101-assumptions.pl.md).
- [Terraform agenta i dostęp](../../../docs/0211-agent-terraform.pl.md).
- [Integracja, sesje, narzędzia i streaming](../../../docs/0212-llm-application-integration.pl.md).
- [Hosting, stały URL i aktualizacje](../../../docs/0213-lightsail-container.pl.md).
- [Backlog i otwarte odbiory](../../../docs/9999-backlog.pl.md).

Ta notatka zastępuje wcześniejsze stwierdzenia, że Harness, rzeczywiste LLM, Docker i hosting nie są jeszcze podłączone. Starsze notatki nadal opisują historię UI.
