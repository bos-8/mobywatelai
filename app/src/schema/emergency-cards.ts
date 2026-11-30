import type { DemoPersonaId } from "./demo-personas.ts";

export type HealthCondition = "epilepsy" | "diabetes" | "hypertension" | "hypothyroidism" | "dementia";
export type HealthMedication = "lamotrigine" | "insulin" | "amlodipine" | "levothyroxine" | "metformin";
export type HealthAllergy = "pollen" | "penicillin" | "latex";
export type ContactRelationship = "mother" | "father" | "partner" | "daughter" | "brother" | "sister" | "wife";
export type EmergencyContact = Readonly<{ name: string; relationship: ContactRelationship; reference: string; phone: string | null }>;
export type CaregiverNote = Readonly<{ author: string; relationship: ContactRelationship; key: "irenaCommunication" | "askBeforeHelping" | "aleksandraCommunication"; visibility: "public" | "medical" }>;
export type EmergencyCard = Readonly<{
  sharingEnabled: boolean;
  publicContactEnabled: boolean;
  // null means not entered; [] means the owner explicitly reported no items.
  conditions: readonly HealthCondition[] | null;
  medications: readonly HealthMedication[] | null;
  allergies: readonly HealthAllergy[] | null;
  bloodGroup: string | null;
  contact: EmergencyContact | null;
  emergencyMessage: DemoPersonaId | null;
  caregiverNote: CaregiverNote | null;
}>;
export type MissingHealthField = "conditions" | "medications" | "allergies" | "bloodGroup" | "contact" | "contactPhone";

const contact = (id: DemoPersonaId, name: string, relationship: ContactRelationship, withPhone = true): EmergencyContact => ({
  name, relationship, reference: `ICE-${id}`,
  // Deliberately non-routable fictional numbers; no real calling integration.
  phone: withPhone ? `+48 000 000 ${id.slice(1).padStart(3, "0")}` : null,
});
const card = ({ publicContactEnabled = false, emergencyMessage = null, caregiverNote = null, ...data }: Omit<EmergencyCard, "publicContactEnabled" | "emergencyMessage" | "caregiverNote"> & Partial<Pick<EmergencyCard, "publicContactEnabled" | "emergencyMessage" | "caregiverNote">>): EmergencyCard => Object.freeze({
  ...data, publicContactEnabled, emergencyMessage, caregiverNote: caregiverNote && Object.freeze({ ...caregiverNote }),
  conditions: data.conditions && Object.freeze([...data.conditions]),
  medications: data.medications && Object.freeze([...data.medications]),
  allergies: data.allergies && Object.freeze([...data.allergies]),
  contact: data.contact && Object.freeze({ ...data.contact }),
});

