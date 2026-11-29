import type { DemoPersona } from "./demo-personas.ts";

export type CommunicationView = "inbox" | "notifications";
export const COMMUNICATION_IDS = {
  inbox: ["welcome", "documents", "security"],
  notifications: ["identity", "health", "safety"],
} as const;
export type CommunicationItemId = typeof COMMUNICATION_IDS[CommunicationView][number];

export function isCommunicationItem(view: CommunicationView, value: unknown): value is CommunicationItemId {
  return typeof value === "string" && COMMUNICATION_IDS[view].some(id => id === value);
}

/** Fixed fictional records; no messages are fetched from an official service. */
export function getCommunications(view: CommunicationView, persona: DemoPersona) {
  return COMMUNICATION_IDS[view].filter(id => id !== "health" || persona.documents.some(kind => kind === "medical"))
    .map(id => ({ id, date: id === "security" || id === "safety" ? "2026-11-26T10:00:00" : "2026-11-28T09:00:00" }));
}
