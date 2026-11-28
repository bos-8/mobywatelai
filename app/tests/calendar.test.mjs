import assert from "node:assert/strict";
import test from "node:test";
import { DEMO_PERSONAS } from "../src/schema/demo-personas.ts";
import { getDemoIdentityDocument } from "../src/schema/demo-documents.ts";
import { getDemoDocumentDetails } from "../src/schema/demo-document-details.ts";
import { getCalendarTasks } from "../src/schema/calendar-tasks.ts";
import { createGoogleCalendarUrl } from "../src/schema/google-calendar.ts";

test("every persona has calendar deadlines derived only from their assigned documents", () => {
  for (const persona of DEMO_PERSONAS) {
    const documents = getCalendarTasks(persona.id, "document");
    assert.ok(documents.length > 0, persona.id);
    const all = [...documents, ...getCalendarTasks(persona.id, "vehicle")];
    const identifiers = new Set();
    for (const task of all) {
      assert.ok(persona.documents.includes(task.documentKind));
      assert.ok(task.id.startsWith(`${persona.id}:`));
      assert.equal(identifiers.has(task.id), false); identifiers.add(task.id);
      const sourceDate = task.documentKind === "identity" ? getDemoIdentityDocument(persona.id).validUntil :
        getDemoDocumentDetails(persona.id, task.documentKind).fields.find(field => field.label === task.deadlineField).value;
      assert.equal(task.date, sourceDate);
      assert.ok(["validUntil", "inspectionUntil", "insuranceUntil"].includes(task.deadlineField));
    }
    assert.equal(getCalendarTasks(persona.id, "vehicle").length > 0, persona.documents.includes("vehicle"));
    assert.deepEqual(documents.map(task => task.date), documents.map(task => task.date).toSorted());
  }
});

test("vehicle inspection and insurance retain their distinct actual fixture deadlines", () => {
  assert.deepEqual(getCalendarTasks("A04", "vehicle").map(({ deadlineField, date }) => ({ deadlineField, date })), [
    { deadlineField: "inspectionUntil", date: "2026-12-05" },
    { deadlineField: "insuranceUntil", date: "2027-03-31" },
  ]);
  assert.equal(getCalendarTasks("A04", "document")[0].date, "2026-12-12");
});

test("unknown profiles never fall back and medical, issue and completion data are excluded", () => {
  for (const id of [undefined, null, {}, 1, "A00", "A19", "__proto__", "constructor"]) {
    assert.deepEqual(getCalendarTasks(id, "document"), []);
  }
  assert.deepEqual(getCalendarTasks("A04", "unknown"), []);
  for (const persona of DEMO_PERSONAS) {
    const tasks = getCalendarTasks(persona.id, "document");
    assert.ok(tasks.every(task => task.documentKind !== "medical"));
    assert.ok(tasks.every(task => !["issuedOn", "completedOn"].includes(task.deadlineField)));
    assert.doesNotMatch(JSON.stringify(tasks), /lamotrigine|epilepsy|insulin|bloodGroup|ICE-|DEMO-.*-ID-/);
  }
});

test("calendar task reads are immutable and do not change document fixtures", () => {
  const before = JSON.stringify(DEMO_PERSONAS);
  const tasks = getCalendarTasks("A04", "vehicle");
  assert.ok(Object.isFrozen(tasks) && tasks.every(Object.isFrozen));
  assert.throws(() => { tasks[0].date = "2099-01-01"; }, TypeError);
  assert.throws(() => { tasks.push({}); }, TypeError);
  assert.deepEqual(tasks, getCalendarTasks("A04", "vehicle"));
  assert.equal(JSON.stringify(DEMO_PERSONAS), before);
});

test("Google event links safely encode Unicode and punctuation without redirect or query injection", () => {
  const title = 'Łódź & termin? <script> " # 🗓';
  const description = 'Profil: Anna\nNie przedłuża terminu. &attendees=foreign@example.invalid';
  const url = new URL(createGoogleCalendarUrl({ title, description, date: "2026-12-12" }));
  assert.equal(url.origin, "https://calendar.google.com");
  assert.equal(url.pathname, "/calendar/r/eventedit");
  assert.equal(url.searchParams.get("action"), "TEMPLATE");
  assert.equal(url.searchParams.get("text"), title);
  assert.equal(url.searchParams.get("details"), description);
  assert.equal(url.searchParams.has("attendees"), false);
  assert.equal(url.searchParams.get("stz"), "Europe/Warsaw");
  assert.equal(url.searchParams.get("etz"), "Europe/Warsaw");
  assert.equal(url.hash, "");
});

test("all-day event dates remain on the deadline with an exclusive next-day end", () => {
  for (const [date, end] of [
    ["2026-12-12", "20261213"], ["2026-12-31", "20270101"],
    ["2028-02-28", "20280229"], ["2028-02-29", "20280301"],
    ["2026-03-29", "20260330"], ["2026-10-25", "20261026"],
  ]) {
    const url = new URL(createGoogleCalendarUrl({ title: "Task", description: "Deadline", date }));
    assert.equal(url.searchParams.get("dates"), `${date.replaceAll("-", "")}/${end}`);
  }
});

test("invalid dates and oversized event fields cannot produce a Google link", () => {
  const base = { title: "Task", description: "Deadline", date: "2026-12-12" };
  for (const date of [null, "", "2026-02-30", "2026-13-01", "2026-12-12T23:59:00Z", "invalid", "9999-12-31"]) {
    assert.throws(() => createGoogleCalendarUrl({ ...base, date }), /Invalid calendar event/);
  }
  for (const fields of [{ title: " " }, { title: "x".repeat(241) }, { description: "x".repeat(2001) }, { description: null }]) {
    assert.throws(() => createGoogleCalendarUrl({ ...base, ...fields }), /Invalid calendar event/);
  }
});

test("preparing a calendar URL never contacts Google or creates an event", () => {
  const original = globalThis.fetch;
  globalThis.fetch = () => { throw new Error("Unexpected network access"); };
  try { assert.ok(createGoogleCalendarUrl({ title: "Task", description: "Deadline", date: "2026-12-12" }).startsWith("https://calendar.google.com/")); }
  finally { globalThis.fetch = original; }
});
