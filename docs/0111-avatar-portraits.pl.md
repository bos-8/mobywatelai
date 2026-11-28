---
brief: 'Szczegółowy wygląd 18 fikcyjnych postaci, prompty portretów oraz selektor z wyszukiwaniem i podglądem informacji.'
tags: [avatars, portraits, prompts, picker, accessibility, demo]
---

# Portrety 18 postaci i wybór osoby

## Kolejność i status

Najpierw zapisano opisy i prompty wszystkich postaci, następnie wygenerowano 18 niezależnych portretów wbudowanym imagegen i wyeksportowano je do `app/public/avatars/`. Selektor z wyszukiwaniem jest podłączony do wyboru profilu w telefonie; zastąpił wcześniejszą karuzelę. Dane wieku i historii pochodzą z [katalogu awatarów](0107-avatar-catalog.pl.md), dla daty odniesienia **2026-11-28**. Wygląd to nowe, fikcyjne ustalenia, bez kopiowania twarzy ze źródłowego projektu.

## Format i wspólny styl

- Plik aplikacji: **256 × 336 px**, proporcja **16:21**, kolorowy WebP. Faktyczny zestaw: **149 354 B, około 146 KiB łącznie**, od 6 750 do 10 656 B na osobę, poniżej przyjętego limitu 25 KiB. Rozmiary zapisano w [zestawieniu eksportu](assets/avatar-portrait-exports.json).
- Selektor używa portretów 32 × 42 i 40 × 52 CSS px, podgląd 48 × 63 CSS px, a dokument około 74 × 96 CSS px. Ten plik pokrywa te zastosowania także przy ekranie 2×; nie jest materiałem do druku ani rzeczywistym zdjęciem biometrycznym.
- Generator może oddać większy oryginał; do repo trafia mały eksport. Nie zamawiamy wariantów 4K ani osobnych dużych portretów na każdy ekran.
- Jedna nowa twarz w każdym wywołaniu generatora, bez zdjęć referencyjnych osób. Jednolite ciepłoszare tło, miękkie światło, głowa i górna część ramion, spojrzenie na wprost, naturalna skóra i zamknięte usta. Bez napisów, godła, numerów dokumentów, mundurów i rekwizytów.
- Choroby, świadczenia i niepełnosprawność nie są odgadywane z wyglądu ani ilustrowane stereotypem. Soczewki kontaktowe są przezroczyste i wizualnie niewidoczne.
- Okulary korekcyjne: **A01, A03, A09, A10, A12, A14**. Przezroczyste soczewki korekcyjne: **A16**. U pozostałych brak widocznych okularów; nie jest to deklaracja braku wady wzroku.

## Pełne prompty i opisy

Prompty zapisano po angielsku jako instrukcje generatora. Każdy jest samodzielny; kompletny zestaw do ponowienia znajduje się również w [pliku JSON](assets/avatar-portrait-prompts.json).

### A01 — Lena Zielińska, 16 lat

**Rola i historia:** Uczennica, córka Anny A05; korzysta z legitymacji i KDR. Miejscowość: Lublin. Data urodzenia: 2010-04-12.

**Wygląd:** Szesnastoletnia dziewczyna o miękkim, owalnym zarysie twarzy, jasnej cerze z drobnymi piegami na nosie i szarozielonych oczach. Proste ciemnoblond włosy do ramion, przedziałek lekko z boku, zwykły granatowy sweter. Cienkie owalne oprawki w przygaszonym błękicie; korekcja krótkowzroczności to jawny element fikcyjnego profilu.

**Plik docelowy:** `app/public/avatars/a01.webp`.

**Prompt:**

```text
Generate one entirely new fictional person for a Polish citizen-service prototype, with no resemblance to any real or previously shown person. Photorealistic, natural color studio head-and-upper-shoulders portrait, straight-on at eye level, closed-mouth relaxed expression, eyes looking at camera, head upright. Uniform pale warm-gray background, soft diffuse frontal light, realistic skin texture, no beauty retouching. Whole hair and chin visible with small margins, centered face, no hands or props. Portrait ratio 16:21, intended final file 256x336 pixels; keep composition readable as a small UI portrait, no text, border, watermark, insignia, uniform or document. A clearly sixteen-year-old teenage girl with a soft oval face, fair lightly freckled skin, gray-green eyes and straight dark-blonde shoulder-length hair with an off-center part. Thin muted-blue oval prescription glasses with clear glare-free lenses. Plain navy crew-neck sweater; age-appropriate everyday appearance, no makeup. Slightly narrow straight nose and gently rounded chin, subtly familial with an adult mother with green eyes and the same nose.
```

