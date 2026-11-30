import { getCalendarEntries, isCalendarDate, validReminderRule, shiftMonth, warsawClock, type CustomAffair, type ReminderRule, type ReminderSettings } from "./reminder-calendar.ts";
import { getCalendarTasks } from "./calendar-tasks.ts";

export type AssistantReminder = { entryId: string; date: string; rule: ReminderRule; custom?: CustomAffair };
const object = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value);
export function reminderEntries(personaId: string, settings: ReminderSettings, now: number) {
  const month = warsawClock(now).day.slice(0, 7);
  const months = new Set([...Array.from({ length: 13 }, (_, index) => shiftMonth(month, index)),
    ...[...getCalendarTasks(personaId, "document"), ...getCalendarTasks(personaId, "vehicle")].map(task => task.date.slice(0, 7)), ...settings.custom.map(item => item.date.slice(0, 7))]);
  return [...months].sort().flatMap(month => getCalendarEntries(personaId, month, settings.custom));
}
/** Prepare only existing owned entries or an explicitly described new affair. No tax obligation is inferred. */
export function prepareAssistantReminder(personaId: string, args: Record<string, unknown>, settings: ReminderSettings, operationId: string, now = Date.now()): AssistantReminder | null {
  if (Object.keys(args).some(key => !["entryId", "title", "date", "monthly", "daysBefore", "time"].includes(key))) return null;
  const day = warsawClock(now).day, rule = { daysBefore: args.daysBefore, time: args.time, startsOn: day };
  if (!validReminderRule(rule)) return null;
  if (Object.hasOwn(args, "entryId")) {
    if (typeof args.entryId !== "string" || ["title", "date", "monthly"].some(key => Object.hasOwn(args, key))) return null;
    const entry = reminderEntries(personaId, settings, now).find(entry => entry.id === args.entryId && entry.date >= day);
    return entry ? { entryId: entry.id, date: entry.date, rule } : null;
  }
  if (typeof args.title !== "string" || !args.title.trim() || args.title.length > 80 || !isCalendarDate(args.date) || args.date < day || typeof args.monthly !== "boolean" || settings.custom.length >= 20) return null;
  const custom: CustomAffair = { id: `custom:${operationId}`, title: args.title.trim(), date: args.date, monthly: args.monthly };
  return { entryId: custom.id, date: custom.date, rule, custom };
}

/** The same checked operation is safe to apply repeatedly, including after a retry or reload. */
export function applyAssistantReminder(personaId: string, settings: ReminderSettings, value: unknown, now = Date.now()): ReminderSettings | null {
  if (!object(value) || Object.keys(value).some(key => !["entryId", "date", "rule", "custom"].includes(key)) || typeof value.entryId !== "string" || !isCalendarDate(value.date) || !validReminderRule(value.rule)) return null;
  const custom = [...settings.custom];
  if (value.custom !== undefined) {
    const item = value.custom;
    if (!object(item) || Object.keys(item).sort().join(",") !== "date,id,monthly,title" || typeof item.id !== "string" || !/^custom:[a-f0-9-]{36}$/i.test(item.id) || item.id !== value.entryId || item.date !== value.date || !isCalendarDate(item.date) || typeof item.title !== "string" || !item.title.trim() || item.title.length > 80 || typeof item.monthly !== "boolean") return null;
    const existing = custom.find(entry => entry.id === item.id);
    if (existing && (existing.title !== item.title || existing.date !== item.date || existing.monthly !== item.monthly)) return null;
    if (!existing) { if (custom.length >= 20 || item.date < warsawClock(now).day) return null; custom.push(item as CustomAffair); }
  } else if (!reminderEntries(personaId, settings, now).some(entry => entry.id === value.entryId && entry.date === value.date)) return null;
  return { ...settings, custom, rules: { ...settings.rules, [value.entryId]: value.rule }, dismissed: settings.dismissed.filter(key => !key.startsWith(`${value.entryId}@`)) };
}
