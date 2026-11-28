---
file: .ai/memories/2026-11-28/20261128-173713-d339dfde-person-picker-portraits-handoff.md
brief: 'Aktualny selektor osób, nowe portrety, mDowód dla wszystkich, pojedyncze DEMO i stan sprawdzeń.'
created: 2026-11-28T17:37:13.1419383+01:00
updated: 2026-11-28T17:37:13.1419383+01:00
tags: [handoff, ui, personas, portraits, picker, fixtures, validation]
---

# Aktualny stan: osoby, portrety i interfejs

## Obowiązujące ustalenia

- **D-33 nadal obowiązuje:** persony, dokumenty i wyniki procesów są wspólnymi, stałymi mockami. Model ma generować odpowiedzi na podstawie tych danych. Obecny UI nie ma jeszcze podłączonego Harness ani rozmowy LLM.
- **D-37/D-38:** jedyny widoczny podpis trybu to czerwone `• DEMO` przy godzinie. Kropka delikatnie pulsuje co 2,2 s; tekst jest stały, reduced motion wyłącza pulsowanie. Nie przywracać dodatkowych etykiet demonstracji w kartach, panelu lub komunikatach. Na mobilnym widoku nadal ukryty jest cały symulowany pasek stanu.
- **D-41 zastępuje karuzelę 3D:** używany jest rozwijany selektor z miniaturami i wyszukiwaniem. Wpisywanie, fokus, hover i przewijanie nie zmieniają osoby; wybór zatwierdza kliknięcie lub Enter.
- **D-42:** większy podgląd pokazuje tabelę: imię, nazwisko, wiek, krótki opis. Działa przez hover/fokus i osobny przycisk informacji na dotyku, bez zatwierdzania osoby.
- **D-43:** każda osoba A01–A18 ma mDowód, również niepełnoletnia A01 i A18 z dodatkowym dokumentem ochrony czasowej. Pozostałe karty są przypisane indywidualnie. To wspólna reguła fikcyjnego mockupu.
- **Ostatnia zmiana użytkownika:** usunięto szewrony z kart dokumentów w `phone/documents.tsx` — import `ChevronRight` i przekazywany slot `trailing`. Opcjonalny slot ogólnego `Card` oraz szewrony dropdownów pozostają dostępne.
- Nie pokazywać sukcesu niedziałającej funkcji. Obecne niepodłączone akcje/asystent mają naturalny komunikat niedostępności, bez opisu API w produkcie.

## Persony i nowe obrazy

- `app/src/schema/demo-personas.ts`: 18 stałych podstawowych profili; domyślny A04 Michał Wójcik. Wiek odnosi się do **2026-11-28**, niezależnie od lokalnego zegara telefonu.
- Najpierw zapisano szczegółowe opisy i pełne prompty każdej osoby, następnie wykonano 18 oddzielnych wywołań wbudowanego imagegen bez zdjęć referencyjnych twarzy.
- `app/public/avatars/a01.webp`–`a18.webp`: **256 × 336 px**, łącznie **149 354 B, około 146 KiB**, pojedynczo 6 750–10 656 B. Te same obrazy są używane w selektorze, podglądzie i dokumentach. Duże oryginały nie trafiły do repo.
- Okulary: A01, A03, A09, A10, A12, A14. Przezroczyste soczewki korekcyjne: A16. Brak okularów na zdjęciu nie oznacza deklaracji braku wady wzroku; choroby nie wynikają z wyglądu.
- Wycofano kopie `foto-*.jpg` z `public/demo/` i wszystkie odwołania runtime. Nie wracać do portretów osób z sąsiedniego projektu.
- Z referencji pozostaje 15 grafik tła/pasków/logo/godła. Nagłówek wewnątrz telefonu używa prawdziwego pliku godła; zewnętrzny navbar pozostaje bez logo. Źródłowa MIT wyłącza oznaczenia, wygląd dokumentów i zdjęcia — zachowano informację o pochodzeniu, bez nadawania im nowej licencji.

## Mapa implementacji

