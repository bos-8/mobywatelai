import "server-only";
import { createTranslator, type TranslationValues } from "use-intl/core";
import pl from "../../i18n/pl/home.json" with { type: "json" };
import en from "../../i18n/en/home.json" with { type: "json" };
import de from "../../i18n/de/home.json" with { type: "json" };
import { getCitizenContext } from "./citizen-context.ts";
import type { Conversation } from "./store.ts";
import { getDemoPersona } from "../../schema/demo-personas.ts";
import { parsePhonePath } from "../../schema/phone-navigation.ts";
import { getCommunications, type CommunicationItem } from "../../schema/phone-communications.ts";
import { getDemoContactDetails, getDemoMailEnvelope } from "../../schema/demo-contact-details.ts";
import { getDemoIdentityDocument } from "../../schema/demo-documents.ts";
import { getDemoDocumentDetails } from "../../schema/demo-document-details.ts";
import { getDemoDocumentHolder } from "../../schema/demo-document-holders.ts";
import { canReadEmergencyCard, getEmergencyCard, getPublicEmergencyContact, getMissingHealthFields } from "../../schema/emergency-cards.ts";
import { getEmergencySupport } from "../../schema/emergency-support.ts";
import { getDemoVehicle } from "../../schema/demo-vehicles.ts";
import { parsePersonQr } from "../../schema/qr.ts";
import { EMPTY_REMINDERS, getCalendarEntries, getDueReminders, shiftMonth, warsawClock } from "../../schema/reminder-calendar.ts";

/** Use the existing QR role/sharing policy. Client-supplied roles, names and medical fields are never accepted. */
export function getScannedContext(conversation: Conversation, now = Date.now()) {
  const raw = conversation.appContext?.scannedQr;
  if (!raw) return { status: "none" as const };
  const parsed = parsePersonQr(raw, now);
  if (!parsed) return { status: "invalid_or_expired" as const };
  const subject = getDemoPersona(parsed.personaId), identity = { id: subject.id, name: subject.name, age: subject.age };
  if (parsed.kind === "identity") return { status: "available" as const, scope: "identity" as const, subject: identity, document: { ...getDemoIdentityDocument(subject.id), holder: getDemoDocumentHolder(subject.id) } };
  if (parsed.kind === "document") return { status: "available" as const, scope: "document" as const, subject: identity, kind: parsed.documentKind, document: getDemoDocumentDetails(subject.id, parsed.documentKind) };
  if (canReadEmergencyCard(conversation.personaId, subject.id)) return { status: "available" as const, scope: "medical" as const, subject: identity, card: getEmergencyCard(subject.id), support: getEmergencySupport(subject.id, conversation.locale), automaticNotification: false };
  const contact = getPublicEmergencyContact(subject.id);
  return contact ? { status: "available" as const, scope: "public_contact" as const, subject: identity, contact, support: getEmergencySupport(subject.id, conversation.locale, true), automaticNotification: false }
    : { status: "denied" as const };
}

