---
brief: 'Podział kodu Next.js na routing, trzy warstwy UI, schema, server i słowniki i18n wspólne oraz przypisane do URL.'
tags: [nextjs, structure, ui, schema, i18n, conventions]
---

# Struktura kodu Next.js

## Uzgodniony układ

Wzorcem jest `modulon-poc`, odczytany z Git HEAD `d9fda41`: podział `src/ui/{basic,components,layout}`, osobne schematy oraz słowniki `common.json` i `home.json`. Zgodnie z instrukcją użytkownika tutaj schematy mają nazwę **`schema/`**, a pliki tłumaczeń znajdują się wewnątrz **`i18n/`**.

Dokument rozwija decyzje D-15–D-21 z [założeń](0101-assumptions.pl.md). Jest miejscem utrzymania konwencji kodu; szerszy podział `app/infra` opisuje dokument repozytorium i środowisk.

Poniższe drzewo pokazuje najważniejsze obecne katalogi i pliki:

```text
app/
├── public/
│   ├── logo.png
│   ├── demo/card-*-bez.png
│   └── licenses/{modulon-poc.md,mobywatel-ai.txt}
├── scripts/
│   └── dev.mjs
└── src/
    ├── app/
    │   ├── [locale]/
    │   │   ├── layout.tsx
    │   │   ├── page.tsx
    │   │   ├── about/page.tsx
    │   │   ├── team/page.tsx
    │   │   └── about/team/page.tsx
    │   ├── api/health/route.ts
    │   └── globals.css
    ├── proxy.ts
    ├── ui/
    │   ├── basic/
    │   │   ├── button.tsx
    │   │   └── tooltip.tsx
    │   ├── components/
    │   │   ├── lang-selector.tsx
    │   │   ├── theme-selector.tsx
    │   │   ├── contrast-selector.tsx
    │   │   ├── phone-preview.tsx
    │   │   └── phone-screen.tsx
    │   └── layout/
    │       ├── navbar.tsx
    │       ├── footer.tsx
    │       ├── home-workspace.tsx
    │       └── home-workspace.css
    ├── config/
    ├── cookies/
    ├── schema/
    │   └── i18n.ts
    ├── i18n/
    │   ├── catalogs.ts
    │   ├── request.ts
    │   ├── routing.ts
    │   ├── navigation.ts
    │   ├── pl/
    │   │   ├── common.json
    │   │   ├── home.json
    │   │   ├── about.json
    │   │   └── team.json
    │   ├── en/
    │   │   ├── common.json
    │   │   ├── home.json
    │   │   ├── about.json
    │   │   └── team.json
    │   └── de/
    │       ├── common.json
    │       ├── home.json
    │       ├── about.json
    │       └── team.json
    └── server/
        ├── application.ts
        └── preferences.ts
```

## Odpowiedzialności i kierunek zależności

| Katalog | Przeznaczenie | Przykłady plików obecnych lub planowanych |
| --- | --- | --- |
| `src/app/` | Strony, główny layout i metadane pod `[locale]/`; endpointy HTTP pozostają w `api/` | `[locale]/sprawy/page.tsx`, `[locale]/sprawy/[id]/page.tsx` |
| `src/ui/basic/` | Podstawowe elementy interfejsu bez wiedzy o sprawach i usługach; teksty otrzymują przez props | `button.tsx`, `input.tsx`, `heading.tsx` |
| `src/ui/components/` | Komponenty złożone, używane w kilku miejscach; korzystają z elementów `basic` | `case-card.tsx`, `confirmation-card.tsx` |
| `src/ui/layout/` | Wspólny szkielet stron: nawigacja, stopka i elementy układu | `navbar.tsx`, `footer.tsx` |
| `src/schema/` | Wspólne schematy danych, typy i stałe kontraktowe; bez React, env i dostępu do sieci | `i18n.ts`, przyszłe `case.ts`, `confirmation.ts` |
| `src/i18n/` | Słowniki i ich jawny rejestr; nazwy plików wynikają z URL | `pl/common.json`, `pl/home.json` |
| `src/config/` | Publiczne definicje nawigacji i wersji aplikacji | `navigation.ts`, `version.ts` |
| `src/cookies/` | Odczyt i zapis niesekretnych preferencji w przeglądarce | `lang.ts`, `theme.ts`, `contrast.ts` |
| `src/server/` | Logika wykonywana wyłącznie na serwerze: konfiguracja, stan, integracje i autoryzacja | `application.ts`, przyszły klient Harness |

