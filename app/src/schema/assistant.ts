import { DEMO_PERSONAS, type DemoPersonaId } from "./demo-personas.ts";
import type { PhoneMoreItem } from "./phone-more.ts";

export type AssistantLocale = "pl" | "en" | "de";
export type AssistantPreferences = { theme: "light" | "dark" | "system"; contrast: "normal" | "high" };
export type AssistantRequest = { personaId: DemoPersonaId; locale: AssistantLocale; requestId: string; contextId: string; preferences: AssistantPreferences } & (
  { message: string; confirmation?: never; reset?: never } |
  { confirmation: { operationId: string; accepted: boolean }; message?: never; reset?: never } |
  { reset: true; message?: never; confirmation?: never }
);
export type AssistantActionKind = "reservePesel" | "reserveDocument" | "preferences" | "reportDraft";
export type AssistantAction = { id: string; kind: AssistantActionKind; summary: string; expiresAt: number; preferences?: Partial<AssistantPreferences> };
export type AssistantReceipt = { id: string; kind: AssistantActionKind; accepted: boolean; summary?: string; preferences?: Partial<AssistantPreferences> };
export type AssistantMessage = { id: string; role: "user" | "assistant"; text: string; createdAt?: number; choices?: string[]; searchQuery?: string; setting?: PhoneMoreItem };
export type AssistantState = { messages: AssistantMessage[]; pending: AssistantAction | null; receipts: AssistantReceipt[]; resetRequested?: boolean; failed: boolean };
export type AssistantProgress = "collecting" | "answering";
export type AssistantEvent = { type: "delta"; id: string; text: string; createdAt?: number } | { type: "state"; state: AssistantState } | { type: "progress"; phase: AssistantProgress } | { type: "error"; code: string } | { type: "ping" };
export const EMPTY_ASSISTANT: AssistantState = { messages: [], pending: null, receipts: [], failed: false };

export function assistantPersona(value: unknown): DemoPersonaId | null {
  return DEMO_PERSONAS.find(person => person.id === value)?.id ?? null;
}
export function assistantLocale(value: unknown): AssistantLocale | null {
  return value === "pl" || value === "en" || value === "de" ? value : null;
}
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
export function parseAssistantRequest(value: unknown): AssistantRequest | null {
  if (!isRecord(value) || Object.keys(value).some(key => !["personaId", "locale", "requestId", "contextId", "preferences", "message", "confirmation", "reset"].includes(key))) return null;
  if (!assistantPersona(value.personaId) || !assistantLocale(value.locale) || typeof value.requestId !== "string" || !/^[a-f0-9-]{36}$/i.test(value.requestId) ||
    typeof value.contextId !== "string" || !/^[a-f0-9-]{36}$/i.test(value.contextId)) return null;
  const preferences = value.preferences;
  if (!isRecord(preferences) || Object.keys(preferences).some(key => key !== "theme" && key !== "contrast") ||
    !["light", "dark", "system"].includes(String(preferences.theme)) || !["normal", "high"].includes(String(preferences.contrast))) return null;
  if (["message", "confirmation", "reset"].filter(key => Object.hasOwn(value, key)).length !== 1) return null;
  if (Object.hasOwn(value, "message") && (typeof value.message !== "string" || !value.message.trim() || value.message.length > 2000)) return null;
  if (Object.hasOwn(value, "reset") && value.reset !== true) return null;
  if (Object.hasOwn(value, "confirmation") && (!isRecord(value.confirmation) ||
    Object.keys(value.confirmation).sort().join(",") !== "accepted,operationId" || typeof value.confirmation.accepted !== "boolean" ||
    typeof value.confirmation.operationId !== "string" || !/^[a-f0-9-]{36}$/i.test(value.confirmation.operationId))) return null;
  return value as AssistantRequest;
}

/** Conservative, local hint; available even before the model or network responds. */
export function needsSafetyNotice(text: string): boolean {
  return /torach|torowisk|przejazd|rogatk|szlaban|wypad|stłuczk|rann|krwaw|nieprzytom|zagroż|utkn|track|crossing|injur|accident|unfall|bahnübergang|bewusstlos/i.test(text);
}