### A02 — Jakub Nowak, 18 lat

**Rola i historia:** Osiemnastoletni uczeń, początkujący kierowca z przypisanym tymczasowym dokumentem. Miejscowość: Łódź. Data urodzenia: 2008-09-03.

**Wygląd:** Młody mężczyzna z wyraźnie osiemnastoletnim wyglądem, szczupłą twarzą i lekkimi niedoskonałościami skóry. Krótkie kasztanowe włosy ułożone swobodnie, brązowe oczy, bez zarostu i okularów. Prosta szarozielona bluza bez kaptura i napisów.

**Plik docelowy:** `app/public/avatars/a02.webp`.

**Prompt:**

```text
Generate one entirely new fictional person for a Polish citizen-service prototype, with no resemblance to any real or previously shown person. Photorealistic, natural color studio head-and-upper-shoulders portrait, straight-on at eye level, closed-mouth relaxed expression, eyes looking at camera, head upright. Uniform pale warm-gray background, soft diffuse frontal light, realistic skin texture, no beauty retouching. Whole hair and chin visible with small margins, centered face, no hands or props. Portrait ratio 16:21, intended final file 256x336 pixels; keep composition readable as a small UI portrait, no text, border, watermark, insignia, uniform or document. An eighteen-year-old young man with a youthful narrow face, light neutral skin with a little natural acne texture, warm brown eyes, short tousled chestnut hair and no facial hair. Slightly prominent ears and a narrow rounded chin. No glasses. Plain muted sage crew-neck sweatshirt, ordinary student appearance, not a mature businessman.
```

### A03 — Natalia Wiśniewska, 22 lat

**Rola i historia:** Studentka wynajmująca pokój, pracuje dorywczo i porządkuje pisma. Miejscowość: Kraków. Data urodzenia: 2004-02-18.

**Wygląd:** Dwudziestodwuletnia kobieta o smukłej twarzy, oliwkowym odcieniu jasnej skóry i ciemnobrązowych oczach. Ciemnobrązowe falujące włosy związane nisko, kilka swobodnych kosmyków. Małe okrągłe oprawki szylkretowe korygujące krótkowzroczność i prosty kremowy sweter.

**Plik docelowy:** `app/public/avatars/a03.webp`.

**Prompt:**

```text
Generate one entirely new fictional person for a Polish citizen-service prototype, with no resemblance to any real or previously shown person. Photorealistic, natural color studio head-and-upper-shoulders portrait, straight-on at eye level, closed-mouth relaxed expression, eyes looking at camera, head upright. Uniform pale warm-gray background, soft diffuse frontal light, realistic skin texture, no beauty retouching. Whole hair and chin visible with small margins, centered face, no hands or props. Portrait ratio 16:21, intended final file 256x336 pixels; keep composition readable as a small UI portrait, no text, border, watermark, insignia, uniform or document. A twenty-two-year-old woman with a slender face, light olive skin, dark-brown eyes, softly arched thick eyebrows and wavy dark-brown hair loosely tied low with a few natural strands. Small round tortoiseshell prescription glasses with transparent reflection-free lenses. Plain cream knit top, subtle natural smile and minimal everyday makeup.
```

### A04 — Michał Wójcik, 28 lat

**Rola i historia:** Prowadzi JDG, używa auta i ma przypisany jeden mandat. Miejscowość: Warszawa. Data urodzenia: 1998-06-21.

**Wygląd:** Dwudziestoośmioletni mężczyzna o prostokątnym zarysie twarzy, jasnej skórze i niebieskoszarych oczach. Krótkie ciemnobrązowe włosy, lekki trzydniowy zarost i szersza linia żuchwy. Gładka ciemnoniebieska koszulka polo, bez okularów i oznaczeń firmy.

**Plik docelowy:** `app/public/avatars/a04.webp`.

**Prompt:**

```text
Generate one entirely new fictional person for a Polish citizen-service prototype, with no resemblance to any real or previously shown person. Photorealistic, natural color studio head-and-upper-shoulders portrait, straight-on at eye level, closed-mouth relaxed expression, eyes looking at camera, head upright. Uniform pale warm-gray background, soft diffuse frontal light, realistic skin texture, no beauty retouching. Whole hair and chin visible with small margins, centered face, no hands or props. Portrait ratio 16:21, intended final file 256x336 pixels; keep composition readable as a small UI portrait, no text, border, watermark, insignia, uniform or document. A twenty-eight-year-old man with a rectangular face, light skin, blue-gray eyes, short dark-brown hair, a modest three-day stubble and a broad natural jaw. Slightly uneven eyebrows and a small natural asymmetry in the smile. No glasses. Plain deep-blue polo shirt without logos, approachable everyday appearance, no resemblance to a public figure.
```

