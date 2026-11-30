import "server-only";
import { randomUUID } from "node:crypto";
import pl from "../../i18n/pl/home.json" with { type: "json" };
import en from "../../i18n/en/home.json" with { type: "json" };
import de from "../../i18n/de/home.json" with { type: "json" };
import type { Conversation } from "./store.ts";
import { getCitizenContext } from "./citizen-context.ts";
import { detectMessageLanguage } from "./preference-proposals.ts";

/** Communication guidance: Alzheimer's Society; sudden confusion: NHS/pacjent.gov.pl. Never infer a live position or safety. */
export function respondToDisorientation(conversation: Conversation, text: string) {
  const value = text.normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ł", "l").toLowerCase();
  if (!/gdzie (?:ja )?jestem|gdzie sie (?:teraz )?znajduje|nie wiem gdzie|zgubil[ae]m sie|where am i|i am lost|i'm lost|wo bin ich|habe mich verlaufen/.test(value) ||
    /w aplikacji|w menu|na ekranie|in the app|which screen|in der app/.test(value)) return false;
  const context = getCitizenContext(conversation.personaId, conversation.locale);
  if (!context?.healthCard?.conditions?.includes("dementia")) return false;
  const locale = detectMessageLanguage(text) ?? conversation.locale, copy = ({ pl, en, de })[locale].home.phone.chat.disorientation;
  const contact = context.healthCard.contact;
  const acute = /nagle|sudden|plotzlich|uraz|wypad|accident|unfall|krwaw|bleed|rann|injur|zagroz|danger/.test(value);
  const address = locale === "pl" && context.healthCard.caregiverNote?.key === "irenaCommunication" ? "Pani Ireno, " : "";
  const message = acute ? copy.urgent : contact ? copy.contact.replaceAll("{name}", contact.name).replaceAll("{phone}", contact.phone ?? copy.noPhone) : copy.missingContact;
  conversation.state.messages.push({ id: randomUUID(), role: "assistant", createdAt: Date.now(), text: address + message, urgent: acute,
    ...(contact ? { emergencyContact: { name: contact.name, phone: contact.phone } } : {}) });
  return true;
}
