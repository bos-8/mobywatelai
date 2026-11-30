import { DEMO_PERSONAS, DEMO_REFERENCE_DATE, type DemoDocumentKind, type DemoPersona, type DemoPersonaId } from "./demo-personas.ts";
import { getCalendarTasks, type CalendarDeadlineField } from "./calendar-tasks.ts";
import { getEmergencyCard, getMissingHealthFields } from "./emergency-cards.ts";
import { PESEL_RESERVATIONS } from "./demo-citizen-check.ts";
import { getDocumentValidity } from "./demo-documents.ts";

export type CommunicationView = "inbox" | "notifications";
export const COMMUNICATION_IDS = {
  inbox: ["welcome", "documents", "security"],
  notifications: ["identity", "health", "safety", "driving", "vehicle", "education", "family", "benefit", "professional", "residence"],
} as const;
export type CommunicationItemId = typeof COMMUNICATION_IDS[CommunicationView][number];
export type CommunicationTopic = "identity" | "health" | "security" | "driving" | "vehicle" | "education" | "family" | "benefit" | "professional" | "residence" | "tasks";
export type CommunicationTarget = Readonly<{ kind: "document"; document: DemoDocumentKind } | { kind: "tasks" } | { kind: "services"; service: "reservePesel" }>;
export type CommunicationItem = Readonly<{
  id: CommunicationItemId; content: string; topic: CommunicationTopic;
  priority: "attention" | "info" | "ready"; date: string; target: CommunicationTarget;
  documentKind?: DemoDocumentKind; deadline?: string; deadlineField?: CalendarDeadlineField;
}>;

export function isCommunicationItem(view: CommunicationView, value: unknown): value is CommunicationItemId {
  return typeof value === "string" && Object.hasOwn(COMMUNICATION_IDS, view) && COMMUNICATION_IDS[view].some(id => id === value);
}

// Each profile links to an assigned document or an existing tasks screen.
const PROFILE_SUBJECTS: Record<DemoPersonaId, { topic: CommunicationTopic; document?: DemoDocumentKind }> = {
  A01: { topic: "education", document: "school" }, A02: { topic: "driving", document: "driving" },
  A03: { topic: "education", document: "student" }, A04: { topic: "vehicle", document: "vehicle" },
  A05: { topic: "family", document: "family" }, A06: { topic: "tasks" },
  A07: { topic: "tasks" }, A08: { topic: "driving", document: "driving" },
  A09: { topic: "driving", document: "driving" }, A10: { topic: "benefit", document: "pension" },
  A11: { topic: "vehicle", document: "vehicle" }, A12: { topic: "health", document: "medical" },
  A13: { topic: "benefit", document: "disability" }, A14: { topic: "professional", document: "professional" },
  A15: { topic: "professional", document: "qualification" }, A16: { topic: "health", document: "medical" },
  A17: { topic: "health", document: "medical" }, A18: { topic: "residence", document: "protection" },
  A19: { topic: "professional", document: "professional" },
};

