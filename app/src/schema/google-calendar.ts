import { getDocumentValidity } from "./demo-documents.ts";

export type GoogleCalendarEvent = Readonly<{ title: string; description: string; date: string }>;

/** Builds Google's event editor URL without sending a request or claiming the event was saved.
 * All-day dates use an exclusive next-day end; event dates are not reminder offsets.
 */
export function createGoogleCalendarUrl(event: GoogleCalendarEvent): string {
  if (!event || typeof event.title !== "string" || !event.title.trim() || event.title.length > 240 ||
    typeof event.description !== "string" || event.description.length > 2000 || getDocumentValidity(event.date) === "unknown") {
    throw new Error("Invalid calendar event.");
  }
  const end = new Date(`${event.date}T00:00:00.000Z`);
  end.setUTCDate(end.getUTCDate() + 1);
  const endDate = end.toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(endDate)) throw new Error("Invalid calendar event.");
  const url = new URL("https://calendar.google.com/calendar/r/eventedit");
  url.searchParams.set("action", "TEMPLATE");
  url.searchParams.set("text", event.title.trim());
  url.searchParams.set("dates", `${event.date.replaceAll("-", "")}/${endDate.replaceAll("-", "")}`);
  url.searchParams.set("stz", "Europe/Warsaw");
  url.searchParams.set("etz", "Europe/Warsaw");
  url.searchParams.set("details", event.description);
  return url.href;
}
