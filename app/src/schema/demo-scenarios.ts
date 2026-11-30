import type { DemoPersonaId } from "./demo-personas.ts";
import type { AppLocale } from "./i18n.ts";

/** URL contains an allowlisted example id, never free text or medical data. */
export const ASSISTANT_SCENARIOS = [
  { id: "appHelp", personaId: "A04" },
  { id: "conversation", personaId: "A04" },
  { id: "settingsSearch", personaId: "A04" },
  { id: "theme", personaId: "A11" },
  { id: "language", personaId: "A18" },
  { id: "reminders", personaId: "A04" },
  { id: "newConversation", personaId: "A04" },
  { id: "pesel", personaId: "A04" },
  { id: "lostDocument", personaId: "A04" },
  { id: "scam", personaId: "A12" },
  { id: "collision", personaId: "A04" },
  { id: "railway", personaId: "A08" },
  { id: "crossing", personaId: "A08" },
  { id: "animal", personaId: "A09" },
  { id: "deadlines", personaId: "A09" },
  { id: "vehicle", personaId: "A04" },
  { id: "health", personaId: "A12" },
  { id: "privacy", personaId: "A12" },
  { id: "appearance", personaId: "A11" },
  { id: "search", personaId: "A04" },
] as const satisfies readonly { id: string; personaId: DemoPersonaId }[];
export type AssistantScenarioId = typeof ASSISTANT_SCENARIOS[number]["id"];
export function getAssistantScenario(value: unknown) {
  return ASSISTANT_SCENARIOS.find(scenario => scenario.id === value) ?? null;
}
export function assistantScenarioUrl(locale: AppLocale, id: AssistantScenarioId): string {
  const scenario = getAssistantScenario(id);
  if (!scenario) throw new Error("Unknown demo scenario");
  return `/${locale}/ai?persona=${scenario.personaId}&scenario=${scenario.id}`;
}

export const SOS_PARTICIPANTS = [
  { id: "patient", personaId: "A12", path: "/qr/document/medical" },
  { id: "doctor", personaId: "A14", path: "/qr/scan" },
  { id: "citizen", personaId: "A04", path: "/qr/scan" },
] as const satisfies readonly { id: string; personaId: DemoPersonaId; path: string }[];
export function sosParticipantUrl(locale: AppLocale, role: typeof SOS_PARTICIPANTS[number]["id"]): string {
  const participant = SOS_PARTICIPANTS.find(item => item.id === role);
  if (!participant) throw new Error("Unknown SOS participant");
  return `/${locale}${participant.path}?persona=${participant.personaId}`;
}
