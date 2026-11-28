---
file: .ai/memories/2026-11-28/20261128-193145-fdc26542-phone-lock-controls-handoff.md
brief: 'Wspólna blokada telefonu w menu i pasku stanu, ikony Bootstrap, dostępność i wyniki sprawdzeń.'
created: 2026-11-28T19:31:45.2291448+01:00
updated: 2026-11-28T19:31:45.2291448+01:00
tags: [handoff, ui, phone, lock, icons, accessibility, validation]
---

# Blokada telefonu: menu i pasek stanu

## Obowiązujące zachowanie

- Przyciskiem u góry menu/panelu jest „Zablokuj telefon”; po zablokowaniu zmienia się na „Odblokuj”. Dotyczy menu desktopowego, nakładki na tablecie i hamburgera mobilnego.
- Druga, klikalna kontrolka jest w symulowanym pasku telefonu, przed ikonami zasięgu, Wi-Fi i baterii. Otwarta kłódka oznacza odblokowany widok, zamknięta zablokowany; kliknięcie wykonuje przeciwną akcję.
- Użytkownik potwierdził konwencję ikon: używać react-bootstrap-icons. Obie kontrolki używają Lock/Unlock z tego pakietu, bez dodatkowego systemu ikon.
- Menu i pasek korzystają z jednego phoneLocked w HomeWorkspace. Zmiana jednej kontrolki aktualizuje drugą; odblokowanie przyciskiem na ekranie blokady także aktualizuje oba miejsca.
- Hamburger pozostaje dostępny na mobilnym ekranie blokady. Symulowany pasek Android nadal jest ukryty poniżej 768 px; na fizycznym telefonie działa kontrolka w menu aplikacji.
- To nadal blokada zawartości WEB, bez PIN, prawdziwego uwierzytelniania i integracji z blokadą systemu Android/iOS.

## Implementacja i reguły utrzymania

- [HomeWorkspace](../../../app/src/ui/layout/home-workspace.tsx) jest właścicielem stanu. PhoneScreen dostaje locked/onUnlock; PhonePreview przekazuje locked/onToggleLock do PhoneStatusBar.
- PhoneScreen ma klucz zależny od persony i blokady. Przełączenie zamyka QR, komunikat i formularz oraz odmontowuje aparat z jego cleanup. Zmiana na inną personę resetuje blokadę; wybór tej samej jej nie resetuje.
- [WorkspacePanelContent](../../../app/src/ui/layout/workspace-panel-content.tsx) renderuje opisany przycisk jako pierwszy element treści menu. W nagłówku samej aplikacji usunięto wcześniejszą kłódkę.
- [Status bar](../../../app/src/ui/components/phone/status-bar.tsx) ma natywny button z etykietą i title w PL/EN/DE. Nie umieszczać interaktywnej kontrolki pod aria-hidden. Dekoracyjne zegar/DEMO i sygnały mają własne aria-hidden, a przycisk jest dostępny dla klawiatury i czytników ekranu.
- [CSS paska](../../../app/src/ui/components/phone-preview.css): przycisk ma pointer-events:auto mimo dekoracyjnego pointer-events:none na pasku, obszar 32 x 32 px i focus-visible. Style rozmiarów sygnałów są ograniczone do ich grupy, aby reguła dużej baterii nie powiększała ikony kłódki.
- [Ekrany QR i blokady](../../../app/src/ui/components/phone/qr-panel.tsx) zachowują kartę ratunkową i alternatywne odblokowanie. Usunięto autofocus ekranu blokady, który odbierał fokus przyciskowi menu. Zamknięcie nakładki oddaje fokus widocznemu hamburgerowi, uchwytowi panelu lub kontrolce menu po przebudowie telefonu.
- Instrukcja dwóch urządzeń w [dokumencie QR](../../../docs/0112-qr-emergency-bielik-tools.pl.md) wskazuje teraz blokowanie z menu. Wcześniejsze notatki o kłódce w nagłówku opisują historyczny stan.

## Sprawdzenia i ograniczenia

- Przeszły TypeScript, ESLint, produkcyjny build oraz kontrola whitespace. Dla zmiany instrukcji przeszły kontrole linków i Markdown. To wyniki prac UI poprzedzających ten zapis, bez ponawiania builda podczas zapisu pamięci.
- Edge: położenie kontrolki przed sygnałami, rzeczywiste kliknięcia, Enter/Space, ikony i etykiety PL/EN/DE, utrzymanie fokusu, dwustronna synchronizacja menu/paska i odblokowania z ekranu blokady.
- Sprawdzono desktop z rozwiniętym i zwiniętym panelem, tablet, mobilne menu przy blokadzie, dotykowy obszar przy 320 px, zmianę persony oraz zamknięcie QR po zablokowaniu. Test menu potwierdził zatrzymanie aktywnego testowego MediaStream aparatu.
- Obejrzano zrzuty menu i paska. Test paska potwierdził brak wyjątków runtime; kamera fizycznego telefonu nie była używana. Tymczasowe skrypty i zrzuty były w ignorowanym .next i mogą być usunięte przez build.
- Przy testach kliknięć zaczekać na zakończenie animacji zwijania aside (200 ms), zanim wyznaczy się współrzędne przycisku w przesuwającym się telefonie. W symulacji Enter trzeba wysłać także właściwy znak klawisza.

## Kontekst dalszej pracy

- Zakres QR, fikcyjne role lekarza, Bielik, HTTPS/HMR, pojedynczy timeout testu produkcyjnego i otwarte integracje opisuje [poprzedni zapis](./20261128-191404-1afe96f4-qr-emergency-bielik-handoff.md). Ostatnie poprawki blokady nie wdrażają tych integracji ani nie rozstrzygają tamtego timeoutu.
- HEAD pozostaje 8458332, opublikowany wcześniej na origin/main. Późniejsze zmiany UI, QR, dokumentacji i pamięci są niezatwierdzone; zachować je. Ten zapis nie wykonuje commita ani pusha.
