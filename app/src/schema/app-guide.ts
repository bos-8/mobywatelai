import { PHONE_MORE_ITEMS, type PhoneMoreItem } from "./phone-more.ts";
import { SERVICE_IDS, type ServiceId } from "./services.ts";
import { getServiceGuide } from "./service-guides.ts";

const settingSteps: Record<PhoneMoreItem, readonly string[]> = {
  appearance: ["Open Więcej → Wygląd.", "Choose light, dark or system in Motyw. Choose normal or high in Kontrast.", "The existing app preference is applied immediately and remembered in the browser. No chat confirmation is needed for your direct selection."],
  language: ["Open Więcej → Język aplikacji.", "Select Polski, English or Deutsch. The current profile and setting URL are preserved."],
  notifications: ["Open Więcej → Powiadomienia.", "Open the in-app notification list or message inbox using its button.", "The notification list also shows due ePrzypomnienia configured in Kalendarz spraw. These are checked when the app is open, not system push notifications."],
  contact: ["Open Więcej → Dane kontaktowe to inspect the selected profile and available contact data.", "Missing information is displayed as unavailable; editing is not connected."],
  residence: ["Open Więcej → Dane zameldowania.", "The profile city is known; a registered address is not available. Do not treat the city as an official registered address."],
  passport: ["Open Więcej → Dane paszportu.", "No passport record is configured. Missing data does not mean that the person has no passport."],
  password: ["Open Więcej → Zmień hasło.", "There is no configured account password or password-change service. Do not request a real password or claim to change it."],
  biometrics: ["Open Więcej → Logowanie biometryczne.", "Biometric authentication is not configured. The simulated phone lock is not a real fingerprint check."],
  certificates: ["Open Więcej → Wydane certyfikaty.", "No personal certificates have been issued in this app. The page does not issue or revoke certificates."],
  activity: ["Open Więcej → Historia aktywności.", "No persistent account activity log is connected. Chat lives only in temporary session memory."],
  about: ["Open Więcej → O aplikacji to read the application scope and assistant/model information."],
  support: ["Open Więcej → Pomoc techniczna.", "You can go to the assistant for app instructions. No support ticket or external delivery is created."],
  rating: ["Open Więcej → Oceń aplikację.", "The app is not connected to an app-store rating service; no rating is submitted."],
  idea: ["Open Więcej → Zgłoś pomysł.", "There is no connected idea submission service; no message is sent."],
  deactivate: ["Open Więcej → Dezaktywacja aplikacji.", "There is no real account or connected account-deletion service. No profile, document or registry data can be deleted here."],
};

/** Steps refer only to implemented views; no invented registry integrations. */
const generalGuides = {
  services: { path: "/services", steps: ["Open Usługi in the bottom menu.", "Choose a service to read its description, preparation and steps.", "Related document buttons use assigned profile data; real appointments, applications and payments are completed in the official institution's system."] },
  qr: { path: "/qr", steps: ["Open Kod QR in the bottom menu.", "Choose scan or manual code entry. Show your own code in the scanner view.", "For a medical QR, select the health card. Emergency notification is also available on the simulated lock screen."] },
  documents: { path: "/", steps: ["Open Dokumenty.", "Tap an assigned card to see its data and validity.", "Use the upper-right corner on a card supporting QR to show that document's code."] },
  calendar: { path: "/calendar", steps: ["Open Kalendarz spraw below the document cards or in Sprawy do załatwienia.", "Choose a month or date, or Najbliższy termin. A04 has monthly ZUS and PIT settlement deadlines; other profiles are not assigned these obligations.", "Use Ustaw przypomnienie on a future affair, select days before and the Polish time, then save. Add a custom affair with a due date and optional monthly repetition using Dodaj własną sprawę.", "ePrzypomnienia are remembered in this browser per profile and appear under the bell when the app is open. Marking one as read hides that occurrence only. The assistant cannot create or read these local preferences, confirm a payment, or send system push notifications.", "The existing document/vehicle preview in Sprawy do załatwienia can still open Google Calendar; saving there is a separate user action."] },
  assistant: { path: "/ai", steps: ["Open AI in the bottom menu.", "Ask a question or type szukam / szukaj to display matching app services.", "Review any proposed action and accept or cancel its confirmation card."] },
  privacy: { path: "/qr", steps: ["A medical scan uses the selected demo reader's role.", "Only configured medical demo roles and the owner can view a shared health card.", "A public ICE contact is visible to other readers only when the persona explicitly enables it.", "Roles and records are fictional fixtures, not verified medical credentials or a production authorization system."] },
} as const;
export type AppGuideTopic = keyof typeof generalGuides | PhoneMoreItem | ServiceId;
type AppGuide = { path: string; steps: readonly string[] };
export const APP_GUIDES: Readonly<Record<AppGuideTopic, AppGuide>> = Object.freeze({ ...generalGuides,
  ...Object.fromEntries(PHONE_MORE_ITEMS.map(item => [item, { path: `/more/${item}`, steps: settingSteps[item] }])) as Record<PhoneMoreItem, AppGuide>,
  ...Object.fromEntries(SERVICE_IDS.map(service => [service, { path: `/services/${service}`, steps: getServiceGuide("en", service)!.steps }])) as Record<ServiceId, AppGuide>,
});
