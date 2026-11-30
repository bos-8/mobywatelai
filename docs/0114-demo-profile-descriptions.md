---
brief: 'English descriptions of all 19 application profiles, their document cards, health fixtures and demo roles.'
tags: [personas, avatars, demo, fixtures, health]
---

# Application profile descriptions

## Scope and sources

The application offers **19 fictional profiles (A01–A19)**. Names, dates of birth, family histories, documents and health information are demo fixtures. Ages use the fixed reference date **2026-11-28**, independently of the phone preview's clock. The default profile is **A04 — Michał Wójcik**.

Verified on **2026-11-29** against the [profile catalogue](../app/src/schema/demo-personas.ts), [UI descriptions](../app/src/i18n/pl/home.json) and [emergency card fixtures](../app/src/schema/emergency-cards.ts). The descriptions below are in English; names and place names retain their original spelling.

Every profile has an **mDowód digital identity card**, including A01 and A18. The final column lists every additional card currently assigned in code. References to letters, benefits, fines or SOS alerts describe the character's demo story; they do not confirm that the associated administrative or emergency workflow is implemented.

## Profiles and assigned cards

| ID and name | Profile description | Cards in addition to mDowód |
| --- | --- | --- |
| A01 — Lena Zielińska | A 16-year-old secondary school pupil from Lublin and Anna's daughter (A05). She belongs to a large family and uses her school ID and Large Family Card when commuting and travelling. She wears glasses. | School ID, Large Family Card, Health card |
| A02 — Jakub Nowak | An 18-year-old pupil from Łódź and a new driver. He checks his temporary driving licence after his first driving test. His profile also supports the demo scenario of presenting a document through a QR code. | School ID, Temporary driving licence |
| A03 — Natalia Wiśniewska | A 22-year-old university student from Kraków. She rents a room, works part-time and organises official letters and deadlines. She wears glasses. | Student ID, Health card |
| A04 — Michał Wójcik | A 28-year-old entrepreneur from Warszawa. He runs a sole proprietorship, uses a private car and has one unpaid fine in his demo story. His health card is empty and needs completing. | Driving licence, My vehicles, Health card |
| A05 — Anna Zielińska | A 35-year-old mother from Lublin who works in company administration and raises three children, including Lena (A01). She is preparing a family trip using the Large Family Card and drives a Škoda Octavia, LU 0A005. | Large Family Card, Driving licence, Vehicle, Health card |
| A06 — Marek Kamiński | A 41-year-old job seeker from Radom. His story includes checking a benefit decision and the deadline for contacting the employment office. These are scenario details rather than additional document cards. | No additional cards |
| A07 — Karolina Lewandowska | A 32-year-old mother from Toruń who raises her son on her own and works part-time. She is completing family paperwork. Her profile does not have a Large Family Card. | Health card |
| A08 — Paweł Dąbrowski | A 46-year-old professional driver from Poznań. His story includes driving categories B/C/CE, keeping track of medical examination and licence deadlines, and consulting vehicle information. | Driving licence, My vehicles, Health card |
| A09 — Tomasz Szymański | A 59-year-old technical worker from Katowice. He commutes by car, checks penalty points and helps his parents with official matters. He wears glasses. | Driving licence, My vehicles, Health card |
| A10 — Helena Woźniak | A 72-year-old retiree from Gdańsk with reduced vision and hypertension. She prefers larger text and high contrast. Her health card needs additional information, including her daughter's phone number. She wears glasses. She owns an Opel Astra, GD 0A010; her driving licence expired on 31 October 2026 and is marked red in the app. | Pensioner ID, Expired driving licence, Vehicle, Health card |
| A11 — Jan Mazur | A 68-year-old farmer living near Siedlce. He runs a farm, uses a car and handles official matters with an unreliable internet connection. His story highlights connectivity needs without implying that offline operation is implemented. | Driving licence, My vehicles, Health card |
| A12 — Irena Krawczyk | An 82-year-old senior from Opole with dementia. She needs simple instructions and support from her daughter Magdalena. Her QR code makes her daughter's emergency contact publicly readable; medical information follows separate access rules. She wears glasses. | Pensioner ID, Health card |
| A13 — Krzysztof Kaczmarek | A 44-year-old disability pension recipient from Wrocław who uses a wheelchair. His profile covers one-handed and keyboard operation, together with the relevant assigned ID cards. | Disability ID, Pensioner ID, Health card |
| A14 — Ewa Piotrowska | A 38-year-old doctor from Kraków. Her story includes voluntarily accepting SOS alerts when available. In the current demo she can read emergency cards whose sharing is enabled. She wears glasses and owns a Toyota Corolla Sedan, KR 0A014. | Medical practice licence, Driving licence, Vehicle, Health card |
| A15 — Piotr Grabowski | A 36-year-old paramedic from Kraków. His story involves helping witnesses and accepting or declining alerts. In the demo he can read shared emergency cards, but he has no health card of his own. His private car is a Škoda Octavia, KR 0A015. | Qualifications, Driving licence, Vehicle |
| A16 — Aleksandra Zając | A 26-year-old third-year computer science doctoral student from Kraków who also works in an office and wears contact lenses. Her doctoral student ID is valid until 2027-03-31. She has epilepsy and a voluntary SOS card. She is the main subject in the emergency-card scanning scenario with doctor Ewa (A14), and owns an Opel Astra, KR 0A016. | Doctoral student ID, Driving licence, Vehicle, Health card |
| A17 — Adam Pawlak | A 34-year-old shop worker from Kraków with insulin-treated diabetes. His SOS card has sharing disabled by default, allowing the demo to show restricted access to emergency information. | Health card |
| A18 — Oksana Melnyk | A 30-year-old resident of Rzeszów who lives and works in Poland and has an assigned temporary protection document. Her story covers language barriers and the need for plain language. | Temporary protection document |
| A19 — Marta Sokołowska | A 45-year-old general surgeon from Warszawa. She has a medical practice licence and can read shared emergency cards. She drives a dark green BMW 5 Series and holds a category B driving licence. Her health card is complete, with her partner Adam as her emergency contact. She wears glasses. | Medical practice licence, Driving licence, My vehicles, Health card |

