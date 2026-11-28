import type { DemoPersonaId } from "./demo-personas";

// Entirely fictional, read-only fixtures. Never use this client-side policy for real medical data.
export const EMERGENCY_CARDS = {
  A16: {
    sharingEnabled: true,
    conditions: ["epilepsy"],
    medications: ["lamotrigine"],
    bloodGroup: "0 Rh+",
    contact: { name: "Joanna Zając", relationship: "sister", reference: "ICE-A16" },
  },
  A17: {
    sharingEnabled: false,
    conditions: ["diabetes"],
    medications: ["insulin"],
    bloodGroup: null,
    contact: { name: "Maria Pawlak", relationship: "wife", reference: "ICE-A17" },
  },
} as const;

export function getEmergencyCard(id: DemoPersonaId) {
  return id === "A16" || id === "A17" ? EMERGENCY_CARDS[id] : null;
}

export function canReadEmergencyCard(reader: DemoPersonaId, subject: DemoPersonaId): boolean {
  return Boolean(getEmergencyCard(subject)?.sharingEnabled) && (reader === subject || reader === "A14" || reader === "A15");
}
