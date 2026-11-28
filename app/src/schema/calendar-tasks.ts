import { DEMO_PERSONAS, type DemoDocumentKind } from "./demo-personas.ts";
import { getDemoIdentityDocument, getDocumentValidity } from "./demo-documents.ts";
import { getDemoDocumentDetails } from "./demo-document-details.ts";

export type CalendarTaskCategory = "document" | "vehicle";
export type CalendarDeadlineField = "validUntil" | "inspectionUntil" | "insuranceUntil";
export type CalendarTask = Readonly<{
  id: string;
  category: CalendarTaskCategory;
  documentKind: DemoDocumentKind;
  deadlineField: CalendarDeadlineField;
  date: string;
}>;

/** Reads only explicit deadlines from the selected person's assigned documents.
 * Issue/completion dates, medical data and records without a deadline are never exported.
 */
export function getCalendarTasks(personaId: unknown, category: CalendarTaskCategory): readonly CalendarTask[] {
  const persona = DEMO_PERSONAS.find(person => person.id === personaId);
  if (!persona || (category !== "document" && category !== "vehicle")) return Object.freeze([]);
  const tasks: CalendarTask[] = [];
  for (const kind of persona.documents) {
    const taskCategory = kind === "vehicle" ? "vehicle" : "document";
    if (category !== taskCategory || kind === "medical") continue;
    const fields = kind === "identity" ? [{ label: "validUntil", value: getDemoIdentityDocument(persona.id)?.validUntil, format: "date" }]
      : getDemoDocumentDetails(persona.id, kind)?.fields ?? [];
    for (const field of fields) {
      if (field.format !== "date" || !["validUntil", "inspectionUntil", "insuranceUntil"].includes(field.label) ||
        getDocumentValidity(field.value) === "unknown") continue;
      tasks.push(Object.freeze({
        id: `${persona.id}:${kind}:${field.label}`,
        category: taskCategory, documentKind: kind, deadlineField: field.label as CalendarDeadlineField, date: field.value as string,
      }));
    }
  }
  tasks.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
  return Object.freeze(tasks);
}