/** A fresh server projection on every invocation; browser state is an explicitly labelled device snapshot. */
export function getAppContext(conversation: Conversation, now = Date.now()) {
  const person = getDemoPersona(conversation.personaId), input = conversation.appContext;
  const copy = ({ pl, en, de })[conversation.locale];
  const translate = createTranslator({ locale: conversation.locale, messages: copy });
  // Keys are assembled exclusively from the same server-owned catalog IDs as the phone UI.
  const t = (key: string, values?: TranslationValues) => translate(key as Parameters<typeof translate>[0], values);
  const date = (value: string) => new Intl.DateTimeFormat(conversation.locale, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`));
  const health = getEmergencyCard(person.id), missing = getMissingHealthFields(health), vehicle = getDemoVehicle(person.id);
  const message = (item: CommunicationItem) => {
    const values = { name: person.name, city: person.city, count: missing.length, documentCount: person.documents.length,
      document: item.documentKind ? t(`home.phone.${item.documentKind === "driving" && person.id === "A02" ? "temporaryDriving" : `cards.${item.documentKind}`}`) : t("home.phone.documents"),
      deadline: item.deadline ? date(item.deadline) : t("home.phone.communications.noDeadline"),
      deadlineLabel: item.deadlineField ? t(`home.phone.calendar.deadlines.${item.deadlineField}`) : t("home.phone.details"),
      missing: new Intl.ListFormat(conversation.locale).format(missing.map(field => t(`home.qr.fields.${field}`))), vehicle: vehicle?.model ?? "", registration: vehicle?.registration ?? "", contact: health?.contact?.name ?? t("home.qr.notProvided") };
    const field = (name: string) => t(`home.phone.communications.${item.content}.${name}`, values);
    return { id: item.id, title: field("title"), body: field("body"), sender: field("sender"), date: item.date, priority: item.priority, deadline: item.deadline ?? null, target: item.target };
  };
  const route = input?.path !== undefined ? parsePhonePath(input.path.split("/").filter(Boolean)) : null;
  const selected = route?.communicationView ? getCommunications(route.communicationView, person).find(item => item.id === route.communicationItem) : null;
  const clock = warsawClock(now), settings = input?.reminders ?? EMPTY_REMINDERS, month = input?.calendarDate?.slice(0, 7) ?? clock.day.slice(0, 7);
  const entries = [-1, 0, 1, 2].flatMap(offset => getCalendarEntries(person.id, shiftMonth(month, offset), settings.custom)).map(entry => ({ ...entry,
    title: entry.title ?? (entry.task ? t("home.phone.calendar.taskLabel", { document: t(`home.phone.${entry.documentKind === "driving" && person.id === "A02" ? "temporaryDriving" : `cards.${entry.documentKind}`}`), deadline: t(`home.phone.calendar.deadlines.${entry.task.deadlineField}`) }) : t(`home.phone.agenda.business.${entry.kind}`)) }));
  return {
    capturedAt: new Date(now).toISOString(),
    sourceScreen: route ? { path: input!.path, kind: route.communicationView ?? (route.documentKind ? "document" : route.calendarOpen ? "calendar" : route.tasksOpen ? "tasks" : route.moreItem ? "setting" : route.serviceId ? "service" : route.qrMode ? "qr" : route.section),
      document: route.documentKind ? getCitizenContext(person.id, conversation.locale)?.documents.find(document => document.kind === route.documentKind) ?? null : null,
      message: selected ? { ...message(selected), envelope: route.communicationView === "inbox" ? getDemoMailEnvelope(person.id, selected.id) : null } : null,
      service: route.serviceId, setting: route.moreItem } : null,
    communication: { style: input?.communicationStyle ?? "standard", source: "device_preference_or_default", inferFromAge: false },
    calendar: { today: clock.day, timeZone: "Europe/Warsaw", selectedDate: input?.calendarDate ?? null, entries,
      reminders: input?.reminders ? { source: "device_snapshot", rules: settings.rules, due: getDueReminders(person.id, settings, now).map(item => ({ entryId: item.entry.id, date: item.entry.date, scheduledDay: item.scheduledDay, time: item.time })) } : null,
      delivery: "in_app_on_this_device_while_open", systemPush: false, paymentCompleted: false },
    communications: { inbox: getCommunications("inbox", person).map(message), notifications: getCommunications("notifications", person).map(message), contact: getDemoContactDetails(person.id) },
    healthCompletion: { available: health !== null, missingFields: missing, path: person.documents.some(kind => kind === "medical") ? "/documents/medical" : null, editingSupported: false },
    scannedPerson: getScannedContext(conversation, now),
    device: input?.device ? { ...input.device, source: "browser_snapshot", gpsAvailable: false } : null,
  };
}

export function needsContextRead(text: string, conversation: Conversation) {
  return !!conversation.appContext && /ten dokument|tego dokumentu|ta karta|tej kart|to (?:pismo|powiadomienie|oznacza)|ta wiadom|tej wiadom|zeskanowan|ta osoba|tej osoby|kiedy (?:mi )?(?:to|ten)|kogo (?:mam )?powiadomic|this (?:person|document|message)|scanned|die(?:se|ser|ses) (?:person|nachricht|dokument)|co.*brakuje|karta.*kompletna/i.test(text.normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ł", "l"));
}
