import "server-only";
import { randomUUID } from "node:crypto";
import { isRecord, type AssistantActionKind, type AssistantPreferences } from "../../schema/assistant.ts";
import { DEMO_REFERENCE_DATE, getDemoPersona } from "../../schema/demo-personas.ts";
import { getDemoIdentityDocument, getDocumentValidity } from "../../schema/demo-documents.ts";
import { getDemoDocumentValidity } from "../../schema/document-validity.ts";
import { getDemoDocumentDetails } from "../../schema/demo-document-details.ts";
import { PESEL_RESERVATIONS } from "../../schema/demo-citizen-check.ts";
import { getEmergencyCard, getMissingHealthFields } from "../../schema/emergency-cards.ts";
import { getEmergencySupport } from "../../schema/emergency-support.ts";
import { getCalendarTasks } from "../../schema/calendar-tasks.ts";
import { getDemoVehicle } from "../../schema/demo-vehicles.ts";
import { getDemoDriverPoints, DRIVER_POINTS_RULES } from "../../schema/demo-driver-points.ts";
import { APP_GUIDES, type AppGuideTopic } from "../../schema/app-guide.ts";
import { isServiceId } from "../../schema/services.ts";
import { getServiceGuide, serviceSource } from "../../schema/service-guides.ts";
import { getDemoDocumentHolder } from "../../schema/demo-document-holders.ts";
import { isPhoneMoreItem, PHONE_MORE_ITEMS, type PhoneMoreItem } from "../../schema/phone-more.ts";
import { AssistantError, type Conversation, type PendingAction } from "./store.ts";
import { prepareUiProposal, explicitLanguageRequest } from "./preference-proposals.ts";
import { assistantLocale } from "../../schema/assistant.ts";
import { getAppContext } from "./app-context.ts";
import { prepareAssistantReminder, reminderEntries } from "../../schema/assistant-reminders.ts";
import { EMPTY_REMINDERS } from "../../schema/reminder-calendar.ts";
import pl from "../../i18n/pl/home.json" with { type: "json" };
import en from "../../i18n/en/home.json" with { type: "json" };
import de from "../../i18n/de/home.json" with { type: "json" };