`basic` nie importuje `components`, `layout` ani logiki serwerowej. `components` może korzystać z `basic`, a `layout` z obu warstw. `schema` pozostaje niezależne od UI. Moduły serwerowe i rejestr słowników używają `server-only`; komponent klientowy otrzymuje potrzebne dane i teksty przez props zamiast importować te moduły.

Pliki dotyczące wyłącznie jednej strony mogą pozostać przy jej trasie. Do `ui/components/` trafiają elementy faktycznie współdzielone. Nazwy plików mają zapis `kebab-case`, komponenty `PascalCase`, a importy używają istniejącego aliasu `@/` do `src/`.

## Reguła tłumaczeń

Każdy język ma własny katalog. Działają `pl`, `en` i `de`; `APP_LOCALES`, typ `AppLocale` i `DEFAULT_LOCALE` są w `schema/i18n.ts`. Strony i główny layout są w `src/app/[locale]/`. Język wynika z prefiksu URL i ma pierwszeństwo przed zapisaną preferencją cookie. Wybór z dropdownu zmienia prefiks języka, zachowując dalszą ścieżkę, query string i fragment.

`i18n/routing.ts` ustala `localePrefix: "always"` i `localeDetection: false`, tak jak Modulon. `src/proxy.ts` przekierowuje wejścia bez prefiksu do polskiej wersji, np. `/` → `/pl`, `/about` → `/pl/about`. Nie wybiera języka automatycznie z przeglądarki ani cookie. Cookie o nazwie `LANGUAGE_COOKIE_NAME` nadal zapisuje wybraną preferencję i jest aktualizowane przez proxy.

`i18n/request.ts` odczytuje parametr przez `locale()` z `next/root-params`; root layout sprawdza `isAppLocale()`. Linki i router pochodzą z `createNavigation(routing)`, a `usePathname()` udostępnia ścieżkę bez prefiksu dla logiki nawigacji. API, zasoby publiczne i pliki `/_next/` są wyłączone z lokalizacji; `/api/health` pozostaje niezmienione.

| Zakres lub URL | Plik dla języka polskiego | Status |
| --- | --- | --- |
| Wspólne dla stron | `i18n/pl/common.json` | Istnieje; navbar, footer i domyślne metadane |
| `/pl` | `i18n/pl/home.json` | Istnieje i zasila stronę główną; `/` przekierowuje do `/pl` |
| `/pl/about` | `i18n/pl/about.json` | Istnieje; strona informacyjna projektu |
| `/pl/team` | `i18n/pl/team.json` | Istnieje; miejsce na opis zespołu |
| `/pl/about/team` | — | Przekierowanie 307 do `/pl/team` |
| `/pl/sprawy` | `i18n/pl/sprawy.json` | Przykład konwencji, bez pliku i trasy |
| `/pl/sprawy/nowa` | `i18n/pl/sprawy/nowa.json` | Przykład konwencji, bez pliku i trasy |
| `/pl/sprawy/[id]` | `i18n/pl/sprawy/[id].json` | Przykład dla wzorca dynamicznej trasy |
| `/pl/ustawienia/dostepnosc` | `i18n/pl/ustawienia/dostepnosc.json` | Przykład konwencji, bez pliku i trasy |

Strona główna danego języka jest wyjątkiem nazwanym `home.json`. Pozostałe pliki odwzorowują ścieżkę URL po usunięciu prefiksu języka i początkowego `/`, z rozszerzeniem `.json`. Przykładowo `/de/team` używa `i18n/de/team.json`. Klucze rejestru słowników pozostają wewnętrznymi ścieżkami `/`, `/about`, `/team`. Przekierowanie starej strony zespołu nie ma osobnego słownika. Dla dynamicznej trasy używamy nazwy parametru `[id]`, nie wartości identyfikatora konkretnej sprawy. Grupy tras i query string nie zmieniają ścieżki słownika.

