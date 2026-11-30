import "server-only";
import { randomUUID } from "node:crypto";
import pl from "../../i18n/pl/home.json" with { type: "json" };
import en from "../../i18n/en/home.json" with { type: "json" };
import de from "../../i18n/de/home.json" with { type: "json" };
import type { AssistantAction, AssistantLocale } from "../../schema/assistant.ts";
import type { Conversation } from "./store.ts";
import { needsSafetyNotice } from "../../schema/assistant.ts";

const copies = { pl, en, de };
const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ł", "l").toLowerCase().trim();
const languageWords = {
  pl: new Set("czy jak gdzie jestem jest jestem nie moje moj mam chce prosze pomoc mozesz aplikacji zrobic ustaw zmien dowod peselowi zastrzec jezyk dlaczego kiedy mnie ciemno jasno widze".split(" ")),
  en: new Set("hello please could would can you your help how where what why when am lost want need my the this that with change switch language app document reserve protect identity dark bright cannot thanks".split(" ")),
  de: new Set("hallo bitte konnen konntest mochte hilfe ich mein meine meinen mir mich wie wo was warum wann ist sind nicht die der das und sprache andern app ausweis dunkel hell danke".split(" ")),
};
/** Conservative supported-language hint; short/ambiguous text and translation examples do not change locale. */
export function detectMessageLanguage(text: string): AssistantLocale | null {
  const value = normalize(text);
  if (/\b(?:przetlumacz|translate|ubersetze|cytat|quote|beispiel)\b/.test(value) || /["„“«»]/.test(value)) return null;
  const tokens = [...new Set(value.match(/\p{L}+/gu) ?? [])];
  if (tokens.length < 3) return null;
  const scores = (Object.keys(languageWords) as AssistantLocale[]).map(locale => ({ locale, score: tokens.filter(word => languageWords[locale].has(word)).length })).sort((a, b) => b.score - a.score);
  return scores[0].score >= 2 && scores[0].score >= scores[1].score + 2 ? scores[0].locale : null;
}
export function explicitLanguageRequest(text: string): AssistantLocale | null {
  const value = normalize(text);
  if (!/^(?:prosze |please |bitte )?(?:zmien|przelacz|ustaw|change|switch|set|wechsle|andere|stelle)\b/.test(value) || !/jezyk|language|sprache/.test(value)) return null;
  if (/polski|polish|polnisch/.test(value)) return "pl";
  if (/angielski|english|englisch/.test(value)) return "en";
  if (/niemiecki|german|deutsch/.test(value)) return "de";
  return null;
}
export function requestedTheme(text: string): "light" | "dark" | null {
  const value = normalize(text);
  if (needsSafetyNotice(text) || /^(jak |how |wie )|nie zmieniaj|nie chce|do not|don't|nicht andern|pokoj|pokoju|outside|room|zimmer|na dworze/.test(value)) return null;
  const appContext = /aplikac|ekran|motyw|tlo|app|screen|theme|design|bildschirm|hintergrund/.test(value);
  if (/za ciemn|zbyt ciemn|too dark|zu dunkel/.test(value) && (appContext || /^(?:jest |tutaj jest |it is |es ist )?(?:za ciemno|zbyt ciemno|too dark|zu dunkel)[.!?]*$/.test(value))) return "light";
  if (/za jasn|zbyt jasn|razi.{0,15}oczy|too bright|zu hell|blendet/.test(value) && (appContext || /^(?:jest |tutaj jest |it is |es ist )?(?:za jasno|zbyt jasno|too bright|zu hell)[.!?]*$/.test(value))) return "dark";
  return null;
}
export function proposalCopy(action: AssistantAction, locale: AssistantLocale) {
  const copy = copies[action.promptLocale ?? locale].home.phone.chat.preferenceProposals;
  const target = action.language ? ({ pl: "Polski", en: "English", de: "Deutsch" })[action.language] : "";
  const item = action.prompt === "language" ? copy.language : action.preferences?.theme === "dark" ? copy.dark : copy.light;
  return { ...item, question: item.question.replaceAll("{language}", target), confirmed: item.confirmed.replaceAll("{language}", target), yes: copy.yes, no: copy.no, cancelled: copy.cancelled, expired: copy.expired };
}
export function prepareUiProposal(conversation: Conversation, change: { language?: AssistantLocale; theme?: "light" | "dark" }, promptLocale = conversation.locale): AssistantAction {
  const action: AssistantAction = { id: randomUUID(), kind: "preferences", summary: "", expiresAt: Date.now() + 5 * 60_000,
    prompt: change.language ? "language" : "theme", promptLocale,
    ...(change.language ? { language: change.language } : { preferences: { theme: change.theme! } }) };
  const copy = proposalCopy(action, conversation.locale);
  action.promptCopy = { question: copy.question, yes: copy.yes, no: copy.no };
  return action;
}
export function proposeUiPreference(conversation: Conversation, change: { language?: AssistantLocale; theme?: "light" | "dark" }, promptLocale = conversation.locale) {
  const action = prepareUiProposal(conversation, change, promptLocale), copy = proposalCopy(action, conversation.locale);
  if (change.language === conversation.locale || change.theme && change.theme === conversation.preferences.theme) {
    conversation.state.messages.push({ id: randomUUID(), role: "assistant", createdAt: Date.now(), text: copy.already, setting: change.language ? "language" : "appearance" }); return;
  }
  conversation.pending = { source: "app", action, result: { operation: change.language ? "language_preference" : "preferences" } };
  conversation.state.pending = action;
  conversation.state.messages.push({ id: randomUUID(), role: "assistant", createdAt: Date.now(), text: copy.question });
}