### A05 — Anna Zielińska, 35 lat

**Rola i historia:** Pracuje w administracji firmy i wychowuje troje dzieci, w tym Lenę A01. Miejscowość: Lublin. Data urodzenia: 1991-03-08.

**Wygląd:** Trzydziestopięcioletnia kobieta o owalnej twarzy, jasnej cerze z lekkimi piegami oraz zielonych oczach. Naturalne ciemnoblond włosy do obojczyków, delikatnie falujące, łagodna linia brody i prosty węższy nos nawiązujący do Leny. Ubrana w gładką ceglastą bluzkę, bez okularów.

**Plik docelowy:** `app/public/avatars/a05.webp`.

**Prompt:**

```text
Generate one entirely new fictional person for a Polish citizen-service prototype, with no resemblance to any real or previously shown person. Photorealistic, natural color studio head-and-upper-shoulders portrait, straight-on at eye level, closed-mouth relaxed expression, eyes looking at camera, head upright. Uniform pale warm-gray background, soft diffuse frontal light, realistic skin texture, no beauty retouching. Whole hair and chin visible with small margins, centered face, no hands or props. Portrait ratio 16:21, intended final file 256x336 pixels; keep composition readable as a small UI portrait, no text, border, watermark, insignia, uniform or document. A thirty-five-year-old woman with an oval face, fair skin with a few subtle freckles, green eyes, a narrow straight nose and a softly rounded chin. Natural dark-blonde collarbone-length hair with a slight wave and off-center part. No glasses. Plain muted terracotta blouse, light natural smile, visible normal adult skin texture; subtle family similarity to a teenage daughter with gray-green eyes, not identical faces.
```

### A06 — Marek Kamiński, 41 lat

**Rola i historia:** Szuka pracy; w wariancie ma decyzję o świadczeniu i termin kontaktu z urzędem. Miejscowość: Radom. Data urodzenia: 1985-01-15.

**Wygląd:** Czterdziestojednoletni mężczyzna o okrąglejszej twarzy, jasnej cerze i piwnych oczach. Krótkie ciemnoblond włosy z lekko cofniętą linią, gładko ogolony, naturalne drobne linie wokół oczu. Zwykły szary sweter; bez okularów. Wygląd nie sugeruje bezrobocia ani trudności finansowych.

**Plik docelowy:** `app/public/avatars/a06.webp`.

**Prompt:**

```text
Generate one entirely new fictional person for a Polish citizen-service prototype, with no resemblance to any real or previously shown person. Photorealistic, natural color studio head-and-upper-shoulders portrait, straight-on at eye level, closed-mouth relaxed expression, eyes looking at camera, head upright. Uniform pale warm-gray background, soft diffuse frontal light, realistic skin texture, no beauty retouching. Whole hair and chin visible with small margins, centered face, no hands or props. Portrait ratio 16:21, intended final file 256x336 pixels; keep composition readable as a small UI portrait, no text, border, watermark, insignia, uniform or document. A forty-one-year-old man with a rounder face, light skin, hazel eyes, short dark-blonde hair with mild recession at the temples, clean-shaven cheeks and a few ordinary fine lines around the eyes. No glasses. Plain mid-gray knit sweater; dignified relaxed everyday expression, neutral neat grooming, no visual poverty or occupation stereotypes.
```

### A07 — Karolina Lewandowska, 32 lat

**Rola i historia:** Łączy pracę w niepełnym wymiarze z wychowaniem syna. Miejscowość: Toruń. Data urodzenia: 1994-05-25.

**Wygląd:** Trzydziestodwuletnia kobieta o sercowatym zarysie twarzy i ciepłej jasnej skórze. Brązowe oczy, ciemne włosy zebrane w niski, luźny kucyk i naturalne pełniejsze brwi. Gładki szałwiowy T-shirt; bez okularów, neutralny pogodny wyraz twarzy.

**Plik docelowy:** `app/public/avatars/a07.webp`.

**Prompt:**

