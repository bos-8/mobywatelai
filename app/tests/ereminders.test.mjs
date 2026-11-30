import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { DEMO_PERSONAS } from "../src/schema/demo-personas.ts";
import { getCalendarTasks } from "../src/schema/calendar-tasks.ts";
import { EMPTY_REMINDERS, getCalendarEntries, getDueReminders, isCalendarDate, nextPolishBusinessDay, parseReminderSettings, warsawClock } from "../src/schema/reminder-calendar.ts";
import { parsePhonePath, phoneUrl, phonePath } from "../src/schema/phone-navigation.ts";

const custom = (date, monthly = false) => ({ id: `custom:${randomUUID()}`, title: "Własna sprawa", date, monthly });
const state = (rules = {}, own = [], dismissed = []) => ({ version: 1, rules, custom: own, dismissed });
const rule = (startsOn, daysBefore = 0, time = "09:00") => ({ startsOn, daysBefore, time });

test("calendar preserves assigned document deadlines and adds monthly ZUS/PIT only to the explicit JDG profile", () => {
  for (const person of DEMO_PERSONAS) {
    const deadlines = ["document", "vehicle"].flatMap(category => getCalendarTasks(person.id, category));
    for (const task of deadlines) assert.ok(getCalendarEntries(person.id, task.date.slice(0, 7)).some(entry => entry.id === task.id && entry.date === task.date));
    const business = getCalendarEntries(person.id, "2026-12").filter(entry => ["zus", "pit"].includes(entry.kind));
    assert.equal(business.length, person.id === "A04" ? 2 : 0);
    for (const entry of business) { assert.equal(entry.date, "2026-12-21"); assert.equal(entry.monthly, true); assert.equal(entry.amount, undefined); }
  }
  for (const id of ["__proto__", "constructor", "A20", null]) assert.deepEqual(getCalendarEntries(id, "2026-12"), []);
  assert.equal(getCalendarEntries("A04", "2021-01").some(entry => ["zus", "pit"].includes(entry.kind)), false, "do not extrapolate current tax rules into historical periods");
});

test("Polish settlement dates skip weekends, Easter Monday, Corpus Christi and Christmas Eve", () => {
  for (const [from, expected] of [["2026-12-20", "2026-12-21"], ["2025-04-20", "2025-04-22"], ["2026-06-04", "2026-06-05"], ["2026-12-24", "2026-12-28"], ["2027-05-01", "2027-05-04"], ["2026-11-20", "2026-11-20"]]) assert.equal(nextPolishBusinessDay(from), expected);
  for (const date of ["2026-02-29", "2026-02-30", "2026-13-01", "invalid", "2026-1-01", "2026-01-01T12:00Z", null]) assert.equal(isCalendarDate(date), false);
  assert.equal(isCalendarDate("2028-02-29"), true);
  assert.throws(() => nextPolishBusinessDay("2026-02-30"));
});

test("monthly custom affairs anchor to the original day and recover after shorter months", () => {
  const own = custom("2027-01-31", true);
  assert.equal(getCalendarEntries("A16", "2027-01", [own])[0].date, "2027-01-31");
  assert.equal(getCalendarEntries("A16", "2027-02", [own])[0].date, "2027-02-28");
  assert.ok(getCalendarEntries("A16", "2027-03", [own]).some(entry => entry.id === own.id && entry.date === "2027-03-31"));
  assert.equal(getCalendarEntries("A16", "2026-12", [own]).some(entry => entry.id === own.id), false);
});

test("reminders become due at the selected Warsaw time in winter and summer, including across a month boundary", () => {
  for (const [date, before, at] of [["2026-11-30", "2026-11-30T07:59:00Z", "2026-11-30T08:00:00Z"], ["2026-06-30", "2026-06-30T06:59:00Z", "2026-06-30T07:00:00Z"]]) {
    const own = custom(date), settings = state({ [own.id]: rule(date) }, [own]);
    assert.deepEqual(getDueReminders("A16", settings, Date.parse(before)), []);
    assert.equal(getDueReminders("A16", settings, Date.parse(at))[0].entry.id, own.id);
  }
  const own = custom("2027-03-01"), settings = state({ [own.id]: rule("2027-01-01", 30) }, [own]);
  assert.equal(getDueReminders("A16", settings, Date.parse("2027-01-30T08:00:00Z"))[0].scheduledDay, "2027-01-30");
  assert.deepEqual(warsawClock(Date.parse("2026-12-31T23:30:00Z")), { day: "2027-01-01", time: "00:30" });
});

