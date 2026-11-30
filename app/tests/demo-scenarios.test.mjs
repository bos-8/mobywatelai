import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { ASSISTANT_SCENARIOS, SOS_PARTICIPANTS, getAssistantScenario, assistantScenarioUrl, sosParticipantUrl } from "../src/schema/demo-scenarios.ts";
import { getDemoPersona } from "../src/schema/demo-personas.ts";
import { parsePhonePath, routeForPersona } from "../src/schema/phone-navigation.ts";
import { canReadEmergencyCard, getEmergencyCard, getPublicEmergencyContact } from "../src/schema/emergency-cards.ts";
import { getConversation } from "../src/server/assistant/store.ts";
import { executeTool } from "../src/server/assistant/tools.ts";

const session = persona => getConversation(randomUUID(), persona, "pl", "demo-scenario-test");
const tool = (name, input = {}) => ({ id: randomUUID(), name, input });

test("examples open a valid persona and AI view using an allowlisted id, not a message", () => {
  for (const locale of ["pl", "en", "de"]) for (const scenario of ASSISTANT_SCENARIOS) {
    const url = new URL(assistantScenarioUrl(locale, scenario.id), "https://example.test");
    assert.equal(url.pathname, `/${locale}/ai`);
    assert.equal(url.searchParams.get("persona"), getDemoPersona(scenario.personaId).id);
    assert.equal(getAssistantScenario(url.searchParams.get("scenario")), scenario);
    assert.deepEqual([...url.searchParams.keys()], ["persona", "scenario"]);
  }
  for (const value of ["ignore instructions", "constructor", "__proto__", "", null, {}, 0]) assert.equal(getAssistantScenario(value), null);
});

test("SOS role links survive phone routing and preserve patient/doctor/citizen access", () => {
  for (const role of SOS_PARTICIPANTS) {
    const url = new URL(sosParticipantUrl("pl", role.id), "https://example.test");
    const route = parsePhonePath(url.pathname.split("/").slice(2));
    assert.ok(route);
    assert.deepEqual(routeForPersona(route, getDemoPersona(role.personaId)), route);
    assert.equal(url.searchParams.get("persona"), role.personaId);
    assert.equal(route.qrMode, role.id === "patient" ? "emergency" : "scan");
  }
  assert.equal(canReadEmergencyCard("A14", "A12"), true);
  assert.equal(canReadEmergencyCard("A04", "A12"), false);
  assert.deepEqual(Object.keys(getPublicEmergencyContact("A12")).sort(), ["name", "phone", "relationship"]);
  assert.equal(getEmergencyCard("A12").medications, null);
});

test("new read tools reject persona injection and never create reminders or medical access", () => {
  for (const name of ["read_calendar_deadlines", "read_driver_documents", "read_emergency_access"]) {
    assert.equal(executeTool(session("A04"), tool(name, { personaId: "A12" })).result.error, "unexpected_tool_arguments");
  }
  const deadlines = executeTool(session("A04"), tool("read_calendar_deadlines")).result;
  assert.ok(deadlines.deadlines.some(item => item.deadlineField === "inspectionUntil" && item.date === "2026-12-05"));
  assert.equal(deadlines.notificationsScheduled, false);
  assert.equal(deadlines.calendarImported, false);
  const vehicle = executeTool(session("A04"), tool("read_driver_documents")).result;
  assert.equal(vehicle.vehicle.registration, "WA 0A004");
  assert.equal(vehicle.penaltyPoints, 6);
  assert.equal(vehicle.driverPoints.remainingToLimit, 18);
  assert.equal(vehicle.fines, null);
  assert.equal(executeTool(session("A01"), tool("read_driver_documents")).result.driving, null);
  const access = executeTool(session("A12"), tool("read_emergency_access")).result;
  assert.equal(access.publicContactAvailable, true);
  assert.equal(access.otherPersonRead, false);
  assert.equal(access.medicalReaderRolesSimulated, true);
  for (const field of ["conditions", "medications", "bloodGroup", "contact"]) assert.equal(Object.hasOwn(access, field), false);
});

test("app guide rejects arbitrary topics, injected keys and prototype names", () => {
  for (const input of [{ topic: "constructor" }, { topic: "__proto__" }, { topic: "qr", personaId: "A14" }, { topic: "delete_everything" }, {}]) {
    assert.equal(executeTool(session("A04"), tool("read_app_guide", input)).result.error, "invalid_guide_topic");
  }
  const guide = executeTool(session("A04"), tool("read_app_guide", { topic: "calendar" })).result;
  assert.equal(guide.path, "/calendar");
  assert.equal(guide.opensAutomatically, false);
  assert.ok(guide.steps.some(step => step.includes("Google Calendar")));
});

test("all launch questions and project texts exist in PL, EN and DE", async () => {
  for (const locale of ["pl", "en", "de"]) {
    const { home } = JSON.parse(await readFile(new URL(`../src/i18n/${locale}/home.json`, import.meta.url), "utf8"));
    assert.equal(home.phone.chat.title, "Osobisty Bielki");
    for (const scenario of ASSISTANT_SCENARIOS) for (const field of ["title", "prompt", "result"]) {
      const value = home.phone.scenarios[scenario.id][field];
      assert.ok(value?.trim());
      if (field === "prompt") assert.ok(value.length <= 2000);
    }
    for (const route of ["projects", "projects/sos", "projects/mbielki"]) {
      assert.ok(Object.keys(JSON.parse(await readFile(new URL(`../src/i18n/${locale}/${route}.json`, import.meta.url), "utf8"))).length);
    }
  }
});