```text
Generate one entirely new fictional person for a Polish citizen-service prototype, with no resemblance to any real or previously shown person. Photorealistic, natural color studio head-and-upper-shoulders portrait, straight-on at eye level, closed-mouth relaxed expression, eyes looking at camera, head upright. Uniform pale warm-gray background, soft diffuse frontal light, realistic skin texture, no beauty retouching. Whole hair and chin visible with small margins, centered face, no hands or props. Portrait ratio 16:21, intended final file 256x336 pixels; keep composition readable as a small UI portrait, no text, border, watermark, insignia, uniform or document. A thirty-two-year-old woman with a heart-shaped face, warm light skin, brown eyes, full natural eyebrows and almost black hair gathered in a loose low ponytail. Slightly broad cheekbones and soft chin. No glasses. Plain sage-green crew-neck top, calm friendly expression, realistic skin, no styling that implies hardship or family status.
```

### A08 — Paweł Dąbrowski, 46 lat

**Rola i historia:** Kierowca zawodowy B/C/CE z odrębnym terminem badania. Miejscowość: Poznań. Data urodzenia: 1980-08-09.

**Wygląd:** Czterdziestosześcioletni mężczyzna o szerokiej twarzy i lekko opalonej skórze, krótkich włosach w kolorze brązu z siwizną przy skroniach. Oczy ciemnoszare, krótko przystrzyżony zarost i mocniejszy nos. Granatowa koszula z otwartym kołnierzykiem; bez munduru, okularów i rekwizytów.

**Plik docelowy:** `app/public/avatars/a08.webp`.

**Prompt:**

```text
Generate one entirely new fictional person for a Polish citizen-service prototype, with no resemblance to any real or previously shown person. Photorealistic, natural color studio head-and-upper-shoulders portrait, straight-on at eye level, closed-mouth relaxed expression, eyes looking at camera, head upright. Uniform pale warm-gray background, soft diffuse frontal light, realistic skin texture, no beauty retouching. Whole hair and chin visible with small margins, centered face, no hands or props. Portrait ratio 16:21, intended final file 256x336 pixels; keep composition readable as a small UI portrait, no text, border, watermark, insignia, uniform or document. A forty-six-year-old man with a broad face, lightly sun-kissed skin, dark-gray eyes, short brown hair turning gray at the temples and a neatly trimmed short beard. Strong medium-width nose and subtle forehead lines. No glasses. Plain dark-navy open-collar shirt, no uniform or occupational props.
```

### A09 — Tomasz Szymański, 59 lat

**Rola i historia:** Pracownik techniczny przed emeryturą, z zapisanymi punktami karnymi. Miejscowość: Katowice. Data urodzenia: 1967-10-02.

**Wygląd:** Pięćdziesięciodziewięcioletni mężczyzna o podłużnej twarzy, jasnej skórze i szaroniebieskich oczach. Krótkie szpakowate włosy z wyższą linią czoła, gładka broda, widoczne zmarszczki mimiczne. Cienkie prostokątne metalowe okulary do korekcji widzenia i gładki bordowy sweter.

**Plik docelowy:** `app/public/avatars/a09.webp`.

**Prompt:**

```text
Generate one entirely new fictional person for a Polish citizen-service prototype, with no resemblance to any real or previously shown person. Photorealistic, natural color studio head-and-upper-shoulders portrait, straight-on at eye level, closed-mouth relaxed expression, eyes looking at camera, head upright. Uniform pale warm-gray background, soft diffuse frontal light, realistic skin texture, no beauty retouching. Whole hair and chin visible with small margins, centered face, no hands or props. Portrait ratio 16:21, intended final file 256x336 pixels; keep composition readable as a small UI portrait, no text, border, watermark, insignia, uniform or document. A fifty-nine-year-old man with a long face, fair skin, gray-blue eyes, short salt-and-pepper hair with a high forehead and clean-shaven cheeks. Natural crow's feet and forehead lines. Thin rectangular gunmetal prescription glasses, clear glare-free lenses. Plain burgundy knit sweater, reserved kind expression.
```

### A10 — Helena Woźniak, 72 lat

**Rola i historia:** Emerytka ze słabszym widzeniem, preferuje większy tekst i wysoki kontrast. Miejscowość: Gdańsk. Data urodzenia: 1954-04-17.

**Wygląd:** Siedemdziesięciodwuletnia kobieta o pełniejszej twarzy, jasnej cerze i niebieskich oczach. Srebrne krótkie włosy, naturalne zmarszczki i łagodny uśmiech. Owalne ciemnowiśniowe okulary z nieco grubszą oprawą i śliwkowy kardigan. Okulary nie oznaczają, że znikają wszystkie trudności wzrokowe profilu.

