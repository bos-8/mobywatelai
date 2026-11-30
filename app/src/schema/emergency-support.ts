import pl from "../i18n/pl/emergency.json" with { type: "json" };
import en from "../i18n/en/emergency.json" with { type: "json" };
import de from "../i18n/de/emergency.json" with { type: "json" };
import { DEFAULT_LOCALE, isAppLocale } from "./i18n.ts";
import { DEMO_PERSONAS } from "./demo-personas.ts";
import { getEmergencyCard, getPublicCaregiverNote } from "./emergency-cards.ts";

const copies = { pl, en, de };
/** Public requests receive only the opted-in note; message drafts remain in the medical scope. */
export function getEmergencySupport(personaId: unknown, locale: unknown, publicOnly = false) {
  const person = DEMO_PERSONAS.find(person => person.id === personaId), card = getEmergencyCard(personaId);
  const copy = copies[isAppLocale(locale) ? locale : DEFAULT_LOCALE];
  const note = publicOnly ? getPublicCaregiverNote(personaId) : card?.caregiverNote;
  const key = card?.emergencyMessage;
  const message = !publicOnly && person && key && card?.contact?.phone && Object.hasOwn(copy.messages, key)
    ? Object.freeze({ text: copy.messages[key as keyof typeof copy.messages].replaceAll("{name}", person.name),
      recipientName: card.contact.name, recipientPhone: card.contact.phone }) : null;
  return Object.freeze({ message, note: note ? Object.freeze({ author: note.author, relationship: note.relationship, text: copy.notes[note.key],
    public: card?.caregiverNote?.visibility === "public" }) : null });
}
