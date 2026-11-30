import "server-only";
import { randomUUID } from "node:crypto";
import type { AssistantAction, AssistantLocale, AssistantPreferences, AssistantState } from "../../schema/assistant.ts";
import type { DemoPersonaId } from "../../schema/demo-personas.ts";
import { isInternalToolReply } from "./answer-gate.ts";
import type { AssistantAppContext } from "../../schema/assistant-context.ts";

export class AssistantError extends Error {
  status: number;
  constructor(code: string, status = 400) { super(code); this.status = status; }
}
export type PendingAction = { action: AssistantAction; result: Record<string, unknown> } & ({ source: "app"; toolUseId?: never } | { source?: "harness"; toolUseId: string });
export type Conversation = {
  id: string; personaId: DemoPersonaId; locale: AssistantLocale; updatedAt: number; busy: boolean; cancel?: () => void;
  state: AssistantState; pending: PendingAction | null; requests: Set<string>; statusRead: boolean; preferences: AssistantPreferences;
  declinedLanguages?: AssistantLocale[];
  seedMessages?: { role: "user" | "assistant"; text: string }[];
  appContext?: AssistantAppContext;
  interruptedQuestion?: string;
};
type Store = { conversations: Map<string, Conversation>; requests: Map<string, number[]>; active: number };
const globalStore = globalThis as typeof globalThis & { mobywatelAssistant?: Store };
const store: Store = globalStore.mobywatelAssistant ??= { conversations: new Map(), requests: new Map(), active: 0 };
export const SESSION_TTL_MS = 30 * 60_000;

export function getConversation(owner: string, personaId: DemoPersonaId, locale: AssistantLocale, namespace: string, contextId = "default"): Conversation {
  const now = Date.now();
  for (const [key, value] of store.conversations) if (!value.busy && now - value.updatedAt > SESSION_TTL_MS) store.conversations.delete(key);
  const key = `${namespace}:${owner}:${contextId}:${personaId}:${locale}`;
  let conversation = store.conversations.get(key);
  if (!conversation) {
    if (store.conversations.size >= 200) throw new AssistantError("capacity", 503);
    conversation = { id: randomUUID(), personaId, locale, updatedAt: now, busy: false,
      state: { messages: [], pending: null, receipts: [], failed: false }, pending: null, requests: new Set(),
      statusRead: false, preferences: { theme: "system", contrast: "normal" } };
    store.conversations.set(key, conversation);
  }
  conversation.updatedAt = now;
  return conversation;
}
export function publicState(conversation: Conversation): AssistantState {
  const state = structuredClone(conversation.state);
  state.messages = state.messages.filter(message => message.role !== "assistant" || message.choices || message.searchQuery || message.setting || message.emergencyContact || message.navigation || message.resumeQuestion || !isInternalToolReply(message.text));
  return state;
}
export function resetConversation(conversation: Conversation) {
  conversation.id = randomUUID(); conversation.pending = null; conversation.statusRead = false; conversation.requests.clear();
  conversation.state = { messages: [], pending: null, receipts: [], failed: false };
  conversation.declinedLanguages = []; conversation.seedMessages = undefined;
  conversation.appContext = undefined; conversation.interruptedQuestion = undefined;
}

/** Explicitly approved same-owner locale transfer; never overwrite an existing language conversation. */
export function continueConversationInLanguage(owner: string, namespace: string, source: Conversation) {
  const receipt = source.state.receipts.at(-1);
  if (!receipt?.accepted || !receipt.language || receipt.contextId || receipt.language === source.locale) return null;
  if (![...store.conversations].some(([key, conversation]) => conversation === source && key.startsWith(`${namespace}:${owner}:`))) throw new AssistantError("invalid_language_transfer", 403);
  const contextId = randomUUID(), target = getConversation(owner, source.personaId, receipt.language, namespace, contextId);
  receipt.contextId = contextId;
  target.state = publicState(source); target.state.pending = null; target.state.failed = false;
  target.preferences = { ...source.preferences }; target.declinedLanguages = [...(source.declinedLanguages ?? [])];
  target.appContext = source.appContext ? structuredClone(source.appContext) : undefined;
  target.interruptedQuestion = source.interruptedQuestion;
  const seed: NonNullable<Conversation["seedMessages"]> = [];
  for (const message of target.state.messages.filter(message => message.text).slice(-12)) {
    const previous = seed.at(-1), text = message.text.slice(0, 1500);
    if (previous?.role === message.role) previous.text += `\n${text}`; else seed.push({ role: message.role, text });
  }
  while (seed[0]?.role === "assistant") seed.shift();
  target.seedMessages = seed;
  return { contextId, conversation: target };
}
export function acquireTurn(conversation: Conversation, owner: string) {
  if (conversation.busy) throw new AssistantError("busy", 409);
  const now = Date.now();
  for (const [key, values] of store.requests) if (!values.some(time => now - time < 60_000)) store.requests.delete(key);
  const keys = ["global", `owner:${owner}`];
  const recent = keys.map(key => (store.requests.get(key) ?? []).filter(time => now - time < 60_000));
  if (recent[0].length >= 30 || recent[1].length >= 10) throw new AssistantError("rate_limit", 429);
  if (store.active >= 4) throw new AssistantError("capacity", 503);
  keys.forEach((key, index) => store.requests.set(key, [...recent[index], now]));
  conversation.busy = true; store.active++;
  return () => { conversation.busy = false; conversation.updatedAt = Date.now(); store.active--; };
}

/** Swap the record so a cancelled stream cannot write into the fresh session. */
export function replaceConversation(owner: string, personaId: DemoPersonaId, locale: AssistantLocale, namespace: string, contextId: string): Conversation {
  const key = `${namespace}:${owner}:${contextId}:${personaId}:${locale}`;
  store.conversations.get(key)?.cancel?.();
  store.conversations.delete(key);
  return getConversation(owner, personaId, locale, namespace, contextId);
}