`common.json` zawiera namespace `common`, w tym `common.navigation` dla navbaru i `common.footer`; `home.json` zawiera namespace `home`. Nowy słownik strony dostaje własny namespace, odrębny od `common` i pozostałych stron. Dzięki temu wspólne treści nie są kopiowane do każdego pliku strony. Nazwy `common.json` i głównego `home.json` są zarezerwowane dla tych zakresów.

`i18n/catalogs.ts` statycznie importuje pliki i jawnie przypisuje je do wzorców tras. `getPageMessages("/")` zwraca wspólne `common` razem z `home`, a `getCommonMessages()` udostępnia same wspólne teksty dla layoutu. Nie ma odczytu dowolnego pliku na podstawie URL ani automatycznego wykrywania nowych słowników. Nowy plik trzeba również dopisać do rejestru.

`getMessagesForLocale()` łączy wspólne teksty z zarejestrowanymi słownikami stron dla konfiguracji `next-intl`. Serwerowe strony i layout używają `getTranslations()`, a kontrolki klientowe `useTranslations()`. Do `NextIntlClientProvider` przekazywany jest tylko wspólny namespace potrzebny navbarowi, stopce i przyciskom.

### Wspólne teksty i treść strony

Fragment istniejącego `i18n/pl/common.json`:

```json
{
  "common": {
    "navigation": {
      "primary": "Nawigacja główna",
      "home": "Strona główna"
    },
    "footer": {
      "disclaimer": "Demonstracja koncepcji. Serwis nie jest usługą administracji publicznej."
    }
  }
}
```

`i18n/pl/home.json` przechowuje treść `/`:

```json
{
  "home": {
    "eyebrow": "Wersja demonstracyjna",
    "lead": "Twoje sprawy, prostszym językiem.",
    "description": "Tu powstaje nowy sposób załatwiania spraw urzędowych."
  }
}
```

W layoucie wspólne etykiety pobiera się przez `getTranslations("common.navigation")` lub `getTranslations("common.footer")`. Stopka i navbar należą do głównego layoutu; strona nie renderuje ich ponownie. Oznaczenie nieoficjalnej demonstracji jest widoczne w treści strony głównej.

Przykład obecnego użycia na stronie:

```tsx
import { getTranslations } from "next-intl/server";

const t = await getTranslations("home");
// t("lead") pochodzi z home.json wybranego języka.
```

## Jak dodawać kolejną stronę

1. Utworzyć właściwe `page.tsx` w `src/app/[locale]/`.
2. Dodać słowniki odpowiadające URL w `src/i18n/{pl,en,de}/`, z tymi samymi kluczami.
3. Zaimportować JSON i zarejestrować wzorzec trasy dla wszystkich języków w `i18n/catalogs.ts`.
4. W stronie pobrać namespace przez `getTranslations()`; teksty współdzielone pozostawić w `common.json`.
5. Wydzielić wspólne elementy do odpowiedniej warstwy UI, a kontrakty danych do `schema/`.
6. Uruchomić `pnpm check` i `pnpm build` z katalogu głównego.

Przykład przyszłej strony `/[locale]/sprawy/nowa` — poniższych plików i trasy obecnie nie ma. W `i18n/pl/sprawy/nowa.json` można umieścić:

```json
{
  "caseCreate": {
    "title": "Nowa sprawa",
    "description": "Wybierz sprawę, którą chcesz rozpocząć."
  }
}
```

W `catalogs.ts` należy dodać statyczny import `plCaseCreate` z `./pl/sprawy/nowa.json`, a istniejący rejestr `catalogs.pl.pages` rozszerzyć o wpis:

```ts
"/sprawy/nowa": plCaseCreate,
```

Analogiczny import i wpis trzeba dodać dla `en` i `de`. Wówczas `getPageMessages("/sprawy/nowa", locale)` udostępnia `common` i `caseCreate`, a strona może użyć `getTranslations("caseCreate")`. Ta sama reguła dla szczegółów sprawy rejestruje wzorzec `/sprawy/[id]`; wartość ID służy do pobrania danych sprawy, a nie do wyboru pliku tłumaczeń.