**Plik docelowy:** `app/public/avatars/a10.webp`.

**Prompt:**

```text
Generate one entirely new fictional person for a Polish citizen-service prototype, with no resemblance to any real or previously shown person. Photorealistic, natural color studio head-and-upper-shoulders portrait, straight-on at eye level, closed-mouth relaxed expression, eyes looking at camera, head upright. Uniform pale warm-gray background, soft diffuse frontal light, realistic skin texture, no beauty retouching. Whole hair and chin visible with small margins, centered face, no hands or props. Portrait ratio 16:21, intended final file 256x336 pixels; keep composition readable as a small UI portrait, no text, border, watermark, insignia, uniform or document. A seventy-two-year-old woman with a softly full face, fair skin, blue eyes, short naturally silver hair with a gentle wave, visible realistic wrinkles and a warm closed-mouth expression. Dark-cherry oval prescription glasses with slightly substantial frames and clear lenses. Plain plum cardigan over a light top, no age-erasing retouching.
```

### A11 — Jan Mazur, 68 lat

**Rola i historia:** Prowadzi gospodarstwo, korzysta z samochodu i testuje słabą łączność. Miejscowość: Okolice Siedlec. Data urodzenia: 1958-06-04.

**Wygląd:** Sześćdziesięcioośmioletni mężczyzna o szerokiej twarzy, ciepłej opalonej skórze i piwnych oczach. Krótkie srebrnoszare włosy, zadbany siwy wąs, wyraźne naturalne zmarszczki wokół oczu. Oliwkowa koszula bez wzoru; bez nakrycia głowy, okularów i stereotypowych rekwizytów.

**Plik docelowy:** `app/public/avatars/a11.webp`.

**Prompt:**

```text
Generate one entirely new fictional person for a Polish citizen-service prototype, with no resemblance to any real or previously shown person. Photorealistic, natural color studio head-and-upper-shoulders portrait, straight-on at eye level, closed-mouth relaxed expression, eyes looking at camera, head upright. Uniform pale warm-gray background, soft diffuse frontal light, realistic skin texture, no beauty retouching. Whole hair and chin visible with small margins, centered face, no hands or props. Portrait ratio 16:21, intended final file 256x336 pixels; keep composition readable as a small UI portrait, no text, border, watermark, insignia, uniform or document. A sixty-eight-year-old man with a broad face, warm weathered light-tan skin, hazel eyes, short silver-gray hair and a neat gray mustache. Natural deep smile lines and slightly heavy eyebrows. No glasses or hat. Plain olive-green collared shirt, dignified relaxed expression, no rural props or caricature.
```

### A12 — Irena Krawczyk, 82 lat

**Rola i historia:** Mieszka sama, korzysta z prostego interfejsu i wcześniej wskazanego kontaktu ICE. Miejscowość: Opole. Data urodzenia: 1944-01-23.

**Wygląd:** Osiemdziesięciodwuletnia kobieta o drobnej twarzy, jasnej skórze z naturalnymi przebarwieniami i jasnobrązowych oczach. Krótkie białe włosy, głębsze zmarszczki, drobna broda. Cienkie owalne złotawe okulary korekcyjne i jasnoniebieski sweter, pogodny spokojny wyraz twarzy.

**Plik docelowy:** `app/public/avatars/a12.webp`.

**Prompt:**

```text
Generate one entirely new fictional person for a Polish citizen-service prototype, with no resemblance to any real or previously shown person. Photorealistic, natural color studio head-and-upper-shoulders portrait, straight-on at eye level, closed-mouth relaxed expression, eyes looking at camera, head upright. Uniform pale warm-gray background, soft diffuse frontal light, realistic skin texture, no beauty retouching. Whole hair and chin visible with small margins, centered face, no hands or props. Portrait ratio 16:21, intended final file 256x336 pixels; keep composition readable as a small UI portrait, no text, border, watermark, insignia, uniform or document. An eighty-two-year-old woman with a small fine-boned face, fair skin with natural age spots, light-brown eyes, short soft white hair, deeper authentic wrinkles and a delicate chin. Thin oval warm-gold prescription glasses with transparent lenses. Plain light-blue knit cardigan, composed gentle expression, no frailty caricature or age-reducing retouch.
```

### A13 — Krzysztof Kaczmarek, 44 lat

