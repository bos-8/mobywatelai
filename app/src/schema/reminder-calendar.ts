import { DEMO_PERSONAS, DEMO_REFERENCE_DATE, type DemoDocumentKind } from "./demo-personas.ts";
import { getCalendarTasks, type CalendarTask } from "./calendar-tasks.ts";

export type CalendarEntry = Readonly<{ id: string; date: string; kind: "document" | "vehicle" | "zus" | "pit" | "custom"; monthly: boolean; task?: CalendarTask; title?: string; documentKind?: DemoDocumentKind }>;
export type ReminderRule = Readonly<{ daysBefore: number; time: string; startsOn: string }>;
export type CustomAffair = Readonly<{ id: string; title: string; date: string; monthly: boolean }>;
export type ReminderSettings = Readonly<{ version: 1; rules: Readonly<Record<string, ReminderRule>>; custom: readonly CustomAffair[]; dismissed: readonly string[] }>;
export const EMPTY_REMINDERS: ReminderSettings = Object.freeze({ version: 1, rules: Object.freeze({}), custom: Object.freeze([]), dismissed: Object.freeze([]) });
export const REMINDER_LEADS = [0, 1, 3, 7, 14, 30] as const;
export const REMINDER_SOURCES = Object.freeze({
  zus: "https://bip.zus.pl/web/guest/baza-wiedzy/skladki-wskazniki-odsetki/skladki/terminy-rozliczania-i-oplacania-skladek-na-ubezpieczenia-spoleczne",
  pit: "https://podatki.gov.pl/poradniki-i-informatory/rozpoczecie-dzialalnosci-gospodarczej",
});
const known = (id: unknown) => DEMO_PERSONAS.some(person => person.id === id);
export const hasMonthlyBusinessAffairs = (id: unknown) => id === "A04"; // Explicit monthly PIT/JDG fixture; never infer other profiles' tax obligations.
const stamp = (date: string) => Date.parse(`${date}T12:00:00Z`);
export function isCalendarDate(value: unknown): value is string {
  return typeof value === "string" && /^(20\d{2}|2100)-\d{2}-\d{2}$/.test(value) && Number.isFinite(stamp(value)) && new Date(stamp(value)).toISOString().slice(0, 10) === value;
}
export function shiftDay(date: string, days: number) { return new Date(stamp(date) + days * 86400_000).toISOString().slice(0, 10); }
export function shiftMonth(month: string, offset: number) { return new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1 + offset, 1)).toISOString().slice(0, 7); }
function monthlyDate(date: string, month: string) {
  const last = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate();
  return `${month}-${String(Math.min(Number(date.slice(8)), last)).padStart(2, "0")}`;
}
function easter(year: number) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  return `${year}-${String(Math.floor((h + l - 7 * m + 114) / 31)).padStart(2, "0")}-${String((h + l - 7 * m + 114) % 31 + 1).padStart(2, "0")}`;
}
/** Polish statutory holidays, including Christmas Eve from 2025. Recheck rules when legislation changes. */
export function nextPolishBusinessDay(date: string) {
  if (!isCalendarDate(date)) throw new Error("Invalid date");
  let day = date;
  for (let attempt = 0; attempt < 10; attempt++, day = shiftDay(day, 1)) {
    const year = Number(day.slice(0, 4)), weekday = new Date(stamp(day)).getUTCDay();
    const fixed = ["01-01", "01-06", "05-01", "05-03", "08-15", "11-01", "11-11", "12-25", "12-26", ...(year >= 2025 ? ["12-24"] : [])];
    if (weekday !== 0 && weekday !== 6 && !fixed.includes(day.slice(5)) && day !== shiftDay(easter(year), 1) && day !== shiftDay(easter(year), 60)) return day;
  }
  throw new Error("Business day not found");
}
export function getCalendarEntries(personaId: unknown, month: string, custom: readonly CustomAffair[] = []): readonly CalendarEntry[] {
  if (!known(personaId) || !isCalendarDate(`${month}-01`)) return [];
  const documents: CalendarEntry[] = (["document", "vehicle"] as const).flatMap(category => getCalendarTasks(personaId, category)).filter(task => task.date.startsWith(month)).map(task => ({ id: task.id, date: task.date, kind: task.category, documentKind: task.documentKind, monthly: false, task }));
  const business: CalendarEntry[] = hasMonthlyBusinessAffairs(personaId) && month >= DEMO_REFERENCE_DATE.slice(0, 7) ? (["zus", "pit"] as const).map(kind => ({ id: `business:${kind}`, date: nextPolishBusinessDay(`${month}-20`), kind, monthly: true })) : [];
  const own: CalendarEntry[] = custom.flatMap(item => {
    if (!item.monthly && !item.date.startsWith(month) || item.monthly && month < item.date.slice(0, 7)) return [];
    return [{ id: item.id, date: item.monthly ? monthlyDate(item.date, month) : item.date, kind: "custom" as const, monthly: item.monthly, title: item.title }];
  });
  return [...documents, ...business, ...own].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}
