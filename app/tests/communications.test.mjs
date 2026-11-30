import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import test from "node:test";
import { DEMO_PERSONAS } from "../src/schema/demo-personas.ts";
import { getCommunications, isCommunicationItem } from "../src/schema/phone-communications.ts";
import { getCalendarTasks } from "../src/schema/calendar-tasks.ts";
import { PESEL_RESERVATIONS } from "../src/schema/demo-citizen-check.ts";
import { getEmergencyCard } from "../src/schema/emergency-cards.ts";
import { parsePhonePath, phonePath, routeForPersona } from "../src/schema/phone-navigation.ts";

const person = id => DEMO_PERSONAS.find(item => item.id === id);
// Use next-intl's core formatter without requiring a running Next request.
const { createTranslator } = createRequire(import.meta.resolve("next-intl"))("use-intl/core");

test("all nineteen profiles have a different personal message and immutable, stable records", () => {
  const subjects = new Set();
  for (const persona of DEMO_PERSONAS) {
    const inbox = getCommunications("inbox", persona);
    subjects.add(inbox.find(item => item.id === "welcome").content);
    assert.equal(getCommunications("inbox", persona), inbox);
    assert.ok(Object.isFrozen(inbox));
    for (const view of ["inbox", "notifications"]) {
      const items = getCommunications(view, persona);
      assert.ok(items.length >= 2);
      assert.equal(new Set(items.map(item => item.id)).size, items.length);
      for (const item of items) {
        assert.ok(Object.isFrozen(item) && Object.isFrozen(item.target));
        if (item.target.kind === "document") assert.ok(persona.documents.includes(item.target.document));
        if (item.documentKind) assert.ok(persona.documents.includes(item.documentKind));
        assert.ok(Number.isFinite(Date.parse(item.date)));
        assert.ok(isCommunicationItem(view, item.id));
        assert.equal(phonePath(parsePhonePath([view, item.id])), `/${view}/${item.id}`);
      }
      assert.ok(items.every((item, index) => item.priority !== "attention" || items.slice(0, index).every(previous => previous.priority === "attention")));
    }
  }
  assert.equal(subjects.size, 19);
});

test("personal alerts use actual deadlines and never offer documents the person does not have", () => {
  for (const persona of DEMO_PERSONAS) {
    const deadlines = [...getCalendarTasks(persona.id, "document"), ...getCalendarTasks(persona.id, "vehicle")];
    for (const view of ["inbox", "notifications"]) for (const item of getCommunications(view, persona)) {
      if (item.deadline) assert.ok(deadlines.some(task => task.documentKind === item.documentKind && task.date === item.deadline && task.deadlineField === item.deadlineField));
    }
  }
  const driving = getCommunications("notifications", person("A02")).find(item => item.id === "driving");
  assert.equal(driving.content, "templates.temporaryDriving");
  assert.equal(driving.deadline, "2026-12-20");
  const car = getCommunications("notifications", person("A04")).find(item => item.id === "vehicle");
  assert.equal(car.deadlineField, "inspectionUntil");
  assert.equal(car.deadline, "2026-12-05");
  assert.equal(getCommunications("notifications", person("A06")).some(item => item.id === "health" || item.id === "vehicle"), false);
});

test("PESEL messages retain reserved, unreserved and unknown as separate states", () => {
  for (const persona of DEMO_PERSONAS) {
    const state = PESEL_RESERVATIONS[persona.id];
    for (const [view, id] of [["inbox", "security"], ["notifications", "safety"]]) {
      const message = getCommunications(view, persona).find(item => item.id === id);
      assert.equal(message.content, `templates.${state === true ? "peselReserved" : state === false ? "peselUnreserved" : "peselUnknown"}`);
      assert.equal(message.priority === "attention", state === false);
    }
  }
});

test("health alerts distinguish missing data, full fields, public ICE and intentional privacy", () => {
  const health = id => getCommunications("notifications", person(id)).find(item => item.id === "health");
  assert.equal(health("A04").content, "templates.healthMissing");
  assert.equal(health("A14").content, "templates.healthReady");
  assert.equal(health("A12").content, "templates.healthIce");
  assert.equal(health("A17").content, "templates.healthPrivate");
  assert.equal(health("A17").priority, "info");
  assert.equal(health("A15"), undefined);
  assert.equal(getEmergencyCard("A12").medications, null);
});

test("unavailable notification links reset safely when changing persona", () => {
  for (const id of ["vehicle", "driving", "health", "education", "family", "professional", "residence"]) {
    const route = parsePhonePath(["notifications", id]);
    assert.ok(route);
    assert.equal(phonePath(routeForPersona(route, person("A06"))), "/notifications");
  }
  const vehicle = parsePhonePath(["notifications", "vehicle"]);
  assert.equal(phonePath(routeForPersona(vehicle, person("A04"))), "/notifications/vehicle");
  for (const id of ["constructor", "__proto__", "A20", ""]) assert.deepEqual(getCommunications("notifications", { id }), []);
  assert.deepEqual(getCommunications("notifications", { ...person("A06"), documents: ["identity", "medical", "vehicle"] }), getCommunications("notifications", person("A06")));
});

test("every reachable message formats all fields in Polish, English and German", async () => {
  for (const locale of ["pl", "en", "de"]) {
    const messages = JSON.parse(await readFile(new URL(`../src/i18n/${locale}/home.json`, import.meta.url), "utf8"));
    const t = createTranslator({ locale, messages, namespace: "home.phone.communications", onError: error => { throw error; } });
    for (const persona of DEMO_PERSONAS) for (const view of ["inbox", "notifications"]) for (const item of getCommunications(view, persona)) {
      for (const field of ["sender", "title", "preview", "body", "action"]) {
        const value = t(`${item.content}.${field}`, { name: persona.name, city: persona.city, document: "document", documentCount: 3, count: 2, missing: "missing fields", deadline: "5.12.2026", deadlineLabel: "validity", vehicle: "car", registration: "WA 0A004", contact: "contact" });
        assert.ok(value.trim());
        assert.equal(value.includes("undefined"), false);
      }
    }
  }
});