## Health and emergency information

These are fictional stored values, not medical advice. **Not entered** (`null`) means a field is incomplete; **none declared** (`[]`) explicitly records no conditions, medications or allergies. A complete card means all fixture fields are present, not that medical information has been independently verified.

| Profile | Conditions and medications | Other information and missing fields |
| --- | --- | --- |
| A01 — Lena | No conditions or medications declared | Pollen allergy; A Rh+; mother Anna is the emergency contact. Complete card. |
| A02 — Jakub | No health card | No emergency card record is assigned. |
| A03 — Natalia | No conditions or medications declared | No allergies declared; B Rh+; father Piotr is the emergency contact. Complete card. |
| A04 — Michał | Conditions and medications not entered | Allergies, blood group and emergency contact are also not entered. All card fields need completing. |
| A05 — Anna | Hypothyroidism; levothyroxine | No allergies declared; O Rh−; partner Michał is the emergency contact. Complete card. |
| A06 — Marek | No health card | No emergency card record is assigned. |
| A07 — Karolina | No conditions declared; medications not entered | Penicillin allergy; blood group and emergency contact are not entered. |
| A08 — Paweł | No conditions or medications declared | No allergies declared; A Rh−; wife Monika is the emergency contact. Complete card. |
| A09 — Tomasz | Hypertension; amlodipine | No allergies declared; blood group and emergency contact are not entered. |
| A10 — Helena | Hypertension; medications not entered | Allergies and blood group are not entered; daughter Agnieszka is the emergency contact, without a phone number. |
| A11 — Jan | Diabetes; metformin | No allergies declared; B Rh+; daughter Katarzyna is the emergency contact. Complete card. |
| A12 — Irena | Dementia; medications not entered | No allergies declared; A Rh+; daughter Magdalena is the emergency contact, also publicly accessible through QR. |
| A13 — Krzysztof | No conditions or medications declared | Latex allergy; blood group not entered; brother Michał is the emergency contact. His disability is described in the profile story rather than the card's condition list. |
| A14 — Ewa | No conditions or medications declared | No allergies declared; AB Rh+; father Jan is the emergency contact. Complete card. |
| A15 — Piotr | No health card | No emergency card record of his own is assigned. |
| A16 — Aleksandra | Epilepsy; lamotrigine | No allergies declared; O Rh+; sister Joanna is the emergency contact. Complete card. |
| A17 — Adam | Diabetes; insulin | Allergies and blood group are not entered; wife Maria is the emergency contact, without a phone number. Card sharing is disabled. |
| A18 — Oksana | No health card | No emergency card record is assigned. |
| A19 — Marta | No conditions or medications declared | No allergies declared; A Rh+; partner Adam is the emergency contact. Complete card. |

Blood group O is stored as `0` in the fixtures. Contact phone numbers are intentionally fictional and are not intended for calls.

## Demo access rules and scenario boundaries

All existing emergency cards except A17 have sharing enabled. The `canReadEmergencyCard` function requires sharing to be enabled and allows the owner or one of the medical profiles **A14, A15 and A19** to read the card. Public contact sharing is enabled only for **A12** and excludes conditions, medications and blood group. These are client-side demo rules; selecting a medical profile does not verify professional credentials on a server.

The main emergency demonstration pairs **A16 (Aleksandra)** as the card owner with **A14 (Ewa)** as the reader. A15 and A19 provide additional medical reader profiles. A17 demonstrates disabled sharing, while A12 demonstrates a public emergency contact with a separate medical-information scope. A02 can present a document QR, and A05 supplies the Large Family Card scenario.

The [Polish scenario catalogue](0107-avatar-catalog.pl.md) contains the earlier extended character stories and proposed multi-device scenarios. Those proposals should be distinguished from the currently assigned cards and fixtures documented here.

[Project documentation](0100-project.pl.md) · [Documentation map](0000-overview.md)