### Rozbudowa schematów i języków

Schemat danych współdzielony przez stronę, komponent i backend trafia do `schema/`, a jego użycie do odpowiedniej warstwy. Kod wywołujący Harness i odczytujący sekrety pozostaje w `server/`. Typ TypeScript opisuje kontrakt podczas kompilacji; nie zastępuje walidacji danych przychodzących w runtime. Obecny `schema/i18n.ts` zawiera typy i stałe języka, bez walidatora żądań.

Dodanie kolejnego języka wymaga rozszerzenia `APP_LOCALES`, `LOCALE_META`, katalogu słowników oraz rejestru `catalogs`. W każdym języku należy utrzymywać ten sam zestaw tras, namespace'ów i kluczy. Wybór PL/EN/DE działa; nie wdrożono jeszcze stałej automatycznej kontroli zgodności kluczy słowników.

## Navbar, footer i preferencje

Bazą layoutu jest publiczny wariant `modulon-poc` z HEAD `d9fda41`: paleta jasna/ciemna, fonty Geist, ikony Bootstrap i wygląd przycisków. Zgodnie z późniejszą decyzją użytkownika główny navbar ma ikonę obok tekstu i separatory. Logo oraz nazwę projektu usunięto z navbaru wraz z ich linkiem i stylami; przejście na stronę główną zapewnia pozycja nawigacji. Wiersz nagłówka ma 48 px także na telefonie; kontrolki motywu i kontrastu mają 32 px, a selektor języka 44 × 32 px. Trzy tekstowe kontrolki stopki zachowują szerokość 130 px. Przy małej szerokości menu przechodzi do natywnego popovera, a stopka zawija swoje kontrolki.

- Nawigacja publiczna prowadzi do strony głównej, „O projekcie” i „Zespół” pod `/[locale]/team`. Ikona i etykieta są w jednym rzędzie, również po przewinięciu strony. Między trzema pozycjami są dwa pionowe separatory, a w menu mobilnym poziome.
- Subnavbar usunięto z renderowania, konfiguracji, stylów i nieużywanych tłumaczeń. Poprzednia strona `/[locale]/about/team` przekierowuje do `/[locale]/team`. Opis zespołu pozostaje miejscem do uzupełnienia. Pomiar wysokości nagłówka nie uwzględnia drugiego wiersza.
- PL/EN/DE wybiera się z dropdownów w navbarze i stopce; router zmienia prefiks URL. Nazwa zapisywanej preferencji cookie pochodzi z `LANGUAGE_COOKIE_NAME`.
- Dropdown języka wykorzystuje kompaktowy wzorzec `details/summary` z `apps/web/src/ui/components/table-page-size.tsx` Modulonu. Ma szerokość 128 px, trzy wiersze po 32 px i jest wyśrodkowany względem rodzica przez `left: 50%` oraz przesunięcie o połowę własnej szerokości.
- W navbarze dropdown otwiera się w dół, w stopce w górę, z odstępem 4 px. Szewron obraca się przez natywny stan `open`, również przy zamknięciu poza menu lub Escape. Animacja trwa 200 ms i respektuje ograniczenie ruchu.
- Selektor ma standardowy tooltip: pod kontrolką navbaru i nad kontrolką stopki, dostępny myszą i klawiaturą. Tooltip jest ukryty podczas otwarcia dropdownu. Wspólny komponent `Tooltip` obsługuje blokowy wrapper dla poprawnego HTML oraz opcjonalne wyłączenie.
- Motyw przechodzi przez systemowy → ciemny → jasny → systemowy; kontrast przez normalny → wysoki. Oba zestawy przycisków współdzielą stan.
- Nazwy cookies motywu i kontrastu pochodzą z `THEME_COOKIE_NAME` i `CONTRAST_COOKIE_NAME`. `UI_PREFERENCE_COOKIE_DOMAIN` pozostaje opcjonalnym zakresem tych preferencji. Są to cookies niesekretne, niezależne od przyszłych sesji logowania.
- Footer pokazuje podpis `for mObywatel.ai project`, rok, opcjonalne `APP_COMPANY_NAME`, wersję i wskaźnik `/api/health`. Podpis znajduje się w `common.footer.projectAttribution`, ma uzgodnioną angielską formę w PL/EN/DE i wstawia nazwę z runtime `APP_NAME`. Wskaźnik dotyczy działania Web, nie gotowości modelu.
- Link licencji wskazuje przeniesiony dokument źródłowego interfejsu w `public/licenses/modulon-poc.md`.
- „Wróć na górę” respektuje ograniczenie animacji. Natywne menu i okno obsługują Escape.
- Przycisk „Zaloguj się”, jego okno i nieużywane tłumaczenia usunięto na polecenie użytkownika. Backend uwierzytelniania nadal nie jest zaimplementowany.

