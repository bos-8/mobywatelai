import type { DemoPersonaId } from "./demo-personas.ts";
import { parsePhonePath, phonePath, phonePersona, routeForPersona } from "./phone-navigation.ts";
import { isCalendarDate, parseReminderSettings, type ReminderSettings } from "./reminder-calendar.ts";

export type CommunicationStyle = "standard" | "simple";
export type AssistantAppContext = {
  path?: string;
  calendarDate?: string;
  scannedQr?: string | null;
  reminders?: ReminderSettings;
  communicationStyle?: CommunicationStyle;
  device?: { online: boolean; timeZone: string };
};
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value);
const canonical = (value: unknown): string => JSON.stringify(value, (_key, item) => record(item) ? Object.fromEntries(Object.keys(item).sort().map(key => [key, item[key]])) : item);

/** Browser hints contain allowlisted references, never supplied medical records, roles or message bodies. */
export function parseAssistantAppContext(value: unknown, personaId: DemoPersonaId): AssistantAppContext | null {
  if (!record(value) || Object.keys(value).some(key => !["path", "calendarDate", "scannedQr", "reminders", "communicationStyle", "device"].includes(key))) return null;
  const result: AssistantAppContext = {};
  if (Object.hasOwn(value, "path")) {
    if (typeof value.path !== "string" || value.path.length > 100 || value.path && !value.path.startsWith("/")) return null;
    const route = parsePhonePath(value.path.split("/").filter(Boolean));
    if (!route || phonePath(route) !== value.path || phonePath(routeForPersona(route, phonePersona(personaId))) !== value.path) return null;
    result.path = value.path;
  }
  if (Object.hasOwn(value, "calendarDate")) { if (!isCalendarDate(value.calendarDate)) return null; result.calendarDate = value.calendarDate; }
  if (Object.hasOwn(value, "scannedQr")) {
    if (value.scannedQr !== null && (typeof value.scannedQr !== "string" || value.scannedQr.length > 80)) return null;
    result.scannedQr = value.scannedQr as string | null;
  }
  if (Object.hasOwn(value, "reminders")) {
    try {
      const raw = JSON.stringify(value.reminders), settings = parseReminderSettings(raw, personaId);
      if (raw.length > 32768 || canonical(settings) !== canonical(value.reminders)) return null;
      result.reminders = settings;
    } catch { return null; }
  }
  if (Object.hasOwn(value, "communicationStyle")) {
    if (value.communicationStyle !== "standard" && value.communicationStyle !== "simple") return null;
    result.communicationStyle = value.communicationStyle;
  }
  if (Object.hasOwn(value, "device")) {
    const device = value.device;
    if (!record(device) || Object.keys(device).sort().join(",") !== "online,timeZone" || typeof device.online !== "boolean" || typeof device.timeZone !== "string" || device.timeZone.length > 80) return null;
    try { new Intl.DateTimeFormat("en", { timeZone: device.timeZone }); } catch { return null; }
    result.device = { online: device.online, timeZone: device.timeZone };
  }
  return result;
}