**Rola i historia:** Korzysta z wózka i dostępnej obsługi jedną ręką; ma przypisane legitymacje. Miejscowość: Wrocław. Data urodzenia: 1982-11-08.

**Wygląd:** Czterdziestoczteroletni mężczyzna o owalnej twarzy, średniej oliwkowej skórze i brązowych oczach. Bardzo krótkie czarne włosy, starannie przycięta broda i lekki uśmiech. Gładki grafitowy T-shirt; bez okularów. Kadr twarzy nie ma sugerować rodzaju niepełnosprawności.

**Plik docelowy:** `app/public/avatars/a13.webp`.

**Prompt:**

```text
Generate one entirely new fictional person for a Polish citizen-service prototype, with no resemblance to any real or previously shown person. Photorealistic, natural color studio head-and-upper-shoulders portrait, straight-on at eye level, closed-mouth relaxed expression, eyes looking at camera, head upright. Uniform pale warm-gray background, soft diffuse frontal light, realistic skin texture, no beauty retouching. Whole hair and chin visible with small margins, centered face, no hands or props. Portrait ratio 16:21, intended final file 256x336 pixels; keep composition readable as a small UI portrait, no text, border, watermark, insignia, uniform or document. A forty-four-year-old man with an oval face, medium olive skin, brown eyes, very short black hair and a neatly trimmed dark beard with a few gray hairs. Broad natural eyebrows, modest closed-mouth smile. No glasses. Plain charcoal crew-neck T-shirt; head-and-shoulders framing without disability indicators, props or stereotypes.
```

### A14 — Ewa Piotrowska, 38 lat

**Rola i historia:** Lekarka z osobnym statusem kwalifikacji i dobrowolnej dostępności SOS. Miejscowość: Kraków. Data urodzenia: 1988-07-14.

**Wygląd:** Trzydziestoośmioletnia kobieta o wydłużonym owalnym zarysie twarzy, jasnej skórze i piwnych oczach. Włosy w kolorze ciemnego kasztanu, proste, do linii żuchwy. Delikatne prostokątne czarne okulary korygujące krótkowzroczność oraz gładka ciemnozielona bluzka. Bez fartucha i stetoskopu.

**Plik docelowy:** `app/public/avatars/a14.webp`.

**Prompt:**

```text
Generate one entirely new fictional person for a Polish citizen-service prototype, with no resemblance to any real or previously shown person. Photorealistic, natural color studio head-and-upper-shoulders portrait, straight-on at eye level, closed-mouth relaxed expression, eyes looking at camera, head upright. Uniform pale warm-gray background, soft diffuse frontal light, realistic skin texture, no beauty retouching. Whole hair and chin visible with small margins, centered face, no hands or props. Portrait ratio 16:21, intended final file 256x336 pixels; keep composition readable as a small UI portrait, no text, border, watermark, insignia, uniform or document. A thirty-eight-year-old woman with an elongated oval face, light skin, hazel eyes and a straight dark-auburn jaw-length bob. Fine rectangular black prescription glasses with clear non-reflective lenses. Plain forest-green blouse, composed approachable expression, natural adult skin texture. No lab coat, stethoscope, uniform or occupational insignia.
```

### A15 — Piotr Grabowski, 36 lat

**Rola i historia:** Ratownik medyczny; w scenariuszu może odebrać lub odrzucić alert. Miejscowość: Kraków. Data urodzenia: 1990-03-30.

**Wygląd:** Trzydziestosześcioletni mężczyzna o wyraźnych kościach policzkowych, jasnej ciepłej skórze i zielonoszarych oczach. Krótkie jasnobrązowe włosy, zarost niewielki i równy, delikatnie krzywy nos. Zwykła jasnoszara koszulka, bez okularów i umundurowania.

**Plik docelowy:** `app/public/avatars/a15.webp`.

**Prompt:**

```text
Generate one entirely new fictional person for a Polish citizen-service prototype, with no resemblance to any real or previously shown person. Photorealistic, natural color studio head-and-upper-shoulders portrait, straight-on at eye level, closed-mouth relaxed expression, eyes looking at camera, head upright. Uniform pale warm-gray background, soft diffuse frontal light, realistic skin texture, no beauty retouching. Whole hair and chin visible with small margins, centered face, no hands or props. Portrait ratio 16:21, intended final file 256x336 pixels; keep composition readable as a small UI portrait, no text, border, watermark, insignia, uniform or document. A thirty-six-year-old man with defined cheekbones, warm light skin, green-gray eyes, short light-brown hair and light even stubble. A subtly asymmetric medium nose and an approachable calm expression. No glasses. Plain light-gray crew-neck T-shirt, no medical uniform, badges, equipment or stereotypical heroic pose.
```