## Ekran telefonu i aside na stronie głównej

`/[locale]` renderuje `HomeWorkspace`. Serwer przekazuje wyłącznie słowniki `common` i `home` oraz nazwę cookie języka do klienta. Pozostałe strony zachowują zwykły navbar i footer. Układ strony głównej nie wymaga wywołania Harness.

| Szerokość okna | Widok główny | Prawy panel | Navbar i footer |
| --- | --- | --- | --- |
| Od 1024 px | Telefon z ramką i kamerką | Domyślnie rozwinięty, można zwinąć do wąskiej szyny | Widoczne |
| 768–1023 px | Telefon z ramką i kamerką | Domyślnie zwinięty; przycisk otwiera nakładkę | Widoczne |
| Poniżej 768 px | Sam ekran aplikacji na całą dostępną wysokość i szerokość | Hamburger otwiera panel z nawigacją, językiem, motywem i kontrastem | Ukryte na stronie głównej |

Progi są przyjętą interpretacją kategorii urządzeń opisanych przez użytkownika. Ekran logiczny zachowuje rozmiar 390 × 844 px z `mobywatel-ai/mockup/style.css`; to rozmiar demonstracji, nie deklaracja parametrów sprzętowych Samsunga. `PhonePreview` dopasowuje skalę do obszaru między nagłówkiem, stopką i asidem przez `ResizeObserver`. Na telefonie usuwa ramkę, kamerkę i symulowany pasek stanu. Safe area oraz metadane viewport uwzględniają obszary systemowe urządzenia.

Aside zachowuje wizualny podział z Modulonu: nagłówek, przewijana treść i prawą krawędź panelu. Implementacja używa panelu ze stałym położeniem przy prawej krawędzi oraz natywnego `dialog` dla nakładki. Escape, przycisk zamknięcia i kliknięcie tła zamykają nakładkę; Tab pozostaje wewnątrz panelu, a fokus wraca do przycisku otwierającego. Na desktopie panel wysuwa się z prawej na pełną wysokość i domyślnie zajmuje 50% okna. Rezerwuje miejsce wspólnie dla navbaru, main i footera, z animacją 200 ms. Uchwyt pozwala przeciągać szerokość, strzałki zmieniają ją klawiaturą, a dwuklik przywraca 50%. Podczas przeciągania animacja szerokości jest wyłączona. Pozostaje minimum 320 px dla powłoki i 280 px dla panelu. Stan nie jest zapisywany między przeładowaniami. Test Edge potwierdził przesuwanie całej powłoki, przeciąganie, klawiaturę oraz zwijanie i ponowne otwieranie.

`PhoneScreen` odtwarza układ dokumentów, przypomnień i pola wiadomości. Używa przykładowych danych bez fotografii ani danych osobowych. Kliknięcia pokazują komunikat demonstracyjny; wysłanie wiadomości wyjaśnia brak podłączonego API, bez generowania fikcyjnej odpowiedzi modelu. Trzy tła kart pochodzą z referencji i są w `public/demo/`. `public/licenses/mobywatel-ai.txt` zachowuje jej informację licencyjną, w tym wyłączenia dotyczące oznaczeń i wyglądu dokumentów.