function documentTarget(document: DemoDocumentKind): CommunicationTarget { return Object.freeze({ kind: "document", document }); }
function isSoon(deadline?: string) {
  if (!deadline) return false;
  const days = (Date.parse(`${deadline}T00:00:00Z`) - Date.parse(`${DEMO_REFERENCE_DATE}T00:00:00Z`)) / 86400_000;
  return days >= 0 && days <= 30;
}
const expired = (date?: string) => getDocumentValidity(date) === "expired";
const needsAttention = (date?: string) => expired(date) || isSoon(date);
function recordsFor(persona: DemoPersona) {
  const deadlines = [...getCalendarTasks(persona.id, "document"), ...getCalendarTasks(persona.id, "vehicle")].sort((a, b) => a.date.localeCompare(b.date));
  const card = getEmergencyCard(persona.id), missing = getMissingHealthFields(card);
  const status = PESEL_RESERVATIONS[persona.id], subject = PROFILE_SUBJECTS[persona.id];
  const source = (id: CommunicationItemId, content: string, topic: CommunicationTopic, target: CommunicationTarget,
    priority: CommunicationItem["priority"] = "info", documentKind?: DemoDocumentKind, deadline?: string, hour = "09:00"): CommunicationItem => Object.freeze({
      id, content, topic, target: Object.freeze(target), priority, date: `${DEMO_REFERENCE_DATE}T${hour}:00Z`,
      ...(documentKind ? { documentKind } : {}), ...(deadline ? { deadline, deadlineField: deadlines.find(task => task.documentKind === documentKind && task.date === deadline)?.deadlineField } : {}),
    });
  const protectionContent = status === true ? "peselReserved" : status === false ? "peselUnreserved" : "peselUnknown";
  const protectionPriority = status === false ? "attention" : status === true ? "ready" : "info";
  const next = deadlines[0];
  const inbox: CommunicationItem[] = [
    source("welcome", `profiles.${persona.id}`, subject.topic, subject.document ? documentTarget(subject.document) : { kind: "tasks" },
      needsAttention(deadlines.find(task => task.documentKind === subject.document)?.date) ? "attention" : "info", subject.document,
      deadlines.find(task => task.documentKind === subject.document)?.date, "10:15"),
    source("documents", `templates.${expired(next?.date) ? "deadlineExpired" : isSoon(next?.date) ? "deadlineSoon" : "documentOverview"}`, "tasks", { kind: "tasks" }, needsAttention(next?.date) ? "attention" : "info", next?.documentKind, next?.date, "08:30"),
    source("security", `templates.${protectionContent}`, "security", { kind: "services", service: "reservePesel" }, protectionPriority, undefined, undefined, "07:45"),
  ];
  const identityDeadline = deadlines.find(task => task.documentKind === "identity")?.date;
  const notifications: CommunicationItem[] = [
    source("identity", `templates.${expired(identityDeadline) ? "identityExpired" : isSoon(identityDeadline) ? "identityExpiry" : "identityReady"}`, "identity", documentTarget("identity"), needsAttention(identityDeadline) ? "attention" : "ready", "identity", identityDeadline, "08:00"),
    source("safety", `templates.${protectionContent}`, "security", { kind: "services", service: "reservePesel" }, protectionPriority, undefined, undefined, "07:30"),
  ];
  if (card) notifications.push(source("health", `templates.${!card.sharingEnabled ? "healthPrivate" : card.publicContactEnabled ? "healthIce" : missing.length ? "healthMissing" : "healthReady"}`,
    "health", documentTarget("medical"), !card.sharingEnabled ? "info" : missing.length ? "attention" : "ready", "medical", undefined, "10:00"));
  if (persona.documents.some(kind => kind === "driving")) {
    const deadline = deadlines.find(task => task.documentKind === "driving")?.date;
    notifications.push(source("driving", `templates.${expired(deadline) ? "drivingExpired" : persona.id === "A02" ? "temporaryDriving" : isSoon(deadline) ? "drivingExpiry" : "drivingReady"}`,
      "driving", documentTarget("driving"), needsAttention(deadline) ? "attention" : "info", "driving", deadline, "09:40"));
  }
  if (persona.documents.some(kind => kind === "vehicle")) {
    const inspection = deadlines.find(task => task.documentKind === "vehicle" && task.deadlineField === "inspectionUntil");
    notifications.push(source("vehicle", `templates.${expired(inspection?.date) ? "inspectionExpired" : isSoon(inspection?.date) ? "inspectionSoon" : "vehicleReady"}`, "vehicle", documentTarget("vehicle"),
      needsAttention(inspection?.date) ? "attention" : "info", "vehicle", inspection?.date, "09:20"));
  }
  const extras = [
    ["education", persona.documents.find(kind => kind === "school" || kind === "student" || kind === "doctoral"), "education"],
    ["family", persona.documents.find(kind => kind === "family"), "family"],
    ["benefit", persona.documents.find(kind => kind === "pension"), "benefit"],
    ["professional", persona.documents.find(kind => kind === "professional" || kind === "qualification"), "professional"],
    ["residence", persona.documents.find(kind => kind === "protection"), "residence"],
  ] as const;
  for (const [id, document, topic] of extras) if (document) notifications.push(source(id, `templates.${id}`, topic, documentTarget(document), "info", document,
    deadlines.find(task => task.documentKind === document)?.date, "09:10"));
  const sort = (items: CommunicationItem[]) => Object.freeze(items.sort((a, b) => Number(b.priority === "attention") - Number(a.priority === "attention") || b.date.localeCompare(a.date)));
  return Object.freeze({ inbox: sort(inbox), notifications: sort(notifications) });
}
const RECORDS = Object.freeze(Object.fromEntries(DEMO_PERSONAS.map(persona => [persona.id, recordsFor(persona)])));
const EMPTY: readonly CommunicationItem[] = Object.freeze([]);

/** Fixed fictional records. Resolve by canonical id, ignoring caller-supplied documents. */
export function getCommunications(view: CommunicationView, persona: DemoPersona): readonly CommunicationItem[] {
  return Object.hasOwn(COMMUNICATION_IDS, view) && persona && Object.hasOwn(RECORDS, persona.id) ? RECORDS[persona.id][view] : EMPTY;
}
