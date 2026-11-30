import "server-only";
import pl from "../../i18n/pl/home.json" with { type: "json" };
import en from "../../i18n/en/home.json" with { type: "json" };
import de from "../../i18n/de/home.json" with { type: "json" };
import { randomUUID } from "node:crypto";
import { needsSafetyNotice, type AssistantLocale } from "../../schema/assistant.ts";
import type { Conversation } from "./store.ts";

export const READABILITY_COPY = { pl: pl.home.phone.chat.readability, en: en.home.phone.chat.readability, de: de.home.phone.chat.readability } satisfies Record<AssistantLocale, Record<string, string>>;

/** A narrow UI-help intent; health emergencies, how-to questions and refusals stay in their existing flows. */
export function isReadabilityRequest(text: string): boolean {
  const value = text.normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ł", "l").toLowerCase().trim();
  if (needsSafetyNotice(text) || /nagle|sudden|plotzlich|utrata wzroku|stracil[ae]m wzrok|bol.{0,15}ok|eye pain|augenschmerz/.test(value)) return false;
  if (/^(jak |gdzie |how |where |wie |wo )/.test(value) || /nie (chce|zwiekszaj|wlaczaj|zmieniaj).{0,35}kontrast|(?:do not|don't).{0,25}contrast|kein.{0,20}kontrast/.test(value)) return false;
  return /^(?:(?:hej|czesc|dzien dobry)[,!\s]+)?(?:nie widze|slabo widze|nie moge (?:odczytac|przeczytac)|trudno mi (?:odczytac|przeczytac)).{0,100}(?:tekst|napis|liter)/.test(value)
    || /^(?:tekst|napisy|litery).{0,70}(?:nieczytel|niewyraz|blade|zlewaja|zlewa)/.test(value)
    || /^i (?:can't|cannot|can not|struggle to) (?:see|read).{0,80}(?:text|letters|labels|app)/.test(value)
    || /^(?:the text is (?:hard to read|too faint|unreadable)|ich kann.{0,40}(?:text|schrift).{0,30}(?:nicht|kaum) (?:lesen|erkennen)|(?:der text|die schrift) ist (?:unleserlich|schwer lesbar))/.test(value)
    || /^(?:tak[,!\s]+)?(?:zwieksz|podnies).{0,35}kontrast/.test(value)
    || /^(?:tak[,!\s]+)?(?:wlacz|ustaw).{0,35}(?:wysoki kontrast|kontrast wysoki)/.test(value)
    || /^(?:yes[,!\s]+)?(?:enable|turn on|increase).{0,25}(?:high )?contrast/.test(value)
    || /^(?:ja[,!\s]+)?(?:aktiviere|erhohe|schalte).{0,30}(?:hohen )?kontrast/.test(value);
}

export function proposeReadableContrast(conversation: Conversation, promptLocale = conversation.locale) {
  const copy = READABILITY_COPY[promptLocale];
  if (conversation.preferences.contrast === "high") {
    conversation.state.messages.push({ id: randomUUID(), role: "assistant", createdAt: Date.now(), text: copy.already, setting: "appearance" }); return;
  }
  const action = { id: randomUUID(), kind: "preferences" as const, summary: "", prompt: "readability" as const, promptLocale,
    promptCopy: { question: copy.question, yes: copy.yes, no: copy.no }, expiresAt: Date.now() + 5 * 60_000, preferences: { contrast: "high" as const } };
  // Local app action: no invented Harness toolUseId or model-produced arguments.
  conversation.pending = { source: "app", action, result: { operation: "preferences" } };
  conversation.state.pending = action;
  conversation.state.messages.push({ id: randomUUID(), role: "assistant", createdAt: Date.now(), text: copy.question });
}