### A16 — Aleksandra Zając, 26 lat

**Rola i historia:** Pracuje w biurze, ma dobrowolną kartę SOS dotyczącą padaczki; nosi soczewki. Miejscowość: Kraków. Data urodzenia: 2000-09-16.

**Wygląd:** Dwudziestosześcioletnia kobieta o zaokrąglonej twarzy, jasnej skórze i zielonych oczach. Kręcone rude włosy do ramion, drobne piegi, miękka linia żuchwy i gładka kremowa bluzka. Używa przezroczystych miękkich soczewek korekcyjnych na krótkowzroczność: na zdjęciu brak okularów i brak widocznego koloru soczewek. Padaczka nie ma oznak wizualnych.

**Plik docelowy:** `app/public/avatars/a16.webp`.

**Prompt:**

```text
Generate one entirely new fictional person for a Polish citizen-service prototype, with no resemblance to any real or previously shown person. Photorealistic, natural color studio head-and-upper-shoulders portrait, straight-on at eye level, closed-mouth relaxed expression, eyes looking at camera, head upright. Uniform pale warm-gray background, soft diffuse frontal light, realistic skin texture, no beauty retouching. Whole hair and chin visible with small margins, centered face, no hands or props. Portrait ratio 16:21, intended final file 256x336 pixels; keep composition readable as a small UI portrait, no text, border, watermark, insignia, uniform or document. A twenty-six-year-old woman with a softly rounded face, fair freckled skin, natural green eyes and shoulder-length curly copper-red hair. Soft jawline, slightly rounded nose and gentle closed-mouth smile. Plain ivory blouse. She wears ordinary clear soft corrective contact lenses, entirely invisible and not tinted; no glasses or visible lens effects. No illness indicators or medical props.
```

### A17 — Adam Pawlak, 34 lat

**Rola i historia:** Pracuje w sklepie; ma kartę SOS z cukrzycą leczoną insuliną. Miejscowość: Kraków. Data urodzenia: 1992-02-06.

**Wygląd:** Trzydziestoczteroletni mężczyzna o kwadratowej twarzy, jasnej neutralnej skórze i niebieskich oczach. Krótkie ciemnoblond włosy, niewielki jasny zarost i mocniejsza broda. Gładka zgaszona niebieska koszula; bez okularów. Rozpoznanie i terapia nie wpływają na wygląd portretu.

**Plik docelowy:** `app/public/avatars/a17.webp`.

**Prompt:**

```text
Generate one entirely new fictional person for a Polish citizen-service prototype, with no resemblance to any real or previously shown person. Photorealistic, natural color studio head-and-upper-shoulders portrait, straight-on at eye level, closed-mouth relaxed expression, eyes looking at camera, head upright. Uniform pale warm-gray background, soft diffuse frontal light, realistic skin texture, no beauty retouching. Whole hair and chin visible with small margins, centered face, no hands or props. Portrait ratio 16:21, intended final file 256x336 pixels; keep composition readable as a small UI portrait, no text, border, watermark, insignia, uniform or document. A thirty-four-year-old man with a square face, light neutral skin, blue eyes, short dark-blonde hair and a light blond-brown beard. Broad chin, straight eyebrows and relaxed expression. No glasses. Plain muted denim-blue open-collar shirt. Everyday healthy-looking portrait without medical devices, diagnosis cues or assumptions about health.
```

### A18 — Oksana Melnyk, 30 lat

**Rola i historia:** Mieszka i pracuje w Polsce, ma przypisany dokument ochrony czasowej. Miejscowość: Rzeszów. Data urodzenia: 1996-05-11.

**Wygląd:** Trzydziestoletnia kobieta o prostokątno-owalnej twarzy, jasnej skórze i szarobrązowych oczach. Ciemny blond w prostym bobie do szyi, naturalne brwi, delikatnie pełniejsze usta. Gładki jasnobrązowy sweter, bez okularów. Bez flag i znaków sugerujących status migracyjny.

**Plik docelowy:** `app/public/avatars/a18.webp`.

**Prompt:**