test("reading a monthly occurrence does not suppress the following month and enabling never invents old debt", () => {
  const settings = state({ "business:zus": rule("2026-11-01") });
  const first = getDueReminders("A04", settings, Date.parse("2026-11-20T08:00:00Z"));
  assert.equal(first[0].key, "business:zus@2026-11-20");
  const read = { ...settings, dismissed: [first[0].key] };
  assert.equal(getDueReminders("A04", read, Date.parse("2026-11-20T10:00:00Z")).length, 0);
  assert.equal(getDueReminders("A04", read, Date.parse("2026-12-21T08:00:00Z"))[0].key, "business:zus@2026-12-21");
  assert.deepEqual(getDueReminders("A04", state({ "business:zus": rule("2026-11-30") }), Date.parse("2026-11-30T10:00:00Z")), []);
  assert.deepEqual(getDueReminders("A16", settings, Date.parse("2026-11-20T10:00:00Z")), []);
});

test("a reminder stays visible across the repeated autumn hour and shifts a missing spring time forward", () => {
  const autumn = custom("2027-10-31"), autumnState = state({ [autumn.id]: rule("2027-10-01", 0, "02:30") }, [autumn]);
  for (const now of ["2027-10-31T00:45:00Z", "2027-10-31T01:15:00Z"]) assert.equal(getDueReminders("A16", autumnState, Date.parse(now)).length, 1);
  const spring = custom("2027-03-28"), springState = state({ [spring.id]: rule("2027-03-01", 0, "02:30") }, [spring]);
  assert.equal(getDueReminders("A16", springState, Date.parse("2027-03-28T01:29:00Z")).length, 0);
  assert.equal(getDueReminders("A16", springState, Date.parse("2027-03-28T01:30:00Z")).length, 1);
});

test("stored preferences reject corruption, invalid times, excessive records and rules for another persona", () => {
  for (const raw of [null, "{", "x".repeat(32769), JSON.stringify({ version: 9 }), JSON.stringify(state({}, Array(21).fill(custom("2026-12-01"))))]) assert.equal(parseReminderSettings(raw, "A04"), EMPTY_REMINDERS);
  const own = { ...custom("2026-12-01"), hiddenMedicalData: "must be dropped" };
  const data = state({ [own.id]: { ...rule("2026-11-30"), extra: "discard" }, "A04:identity:validUntil": rule("2026-11-30"), "business:pit": rule("2026-11-30"), "business:zus": rule("2026-11-30", 3, "25:00") }, [own]);
  const parsed = parseReminderSettings(JSON.stringify(data), "A16");
  assert.deepEqual(Object.keys(parsed.rules), [own.id]);
  assert.deepEqual(Object.keys(parsed.rules[own.id]).sort(), ["daysBefore", "startsOn", "time"]);
  assert.deepEqual(Object.keys(parsed.custom[0]).sort(), ["date", "id", "monthly", "title"]);
  assert.equal(parseReminderSettings(JSON.stringify(data), "unknown"), EMPTY_REMINDERS);
});

test("calendar deep links and reminder UI copy cover all three locales", async () => {
  for (const locale of ["pl", "en", "de"]) {
    const route = parsePhonePath(["calendar"]);
    assert.equal(phonePath(route), "/calendar");
    assert.equal(phoneUrl(locale, route, "A04"), `/${locale}/calendar?persona=A04`);
    const { home } = JSON.parse(await readFile(new URL(`../src/i18n/${locale}/home.json`, import.meta.url), "utf8"));
    for (const [key, value] of Object.entries(home.phone.agenda)) if (typeof value === "string") assert.ok(value.trim(), `${locale}/${key}`);
    for (const kind of ["zus", "pit"]) assert.ok(home.phone.agenda.business[kind]);
  }
  assert.equal(parsePhonePath(["calendar", "extra"]), null);
});