export function validReminderRule(value: unknown): value is ReminderRule {
  if (!value || typeof value !== "object") return false;
  const rule = value as ReminderRule;
  return REMINDER_LEADS.some(days => days === rule.daysBefore) && typeof rule.time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(rule.time) && isCalendarDate(rule.startsOn);
}
export function parseReminderSettings(raw: unknown, personaId: unknown): ReminderSettings {
  if (!known(personaId) || typeof raw !== "string" || raw.length > 32768) return EMPTY_REMINDERS;
  try {
    const data = JSON.parse(raw);
    if (data?.version !== 1 || !Array.isArray(data.custom) || data.custom.length > 20 || !Array.isArray(data.dismissed) || data.dismissed.length > 100 || !data.rules || typeof data.rules !== "object" || Array.isArray(data.rules)) return EMPTY_REMINDERS;
    const custom: CustomAffair[] = data.custom.filter((item: CustomAffair) => item && /^custom:[a-f0-9-]{36}$/.test(item.id) && typeof item.title === "string" && item.title.trim().length > 0 && item.title.length <= 80 && isCalendarDate(item.date) && typeof item.monthly === "boolean").map((item: CustomAffair) => ({ id: item.id, title: item.title.trim(), date: item.date, monthly: item.monthly }));
    if (custom.length !== data.custom.length || new Set(custom.map(item => item.id)).size !== custom.length) return EMPTY_REMINDERS;
    const allowed = new Set([...getCalendarTasks(personaId, "document"), ...getCalendarTasks(personaId, "vehicle")].map(task => task.id).concat(custom.map(item => item.id), hasMonthlyBusinessAffairs(personaId) ? ["business:zus", "business:pit"] : []));
    const rules: Record<string, ReminderRule> = {};
    for (const [id, rule] of Object.entries(data.rules)) if (allowed.has(id) && validReminderRule(rule)) rules[id] = { daysBefore: rule.daysBefore, time: rule.time, startsOn: rule.startsOn };
    const dismissed = [...new Set(data.dismissed.filter((id: unknown) => typeof id === "string" && id.length <= 150))] as string[];
    return { version: 1, custom, rules, dismissed };
  } catch { return EMPTY_REMINDERS; }
}
export function warsawClock(now: number) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Warsaw", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const get = (kind: string) => parts.find(part => part.type === kind)!.value;
  return { day: `${get("year")}-${get("month")}-${get("day")}`, time: `${get("hour")}:${get("minute")}` };
}
export type DueReminder = Readonly<{ key: string; entry: CalendarEntry; scheduledDay: string; time: string }>;
function reminderTimestamp(day: string, time: string) {
  const wallTime = Date.parse(`${day}T${time}:00Z`);
  const candidates = [wallTime - 7200_000, wallTime - 3600_000];
  const matching = candidates.filter(candidate => { const clock = warsawClock(candidate); return clock.day === day && clock.time === time; });
  // First occurrence during the autumn fold; a missing spring hour moves forward.
  return matching.length ? Math.min(...matching) : wallTime - 3600_000;
}
export function getDueReminders(personaId: unknown, settings: ReminderSettings, now: number): readonly DueReminder[] {
  if (!known(personaId) || !Number.isFinite(now)) return [];
  const clock = warsawClock(now), month = clock.day.slice(0, 7), cutoff = shiftDay(clock.day, -31);
  return [-2, -1, 0, 1, 2].flatMap(offset => getCalendarEntries(personaId, shiftMonth(month, offset), settings.custom)).flatMap(entry => {
    const rule = settings.rules[entry.id];
    if (!rule || entry.date < rule.startsOn || entry.date < cutoff) return [];
    const scheduledDay = shiftDay(entry.date, -rule.daysBefore), key = `${entry.id}@${entry.date}`;
    return reminderTimestamp(scheduledDay, rule.time) <= now && !settings.dismissed.includes(key) ? [{ key, entry, scheduledDay, time: rule.time }] : [];
  }).sort((a, b) => b.scheduledDay.localeCompare(a.scheduledDay) || a.key.localeCompare(b.key));
}