export type ToolCall = { name: string; id: string; input: unknown };
export type ToolOutcome = { result: Record<string, unknown>; pending?: PendingAction };
const reportCategories = ["crossing_fault", "road_hazard", "environment", "fraud", "collision", "animal", "letter"];
function settingLink(conversation: Conversation, setting: PhoneMoreItem) {
  conversation.state.messages.push({ id: randomUUID(), role: "assistant", text: "", createdAt: Date.now(), setting });
}
function proposal(conversation: Conversation, call: ToolCall, kind: AssistantActionKind, summary: string,
  result: Record<string, unknown>, preferences?: Partial<AssistantPreferences>): ToolOutcome {
  const action = { id: randomUUID(), kind, summary, expiresAt: Date.now() + 5 * 60_000, ...(preferences ? { preferences } : {}) };
  const pending = { action, toolUseId: call.id, result };
  conversation.pending = pending; conversation.state.pending = action;
  return { result: { status: "awaiting_ui_confirmation" }, pending };
}
export function executeTool(conversation: Conversation, call: ToolCall): ToolOutcome {
  const args = call.input;
  if (!isRecord(args)) return { result: { error: "invalid_tool_arguments" } };
  const persona = getDemoPersona(conversation.personaId);
  const status = PESEL_RESERVATIONS[persona.id];
  const noArgs = ["read_pesel_reservation_status", "prepare_pesel_reservation", "read_my_documents", "read_citizen_check", "read_health_card", "prepare_document_restriction", "read_calendar_deadlines", "read_driver_documents", "read_emergency_access", "read_app_settings", "read_app_context"];
  if (noArgs.includes(call.name) && Object.keys(args).length) return { result: { error: "unexpected_tool_arguments" } };
  switch (call.name) {
    case "read_app_context": return { result: getAppContext(conversation) };
    case "show_context_action": {
      if (Object.keys(args).join(",") !== "target" || !["source", "calendar", "healthCompletion"].includes(String(args.target))) return { result: { error: "invalid_context_target" } };
      const context = getAppContext(conversation), copy = ({ pl, en, de })[conversation.locale].home.phone.chat.context;
      const path = args.target === "calendar" ? "/calendar" : args.target === "healthCompletion" ? context.healthCompletion.path : context.sourceScreen?.path;
      if (path === undefined || path === null || path === "/ai") return { result: { error: "context_target_unavailable" } };
      if (args.target === "healthCompletion" && !context.healthCompletion.missingFields.length) return { result: { error: "health_card_already_complete" } };
      conversation.state.messages.push({ id: randomUUID(), role: "assistant", text: "", createdAt: Date.now(), navigation: { path,
        label: args.target === "calendar" ? copy.openCalendar : args.target === "healthCompletion" ? copy.openHealthCompletion : copy.openSource,
        ...(args.target === "healthCompletion" ? { focus: "healthCompletion" as const } : {}) } });
      return { result: { status: "context_link_displayed", path, opensAutomatically: false, medicalEditingSupported: false } };
    }
    case "prepare_reminder": {
      if (conversation.pending) return { result: { error: "confirmation_pending" } };
      const id = randomUUID(), settings = conversation.appContext?.reminders ?? EMPTY_REMINDERS;
      const reminder = prepareAssistantReminder(persona.id, args, settings, id);
      if (!reminder) return { result: { error: "invalid_or_unavailable_reminder", referenceDate: new Date().toISOString(), scope: "own_calendar_only" } };
      const phone = ({ pl, en, de })[conversation.locale].home.phone, copy = phone.chat.context;
      const entry = reminderEntries(persona.id, settings, Date.now()).find(entry => entry.id === reminder.entryId && entry.date === reminder.date);
      const title = reminder.custom?.title ?? entry?.title ?? (entry?.documentKind ? phone.cards[entry.documentKind] : entry?.kind === "zus" ? phone.agenda.business.zus : entry?.kind === "pit" ? phone.agenda.business.pit : copy.openCalendar);
      const summary = copy.reminderSummary.replaceAll("{title}", title).replaceAll("{date}", reminder.date).replaceAll("{days}", String(reminder.rule.daysBefore)).replaceAll("{time}", reminder.rule.time).replaceAll("{repeat}", reminder.custom?.monthly || entry?.monthly ? copy.monthly : copy.once);
      const action = { id, kind: "reminder" as const, summary, expiresAt: Date.now() + 5 * 60_000, reminder };
      const pending: PendingAction = { action, toolUseId: call.id, result: { operation: "local_reminder", deviceWriteCompleted: false, delivery: "in_app_on_this_device_while_open", systemPush: false, externalDelivery: false } };
      conversation.pending = pending; conversation.state.pending = action;
      return { result: { status: "awaiting_ui_confirmation" }, pending };
    }
    case "read_app_settings": return { result: { preferences: conversation.preferences, language: conversation.locale, settings: PHONE_MORE_ITEMS,
      capabilities: { appearance: "editable", language: "editable_in_settings", personalData: "read_only_fixture", notifications: "in_app_lists_only", password: "not_configured", biometrics: "not_configured" }, changesApplied: false } };
    case "show_app_setting": {
      if (Object.keys(args).join(",") !== "setting" || !isPhoneMoreItem(args.setting)) return { result: { error: "invalid_setting" } };
      settingLink(conversation, args.setting);
      return { result: { status: "setting_link_displayed", setting: args.setting, path: `/more/${args.setting}`, opensAutomatically: false, changesApplied: false } };
    }
    case "read_calendar_deadlines": return { result: { source: "fixture", referenceDate: DEMO_REFERENCE_DATE,
      deadlines: [...getCalendarTasks(persona.id, "document"), ...getCalendarTasks(persona.id, "vehicle")].sort((a, b) => a.date.localeCompare(b.date)),
      localCalendar: getAppContext(conversation).calendar,
      calendarImported: false, notificationsScheduled: false, systemPush: false } };
    case "read_driver_documents": {
      const points = getDemoDriverPoints(persona.id);
      return { result: { source: "fixture", referenceDate: DEMO_REFERENCE_DATE, owner: persona.name,
        driving: getDemoDocumentDetails(persona.id, "driving"), vehicleDocument: getDemoDocumentDetails(persona.id, "vehicle"), vehicle: getDemoVehicle(persona.id),
        penaltyPoints: points?.activePoints ?? null, driverPoints: points, pointRules: DRIVER_POINTS_RULES, fines: null, registryChecked: false } };
    }
    case "read_emergency_access": {
      const card = getEmergencyCard(persona.id);
      return { result: { source: "fixture", sharingEnabled: card?.sharingEnabled ?? false, publicContactEnabled: card?.publicContactEnabled ?? false,
        publicContactAvailable: !!(card?.publicContactEnabled && card.contact?.phone), medicalReaderRolesSimulated: true,
        publicCaregiverNoteAvailable: getEmergencySupport(persona.id, conversation.locale, true).note !== null,
        hasHealthCard: card !== null, ownerAndConfiguredMedicalRolesOnly: true, missingHealthFields: getMissingHealthFields(card), otherPersonRead: false, editingSupported: false } };
    }
    case "read_app_guide": {
      if (Object.keys(args).join(",") !== "topic" || typeof args.topic !== "string" || !Object.hasOwn(APP_GUIDES, args.topic)) return { result: { error: "invalid_guide_topic" } };
      if (isPhoneMoreItem(args.topic)) settingLink(conversation, args.topic);
      if (isServiceId(args.topic)) return { result: { topic: args.topic, path: APP_GUIDES[args.topic].path,
        ...getServiceGuide(conversation.locale, args.topic), sourceUrl: serviceSource(args.topic), opensAutomatically: false, externalActionCompleted: false } };
      return { result: { topic: args.topic, ...APP_GUIDES[args.topic as AppGuideTopic], opensAutomatically: false } };
    }
    case "search_app": {
      if (Object.keys(args).join(',') !== 'query' || typeof args.query !== 'string' || !args.query.trim() || args.query.length > 100) return { result: { error: 'invalid_search' } };
      conversation.state.messages.push({id: randomUUID(), role: 'assistant', text: '', createdAt: Date.now(), searchQuery: args.query.trim()});
      return { result: { status: 'results_displayed_in_ui', query: args.query } };
    }
    case "offer_choices": {
      if (Object.keys(args).sort().join(',') !== 'options,question' || typeof args.question !== 'string' || !args.question.trim() || args.question.length > 300 || !Array.isArray(args.options) || args.options.length < 2 || args.options.length > 4 || args.options.some(option => typeof option !== 'string' || !option.trim() || option.length > 100) || new Set(args.options).size !== args.options.length) return { result: { error: 'invalid_choices' } };
      conversation.state.messages.push({ id: randomUUID(), role: 'assistant', text: args.question, createdAt: Date.now(), choices: args.options as string[] });
      return { result: { status: 'question_displayed_wait_for_user', question: args.question } };
    }
    case "read_pesel_reservation_status":
      conversation.statusRead = true;
      return { result: { reserved: status, canPrepare: persona.age >= 18 && status === false, source: "fixture", checkedAt: DEMO_REFERENCE_DATE } };
    case "read_my_documents": return { result: { source: "fixture", owner: persona.name, referenceDate: DEMO_REFERENCE_DATE,
      documents: persona.documents.map(kind => ({ kind, ...(kind === "identity" ? { ...getDemoIdentityDocument(persona.id), holder: getDemoDocumentHolder(persona.id) } : kind === "medical" ? { available: true } : getDemoDocumentDetails(persona.id, kind)) })) } };
    case "read_health_card": return { result: { source: "fixture", card: getEmergencyCard(persona.id), support: getEmergencySupport(persona.id, conversation.locale), diagnosticAdvice: false, editingSupported: false } };
    case "read_citizen_check":
      conversation.statusRead = true;
      return { result: { source: "fixture", owner: { name: persona.name, age: persona.age, city: persona.city }, documents: [...persona.documents], reserved: status,
        peselStatus: status === null ? "unknown" : status ? "reserved" : "not_reserved", referenceDate: DEMO_REFERENCE_DATE,
        documentValidity: persona.documents.map(kind => ({ kind, status: getDemoDocumentValidity(persona.id, kind) })),
        deadlines: [...getCalendarTasks(persona.id, "document"), ...getCalendarTasks(persona.id, "vehicle")].sort((a,b)=>a.date.localeCompare(b.date)).map(task => ({ ...task, status: getDocumentValidity(task.date) })),
        healthCardAvailable: getEmergencyCard(persona.id) !== null, missingHealthFields: getMissingHealthFields(getEmergencyCard(persona.id)) } };
    case "prepare_pesel_reservation":
      if (!conversation.statusRead || status !== false || persona.age < 18) return { result: { error: "read_status_first_or_action_unavailable", reserved: status } };
      return proposal(conversation, call, "reservePesel", persona.name, { operation: "pesel_reservation", source: "fixture", registryChanged: false, externalDelivery: false });
    case "prepare_document_restriction":
      if (persona.age < 18) return { result: { error: "guardian_required" } };
      return proposal(conversation, call, "reserveDocument", `${persona.name} · ${getDemoIdentityDocument(persona.id)?.number}`, { operation: "document_restriction", source: "fixture", registryChanged: false, externalDelivery: false });
    case "prepare_preferences": {
      if (Object.hasOwn(args, "language")) {
        const language = assistantLocale(args.language);
        if (Object.keys(args).length !== 1 || !language || language === conversation.locale) return { result: { error: "invalid_language_change" } };
        const lastUser = [...conversation.state.messages].reverse().find(message => message.role === "user")?.text ?? "";
        if (conversation.declinedLanguages?.includes(language) && explicitLanguageRequest(lastUser) !== language) return { result: { error: "language_change_declined" } };
        const action = prepareUiProposal(conversation, { language }, language);
        conversation.state.messages.push({ id: randomUUID(), role: "assistant", createdAt: Date.now(), text: action.promptCopy!.question });
        const pending: PendingAction = { action, toolUseId: call.id, result: { operation: "language_preference", language } };
        conversation.pending = pending; conversation.state.pending = action;
        return { result: { status: "awaiting_ui_confirmation" }, pending };
      }
      if (!Object.keys(args).length || Object.keys(args).some(key => key !== "theme" && key !== "contrast") ||
        (args.theme !== undefined && !["dark", "light", "system"].includes(String(args.theme))) ||
        (args.contrast !== undefined && !["normal", "high"].includes(String(args.contrast)))) return { result: { error: "invalid_preferences" } };
      const preferences = args as Partial<AssistantPreferences>;
      return proposal(conversation, call, "preferences", "", { operation: "preferences" }, preferences);
    }
    case "prepare_report": {
      if (Object.keys(args).some(key => !["category", "description", "location", "crossingNumber", "immediateDanger", "injured", "safeLocation"].includes(key)) ||
        !reportCategories.includes(String(args.category)) || typeof args.description !== "string" || !args.description.trim() || args.description.length > 1000 ||
        typeof args.immediateDanger !== "boolean" || (args.location !== undefined && (typeof args.location !== "string" || args.location.length > 200)) ||
        (args.crossingNumber !== undefined && (typeof args.crossingNumber !== "string" || !/^\d{9}$/.test(args.crossingNumber))) ||
        (args.injured !== undefined && typeof args.injured !== "boolean") || (args.safeLocation !== undefined && typeof args.safeLocation !== "boolean")) return { result: { error: "invalid_report" } };
      if (args.immediateDanger || args.injured === true) return { result: { error: "emergency_stop_formalities", emergencyNumber: "112", externalDelivery: false } };
      if (args.category === "collision" && (args.injured !== false || args.safeLocation !== true)) return { result: { error: "check_injuries_and_safety_first" } };
      return proposal(conversation, call, "reportDraft", [args.description, args.location, args.crossingNumber].filter(Boolean).join("\n"),
        { operation: "report_draft", category: args.category, description: args.description, location: args.location ?? null,
          crossingNumber: args.crossingNumber ?? null, externalDelivery: false, signedByOtherParty: false });
    }
    default: return { result: { error: "unknown_tool" } };
  }
}
export function confirmAction(conversation: Conversation, operationId: string, accepted: boolean): { callId?: string; result: Record<string, unknown> } {
  const pending = conversation.pending;
  if (!pending || pending.action.id !== operationId) throw new AssistantError("invalid_confirmation", 409);
  const expired = pending.action.expiresAt < Date.now();
  const confirmed = accepted && !expired;
  const receipt = { id: pending.action.id, kind: pending.action.kind, accepted: confirmed, summary: pending.action.summary,
    ...(confirmed && pending.action.language ? { language: pending.action.language } : {}),
    ...(confirmed && pending.action.reminder ? { reminder: pending.action.reminder } : {}),
    ...(confirmed && pending.action.preferences ? { preferences: pending.action.preferences } : {}) };
  conversation.state.receipts.push(receipt);
  if (receipt.preferences) conversation.preferences = { ...conversation.preferences, ...receipt.preferences };
  conversation.state.pending = null; conversation.pending = null;
  return { callId: pending.toolUseId, result: { ...pending.result, status: expired ? "expired" : confirmed ? "confirmed" : "cancelled", operationId } };
}