- `ui/basic/card.tsx` i `card.css`: wspólna klikalna karta z kolorami/grafiką oraz slotami treści; `CardFields` obsługuje pola. Nie dodawać wariantu komponentu dla każdej osoby.
- `ui/components/phone/`: nagłówek, pasek stanu, dokumenty, przypomnienia, composer i notice; CSS ramki, wnętrza telefonu i zewnętrznej powłoki są rozdzielone.
- `ui/components/avatar-picker.tsx/.css`: kompaktowy selektor, natywny auto popover o roli dialogu, wyszukiwanie bez diakrytyki i po słowach kluczowych. Wiersze mają osobne przyciski wyboru oraz informacji.
- `ui/components/persona-preview.tsx`: manual popover nad interfejsem. Hover po 250 ms, fokus natychmiast, opóźnione zamknięcie umożliwia wejście wskaźnikiem na treść. Przycisk informacji otwiera niemodalny dialog z zamknięciem i przywróceniem fokusu.
- Ważne poprawki podglądu: tooltip hover po Escape nie przywraca fokusu, co zapobiega natychmiastowemu ponownemu otwarciu; przypięta karta ma `tabIndex=-1`, aby kliknięcie komórki tabeli nie przenosiło fokusu do main i nie zamykało listy. Dla wiersza portal podglądu jest fizycznie wewnątrz popupu, aby jego kliknięcie nie uruchamiało light dismiss.
- `HomeWorkspace` przechowuje wybór lokalnie i przekazuje go do aktywnego panelu oraz telefonu. Selektor jest montowany tylko w aktywnej wersji aside; zamknięcie/zwinięcie sprząta popupy i timery. Zatwierdzona zmiana osoby resetuje formularz/notice telefonu. To nie jest sesja domenowa ani globalna aktywna osoba serwera.
- Każdy profil ma mDowód; A01 dodatkowo szkołę/KDR, A02 tymczasowe prawo jazdy, A08 kategorie B/C/CE. Przypomnienie pojazdu występuje tylko przy przypisanym pojeździe. Pełne procesy, weryfikacja rejestrowa i silnik terminów pozostają do realizacji.
- `home.json` w PL/EN/DE zawiera etykiety, krótkie opisy i słowa kluczowe osób. Prompty generatora są dokumentacją i nie trafiają do pakietu klienta.

## Dokumentacja kanoniczna

- [Założenia D-33–D-43](../../../docs/0101-assumptions.pl.md).
- [Dane i historie 18 osób](../../../docs/0107-avatar-catalog.pl.md).
- [16 scenariuszy i 12 pozycji Obywatel Check](../../../docs/0108-scenarios-citizen-check.pl.md).
- [Choroby i moduły aplikacji](../../../docs/0109-health-card-modules.pl.md).
- [Opisy wyglądu, pełne prompty i kontrakt selektora](../../../docs/0111-avatar-portraits.pl.md).
- [JSON promptów](../../../docs/assets/avatar-portrait-prompts.json), [wymiary i rozmiary eksportu](../../../docs/assets/avatar-portrait-exports.json).
- [Struktura kodu i aktualny UI](../../../docs/0206-nextjs-source-structure.pl.md).
- [Sesje i QR — projekt, nie implementacja](../../../docs/0207-multi-session-qr.pl.md).
- [Backlog](../../../docs/9999-backlog.pl.md): DONE-23–DONE-28 opisują wykonane części; IDEA-11 zachowuje otwarte pełne warianty i procesy.

## Sprawdzenia i granice dowodów

- `pnpm check`, produkcyjny build i testy Edge selektora przeszły przed ostatnim usunięciem szewronów. Sprawdzono 18 wyborów z mDowodem i poprawnym nazwiskiem, wyszukiwanie/empty state, brak zmiany osoby przez scroll, hoverable tabelę, fokus/Escape, emulowany dotyk, PL/EN/DE, kontrast, dark/reduced motion oraz okna 820/390/320 px. Obejrzano desktop/mobile.
- Po ostatniej zmianie dotyczącej wyłącznie szewronów ponownie przeszły `pnpm check` i `git diff --check`; nie powtarzano buildu i Edge dla tej dwuliniowej zmiany.
- Skrypty przeglądarkowe były lokalnymi sprawdzeniami w ignorowanym `.next`; build może je usunąć. Nie zakładać trwałego frameworka E2E. Procesy testowe, porty i tymczasowy profil przeglądarki posprzątano.
- Kontrole dokumentacji RepoRoute: taxonomy, links i Markdown przeszły. Nie przeprowadzono odbioru na fizycznych telefonach ani pełnego audytu czytnika ekranu/WCAG.
- Prywatne env i certyfikaty pozostały ignorowane; nie wykonywano deployu AWS ani płatnych wywołań modelu. Nie kopiować ich do pamięci lub Git.

## Repozytorium i dalsze kroki

- Przy zapisie pamięci: gałąź `main`, ostatni lokalny commit **`8db3988 DOCS: define demo personas shared mocks and QR sessions`**. Nowszy refaktor/UI, zasoby i dokumentacja są niezatwierdzone; zachować wszystkie zmiany. Ten zapis nie wykonuje commita ani pusha.
- Wybrać obowiązkowy pierwszy proces, reset/retencję kontekstu i sposób wyboru Qwen/Bielik. Wdrożyć odrębne sesje/zgody/QR według istniejących kontraktów, bez tworzenia mutowalnego świata postaci.
- Docelowo nadal Next.js WEB+SERVER w `app/`, niezależny Terraform Harness i dostarczenie kontenera przez Lightsail + Lightsail LB we Frankfurcie. DEV localhost HTTPS, QA lokalny Docker, PROD AWS; wspólne API Harness z oddzielnymi sesjami. Qwen3 32B jest bazą, endpoint Bielika i dostęp AWS pozostają niezweryfikowane. Terraform, kontener QA i wdrożenie nie są wykonane.
