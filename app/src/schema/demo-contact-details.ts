import { DEMO_PERSONAS, type DemoPersonaId } from "./demo-personas.ts";

export type DemoContactDetails = Readonly<{ email: string; phone: string | null }>;
const withPhone = new Set<DemoPersonaId>(["A02", "A03", "A04", "A05", "A06", "A08", "A09", "A11", "A12", "A13", "A14", "A15", "A16", "A19"]);
// Reserved example domain and deliberately non-routable numbers; not live contact channels.
const records: Readonly<Record<string, DemoContactDetails>> = Object.freeze(Object.fromEntries(DEMO_PERSONAS.map(person => {
  const slug = person.name.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ł", "l").replace(/[^a-z0-9]+/g, ".");
  return [person.id, Object.freeze({ email: `${person.id.toLowerCase()}.${slug}@example.test`,
    phone: withPhone.has(person.id) ? `+48 000 100 ${person.id.slice(1).padStart(3, "0")}` : null })];
})));
export function getDemoContactDetails(personaId: unknown): DemoContactDetails | null {
  return typeof personaId === "string" && Object.hasOwn(records, personaId) ? records[personaId] : null;
}
const senders = Object.freeze({ welcome: "kontakt@example.test", documents: "dokumenty@example.test", security: "ochrona@example.test" });
export function getDemoMailEnvelope(personaId: unknown, itemId: unknown) {
  const contact = getDemoContactDetails(personaId);
  if (!contact || typeof itemId !== "string" || !Object.hasOwn(senders, itemId)) return null;
  return Object.freeze({ from: senders[itemId as keyof typeof senders], to: contact.email });
}
