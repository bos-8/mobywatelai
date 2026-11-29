---
file: .ai/memories/2026-11-29/20261129-195152-8f3a910c-unified-phone-header.md
brief: 'Doprecyzowany wspólny nagłówek telefonu: godło, tytuł/dropdown lub cofnięcie, lupka, koperta i dzwonek.'
created: 2026-11-29T19:51:52+01:00
updated: 2026-11-29T19:51:52+01:00
tags: [handoff, phone, header, qr, navigation, accessibility, validation]
---

# Wspólny nagłówek telefonu — wiążący układ

Ten zapis uzupełnia poprzednią notatkę stałych kart/QR/Więcej i zastępuje jej opis hamburgera w nagłówku. Pośredni wariant QR ze strzałką przed godłem także został wycofany.

## Uzgodnione zachowanie

- Kolejność we wszystkich nagłówkach aplikacji: **godło → grupa tytułu → lupka → koperta → dzwonek**.
- Godło jest pierwsze i zachowuje działanie Home. Nie umieszczać strzałki przed godłem.
- Na głównej grupa tytułu zawiera dotychczasowy dropdown Dokumenty. Na pozostałych ekranach strzałka Cofnij jest częścią grupy, bezpośrednio przed tekstem tytułu, już za godłem.
- Trzy prawe ikony występują także w szczegółach dokumentu, usługach, AI, Więcej i wszystkich etapach QR, w tym wyniku odczytu. Nadal pokazują istniejące komunikaty niedostępności; nie wdrożono wyszukiwarki, skrzynki lub powiadomień.
- Z nagłówka usunięto dodatkowy hamburger i osobny skrót QR mDowodu. QR nadal otwierają narożniki kart, akcja w szczegółach oraz dolna zakładka. Te ścieżki sprawdzono.
- Dostęp do projektowego aside pozostał: **dropdown głównego tytułu → Panel projektu**, poniżej układów i wyboru osoby. Przycisk zamyka popover i ustawia fokus na jego triggerze przed otwarciem panelu. Nie zmieniono godła w przycisk projektu.
- Usługi, AI i Więcej mają teraz także Cofnij. Obsługa powrotu korzysta z istniejącego mechanizmu nawigacji i bezpiecznego widoku zastępczego.

## Kod i granice zmiany

- `app/src/ui/components/phone/header-actions.tsx` zawiera wspólne Search/Envelope/Bell, etykiety, tooltipy i dotychczasowy wskaźnik koperty.
- `phone/header.tsx` oraz `subpage-header.tsx` stosują wspólny układ: logo jako pierwsze, `phone-header-title`, następnie PhoneHeaderActions. SubpageHeader jest używany przez QR.
- `phone/document-layout-selector.tsx` otrzymał wejście do panelu projektu. `phone-screen.tsx` przekazuje onAction także do QR, zapewnia powroty stron i nie używa już źródła QR identityHeader.
- `phone/qr-panel.tsx` zachowuje obsługę etapów, fokusu, wyników i ponownego skanu. Nie zmieniono URL ani reguł danych medycznych.
- `phone-screen.css`: grupa tytułu ma elastyczną szerokość, strzałka 32 px szerokości i 44 px wysokości, a tytuły podstron maksymalnie dwie linie. Ikony po prawej nie kurczą się; dopasowanie sprawdzono przy 320 px.
- W `app/tests/identity-details.browser.mjs` dodano sprawdzenie kolejności nagłówka i zmieniono sekwencję klawiatury: z fokusu na tytule **jeden Shift+Tab** przechodzi do Cofnij. Stary test z dwoma przejściami odpowiadał wycofanemu układowi.

## Weryfikacja

- `pnpm check`, produkcyjny `pnpm build` oraz `git diff --check` zakończyły się poprawnie. Późniejszy build obejmuje także wcześniejsze napisy DEMO przy dolnym pasku; to aktualizuje historyczną informację poprzedniej notatki o braku builda po nich.
- Edge na lokalnym serwerze produkcyjnym: **99 wariantów nagłówka**, czyli 11 stanów × PL/EN/DE × 320/390/1280. Sprawdzono kolejność logo/tytułu/ikon, brak przepełnienia i kolizji, dropdown, powroty, QR z narożnika, akcje w szczegółach i wyniku oraz wejście do panelu projektu przez dropdown.
- Pełny test przeglądarkowy przeszedł dla 19 osób, PL/EN/DE, szerokości 1280/768/390/320, danych i ważności, klawiatury/fokusu/kontrastu, kalendarza, URL/reload/Back/Forward i przepływu QR/cyfr. Podgląd Google był przechwytywany; bez rzeczywistych operacji na koncie.
- Przejrzano zrzut mobilnego wyniku QR. Pomocnicze skrypty/zrzuty w `.next` i katalogu tymczasowym są ignorowanymi artefaktami, nie trwałym interfejsem repozytorium.

## Stan przekazania

- Lokalny HEAD zweryfikowany przy zapisie: `937e008`. Wcześniej był wypchnięty; w tej operacji nie pobierano świeżego stanu zdalnego.
- Późniejsze zmiany kart, QR, Więcej, DEMO, nagłówków i pamięci nadal są lokalne, niezatwierdzone. Ten zapis nie tworzy commita ani pusha.
- Nie rozszerzono zakresu backendu ani nie wdrożono localStorage. Porada o preferencjach i opis ograniczeń z poprzedniej notatki pozostają aktualne. Dokumentacja 0208 wymaga aktualizacji przy osobnym poleceniu scribe.