Nowy widok ma słowniki PL/EN/DE w `home.json`. Wspólna nawigacja i kontrolki nadal używają `common.json`. Zmiana języka zachowuje bieżącą ścieżkę; przejście z panelu do `/team` lub `/about` przywraca zwykłą powłokę strony również na telefonie. Kontrolki panelu używają opcjonalnego `tooltipTopLayer`, dzięki czemu tooltipy języka, motywu i kontrastu są widoczne ponad natywnym oknem dialogowym; sprawdzono to w Edge.

### Pasek Androida, oznaczenie DEMO i kursor

`PhonePreview` renderuje po lewej stronie symulowanego paska aktualną lokalną godzinę przeglądarki w formacie HH:mm. Efekt klienta ustawia ją po montażu, odświeża co sekundę i po `visibilitychange`; przy odmontowaniu usuwa timer i nasłuch. Początkowy tekst `--:--` zapewnia zgodny HTML serwera i pierwszego renderu klienta. Strefa czasowa pochodzi z urządzenia, niezależnie od języka strony.

Bezpośrednio po godzinie występuje literalne `• DEMO`, w kolorze `#dc143c`. Ten podpis nie trafia do katalogów tłumaczeń. Cały symulowany pasek ma `aria-hidden`, a na mobilnym pełnoekranowym widoku jest ukryty, żeby nie dublować paska systemowego. Ikony sieci i baterii nie odczytują stanu urządzenia.

Kursor z `public/cursors/touch.svg` jest okrągłym wskaźnikiem o punkcie aktywnym w środku. CSS stosuje go wyłącznie wewnątrz `.phone-device`, także nad elementami mającymi własny kursor, i tylko dla `hover: hover` oraz `pointer: fine`. Nie uruchamia emulacji dotyku ani gestów; zwykłe zdarzenia myszy pozostają bez zmian.

Tło aside, szyny i dialogu używa wspólnego `--aside-background`: 94% koloru panelu i 6% czerni. Kropki uchwytu są centrowane przez flex; SVG ma 10 × 16 px, żeby mieściło się w wewnętrznej szerokości uchwytu. W Edge zmierzono zerowe przesunięcie środka w obu osiach, a powierzchnie obejrzano w jasnym i ciemnym motywie.

Dla zegara i podpisu przeszły TypeScript i ESLint, a późniejszy build po dodaniu kursora zakończył się poprawnie. Nie przeprowadzono osobnego sprawdzenia czasu ani renderowania kursora w przeglądarce. Ich odbiór jest zapisany w P0-10 backlogu. Dawne skrypty i zrzuty w `.next` mogły zostać usunięte przez kolejne buildy.

## Zaimplementowany zakres i granice

- Przeniesiono teksty ekranu startowego do `home.json`.
- Navbar, stopka i kontrolki korzystają z `common.json`; metadane również mają wersję PL/EN/DE.
- `ui/basic/` i `ui/components/` zawierają już komponenty zamiast `.gitkeep`.
- `schema/i18n.ts`, `schema/theme.ts` i `schema/contrast.ts` deklarują preferencje; walidatory kontraktów domenowych pozostają do implementacji.

Dodano `next-intl` 4.15.1, Tailwind CSS i jego loader Turbopack 4.3.5, `react-bootstrap-icons` 1.11.6 oraz `tailwind-merge` 3.7.0, zgodnie z wersjami referencji. Nie skopiowano modułów administracji ani całego backendu `modulon-poc`. Nazwa aplikacji nadal pochodzi z serwerowego `APP_NAME` w runtime. API Harness i scenariusze domenowe pozostają poza tym etapem.

## Wykonane sprawdzenia