// Entirely fictional, read-only fixtures. Never use this client-side policy for real medical data.
export const EMERGENCY_CARDS = Object.freeze({
  A01: card({ emergencyMessage: "A01", sharingEnabled: true, conditions: [], medications: [], allergies: ["pollen"], bloodGroup: "A Rh+", contact: contact("A01", "Anna Zielińska", "mother") }),
  A03: card({ emergencyMessage: "A03", sharingEnabled: true, conditions: [], medications: [], allergies: [], bloodGroup: "B Rh+", contact: contact("A03", "Piotr Wiśniewski", "father") }),
  A04: card({ sharingEnabled: true, conditions: null, medications: null, allergies: null, bloodGroup: null, contact: null }),
  A05: card({ emergencyMessage: "A05", sharingEnabled: true, conditions: ["hypothyroidism"], medications: ["levothyroxine"], allergies: [], bloodGroup: "0 Rh-", contact: contact("A05", "Michał Zieliński", "partner") }),
  A07: card({ sharingEnabled: true, conditions: [], medications: null, allergies: ["penicillin"], bloodGroup: null, contact: null }),
  A08: card({ emergencyMessage: "A08", sharingEnabled: true, conditions: [], medications: [], allergies: [], bloodGroup: "A Rh-", contact: contact("A08", "Monika Dąbrowska", "wife") }),
  A09: card({ sharingEnabled: true, conditions: ["hypertension"], medications: ["amlodipine"], allergies: [], bloodGroup: null, contact: null }),
  A10: card({ sharingEnabled: true, conditions: ["hypertension"], medications: null, allergies: null, bloodGroup: null, contact: contact("A10", "Agnieszka Woźniak", "daughter", false) }),
  A11: card({ emergencyMessage: "A11", sharingEnabled: true, conditions: ["diabetes"], medications: ["metformin"], allergies: [], bloodGroup: "B Rh+", contact: contact("A11", "Katarzyna Mazur", "daughter") }),
  A12: card({ emergencyMessage: "A12", caregiverNote: { author: "Magdalena Krawczyk", relationship: "daughter", key: "irenaCommunication", visibility: "public" }, sharingEnabled: true, publicContactEnabled: true, conditions: ["dementia"], medications: null, allergies: [], bloodGroup: "A Rh+", contact: contact("A12", "Magdalena Krawczyk", "daughter") }),
  A13: card({ emergencyMessage: "A13", caregiverNote: { author: "Michał Kaczmarek", relationship: "brother", key: "askBeforeHelping", visibility: "medical" }, sharingEnabled: true, conditions: [], medications: [], allergies: ["latex"], bloodGroup: null, contact: contact("A13", "Michał Kaczmarek", "brother") }),
  A14: card({ emergencyMessage: "A14", sharingEnabled: true, conditions: [], medications: [], allergies: [], bloodGroup: "AB Rh+", contact: contact("A14", "Jan Piotrowski", "father") }),
  A16: card({ emergencyMessage: "A16", caregiverNote: { author: "Joanna Zając", relationship: "sister", key: "aleksandraCommunication", visibility: "medical" }, sharingEnabled: true, conditions: ["epilepsy"], medications: ["lamotrigine"], allergies: [], bloodGroup: "0 Rh+", contact: contact("A16", "Joanna Zając", "sister") }),
  A17: card({ sharingEnabled: false, conditions: ["diabetes"], medications: ["insulin"], allergies: null, bloodGroup: null, contact: contact("A17", "Maria Pawlak", "wife", false) }),
  A19: card({ emergencyMessage: "A19", sharingEnabled: true, conditions: [], medications: [], allergies: [], bloodGroup: "A Rh+", contact: contact("A19", "Adam Sokołowski", "partner") }),
});

export function getEmergencyCard(id: unknown): EmergencyCard | null {
  return typeof id === "string" && Object.hasOwn(EMERGENCY_CARDS, id) ? EMERGENCY_CARDS[id as keyof typeof EMERGENCY_CARDS] : null;
}

export function getMissingHealthFields(card: EmergencyCard | null): MissingHealthField[] {
  if (!card) return [];
  const missing: MissingHealthField[] = [];
  for (const field of ["conditions", "medications", "allergies", "bloodGroup", "contact"] as const) if (card[field] === null) missing.push(field);
  if (card.contact && !card.contact.phone) missing.push("contactPhone");
  return missing;
}

export function canReadEmergencyCard(reader: unknown, subject: unknown): boolean {
  return Boolean(getEmergencyCard(subject)?.sharingEnabled) && (reader === subject || reader === "A14" || reader === "A15" || reader === "A19");
}

/** Explicitly public contact projection; never return conditions, drugs or blood group here. */
export function getPublicEmergencyContact(subject: unknown): Readonly<{ name: string; relationship: ContactRelationship; phone: string }> | null {
  const card = getEmergencyCard(subject);
  if (!card?.publicContactEnabled || !card.contact?.phone) return null;
  const { name, relationship, phone } = card.contact;
  return Object.freeze({ name, relationship, phone });
}

/** Separately opted-in communication preferences; never the medical card or outgoing message. */
export function getPublicCaregiverNote(subject: unknown): Pick<CaregiverNote, "author" | "relationship" | "key"> | null {
  const note = getEmergencyCard(subject)?.caregiverNote;
  if (!getPublicEmergencyContact(subject) || note?.visibility !== "public") return null;
  const { author, relationship, key } = note;
  return Object.freeze({ author, relationship, key });
}