```text
Generate one entirely new fictional person for a Polish citizen-service prototype, with no resemblance to any real or previously shown person. Photorealistic, natural color studio head-and-upper-shoulders portrait, straight-on at eye level, closed-mouth relaxed expression, eyes looking at camera, head upright. Uniform pale warm-gray background, soft diffuse frontal light, realistic skin texture, no beauty retouching. Whole hair and chin visible with small margins, centered face, no hands or props. Portrait ratio 16:21, intended final file 256x336 pixels; keep composition readable as a small UI portrait, no text, border, watermark, insignia, uniform or document. A thirty-year-old woman with a rectangular-oval face, fair neutral skin, gray-brown eyes, straight dark-blonde hair in a neck-length bob and naturally full lips. Natural eyebrows and calm relaxed expression. No glasses. Plain warm-taupe sweater. No flags, national costume, migration cues or resemblance to a known person.
```

## Kontrakt selektora i podglądu

Zamknięty selektor pokazuje zdjęcie, imię i nazwisko, wiek, rolę i szewron. Otwarta lista ma pole wyszukiwania i około pięciu widocznych wierszy. Dopasowuje imię/nazwisko bez znaków diakrytycznych, wiek, miejscowość, rolę, krótki opis i przygotowane słowa kluczowe. Brak wyników nie kasuje wybranej osoby. Podświetlanie/fokus i przewijanie nie zatwierdzają wyboru; robi to kliknięcie lub Enter. Ograniczony ruch wyłącza animację szewronu.

Najechanie na wybraną osobę lub wiersz listy pokazuje większą kartę z tabelą: **imię, nazwisko, wiek i krótki opis**. Karta jest dostępna również przy fokusie klawiatury, a przycisk „i” otwiera ją dotykiem bez zmiany osoby. Wersja hover pozostaje otwarta podczas przesunięcia wskaźnika na jej treść. Wersja otwarta przyciskiem ma przycisk zamknięcia. Escape zamyka najpierw podgląd, potem listę; pozostawia wybrany profil bez zmian.

Zatwierdzony wybór aktualizuje portret, imię i jawnie przypisane karty telefonu oraz informacje w panelu. Każda z 18 osób ma mDowód według D-43; inne dokumenty są przypisane osobno. Wybór jest lokalny dla bieżącego widoku; nie mutuje wspólnych danych, nie przyznaje uprawnień i nie współdzieli rozmów. Zmiana osoby resetuje jej bieżący formularz i komunikat, a sam podgląd informacji tego nie robi. Domyślny profil to A04. Skanowanie QR i integracja modelu pozostają odrębnymi zadaniami. Zwykłe nazwy kart nie dodają etykiet DEMO; obowiązuje jedyny podpis przy godzinie.

## Wykonanie i sprawdzenia

- Przed generowaniem zapisano 18 opisów i pełnych promptów. Użyto wbudowanego imagegen, po jednym wywołaniu na osobę, bez plików referencyjnych twarzy. Nowe obrazy wyeksportowano do WebP, z zachowaniem oryginałów poza repo.
- Sprawdzono wymiary i rozmiar wszystkich 18 plików oraz obejrzano zbiorczo ich wygląd: różne twarze i grupy wieku, sześć par okularów, brak widocznych okularów u A16 z soczewkami. Rozpoznania nie były wnioskowane z wyglądu.
- Typy, lint i build aplikacji przeszły. Edge sprawdził wybór wszystkich 18 osób i obecność mDowodu w każdym profilu, wyszukiwanie bez diakrytyki i po roli, brak wyników oraz brak wyboru przez samo przewijanie.
- Podgląd sprawdzono dla hover/fokusu i emulowanego dotyku: cztery wiersze tabeli, wejście wskaźnikiem na jej treść, kliknięcie wewnątrz bez zamknięcia listy, zamknięcie/odtworzenie fokusu i Escape. Naprawiono ponowne otwieranie tooltipa po Escape oraz ucieczkę fokusu przy klikaniu przypiętej tabeli.
- Sprawdzono PL/EN/DE, tryb ciemny i ograniczony ruch, kontrast podświetlonych wierszy oraz ograniczenie popupu/karty do okna przy szerokościach 820/390/320 px. Nie jest to odbiór na fizycznych urządzeniach ani pełny audyt dostępności.
- Stare zdjęcia osób wycofano z `public/demo/`; aplikacja nie pobiera ich w runtime. Pozostałe źródłowe grafiki dokumentów i godła zachowują wcześniejsze informacje o pochodzeniu.

[Projekt](0100-project.pl.md) · [Dane awatarów](0107-avatar-catalog.pl.md) · [Moduły](0109-health-card-modules.pl.md) · [Backlog](9999-backlog.pl.md)