- `pnpm check`: generowanie typów tras, TypeScript i ESLint przeszły.
- `pnpm build`: produkcyjny build zakończył się poprawnie.
- Uruchomiony build zwrócił HTTP 200, język `pl`, teksty z obu słowników i opis metadanych; podmiana `APP_NAME` w runtime nadal działała.
- Stopka wystąpiła raz, poza głównym elementem `main`; `/api/health` zwrócił oczekiwany wynik.
- Wcześniejszy test bazowego layoutu Edge objął PL/EN, trzy motywy, kontrast, nawigację mobilną, Escape, przewijanie i powrót na górę.
- Test bieżących dropdownów Edge potwierdził wymiary 128 × 106 px, wyśrodkowanie, kierunki otwarcia, obrót i powrót szewronów, kliknięcie poza menu, ograniczenie animacji, PL/EN/DE i zapis po odświeżeniu, zachowanie dalszej ścieżki/query/hash, klawiaturę, tooltipy oraz brak interfejsu logowania. Zakończył się bez błędów runtime przeglądarki.
- Test routingu potwierdził wszystkie trzy języki na stronie głównej, about i team, pierwszeństwo URL nad cookie, przekierowania 307 bez prefiksu, 404 nieznanej strony oraz niezmienione API, logo, dokument licencji i CSS. Linki i dropdowny generują właściwe prefiksy językowe.
- Test navbaru potwierdził poziome wyrównanie ikon i tekstu, separatory, brak subnavbaru także na zagnieżdżonych stronach i widoczne etykiety po przewinięciu. Sprawdzono PL/EN/DE przy 768/1024/1440 px oraz pojedynczy wiersz i działające menu mobilne przy 320/390 px. Obejrzano zrzuty desktopu i telefonu.
- Po usunięciu logo i nazwy z navbaru ponownie przeszły `pnpm check`, `pnpm build` i istniejący test przeglądarkowy. Na zrzutach potwierdzono nagłówek bez brandingu oraz podpis `for mObywatel.ai project` w stopce; kontrolki i menu mobilne zachowały poprawny układ.
- Test strony zespołu potwierdził `/team` w trzech językach, przekierowania starego adresu, aktywną pozycję menu, zmianę języka na stronie i przejście przez menu mobilne. Trzy pozycje i dwa separatory mieszczą się w sprawdzonych szerokościach.
- Sprawdzono szerokości 320/390/768/1280 px: brak poziomego przepełnienia i nakładania kontrolek. Zweryfikowano wymiary navbaru i przycisków stopki. Obejrzano zrzuty jasnego desktopu, telefonu oraz ciemnego wysokiego kontrastu; nie wykonano porównania piksel po pikselu z uruchomionym Modulonem ani pełnego audytu WCAG.
- Test nowego workspace potwierdził brak przepełnienia, widoczność powłoki, domyślny stan i zwijanie panelu, rozmiar logiczny oraz dopasowanie telefonu przy 1024/1280/1440 px. Przy 768/820/1023 px sprawdzono zwinięty panel i nakładkę. Przy 320/390/430/767 px sprawdzono pełnoekranowy ekran aplikacji, hamburger, dostępne pole wiadomości, fokus, Tab i Escape. Przeszły zmiana PL/DE/EN, przejście do zespołu i powrót, komunikaty demonstracyjne, motyw systemowy/ciemny, wysoki kontrast i ograniczenie animacji; bez błędów runtime Edge. Są to testy przeglądarkowe z emulacją rozmiarów, bez odbioru na fizycznych telefonach i bez pełnego audytu WCAG.
- Bieżące zrzuty i tymczasowy skrypt testu są w ignorowanych `app/.next/language-dropdown-smoke/` i `app/.next/workspace-smoke.mjs`. Kolejny build może je usunąć; poprzednie testy bazowego layoutu opisują wcześniejszy stan strony głównej.
- Proces testowy zatrzymano, jego logi usunięto, a skrót prywatnego `app/.env` pozostał bez zmian.

[Architektura](0200-architecture.pl.md) · [Repozytorium i środowiska](0202-repository-environments.pl.md) · [Uruchomienie Next.js](0205-nextjs-bootstrap.pl.md)

Podstawy konfiguracji: [next-intl — konfiguracja żądania](https://next-intl.dev/docs/usage/configuration) oraz [Tailwind — integracja z Next.js](https://tailwindcss.com/docs/installation/framework-guides/nextjs). Implementacja wykorzystuje loader Turbopack ze wzorca Modulonu.

Routing: [next-intl — segment locale i proxy](https://next-intl.dev/docs/routing/setup), [lokalizowane linki i router](https://next-intl.dev/docs/routing/navigation).
