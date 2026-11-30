import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import test from "node:test";
import { DEMO_PERSONAS, DEMO_REFERENCE_DATE } from "../src/schema/demo-personas.ts";
import { getDemoVehicle } from "../src/schema/demo-vehicles.ts";
import { getDemoDocumentDetails } from "../src/schema/demo-document-details.ts";
import { getDemoDocumentValidity } from "../src/schema/document-validity.ts";
import { getCalendarTasks } from "../src/schema/calendar-tasks.ts";
import { getCommunications } from "../src/schema/phone-communications.ts";

const person = id => DEMO_PERSONAS.find(item => item.id === id);

test("new vehicle owners have matching cards, unique plates, actual images and individual deadlines", async () => {
  const owners = DEMO_PERSONAS.filter(item => item.documents.includes("vehicle"));
  assert.equal(owners.length, 10);
  const registrations = new Set();
  for (const owner of owners) {
    const vehicle = getDemoVehicle(owner.id);
    assert.ok(vehicle && Object.isFrozen(vehicle));
    assert.ok(owner.documents.includes("driving"));
    assert.equal(registrations.has(vehicle.registration), false);
    registrations.add(vehicle.registration);
    const fields = getDemoDocumentDetails(owner.id, "vehicle").fields;
    for (const label of ["model", "registration", "insuranceUntil", "inspectionUntil"]) assert.equal(fields.find(field => field.label === label).value, vehicle[label]);
    await access(new URL(`../public${vehicle.image}`, import.meta.url));
  }
  for (const id of ["A05", "A10", "A14", "A15", "A16"]) {
    assert.ok(person(id).documents.includes("driving") && person(id).documents.includes("vehicle"));
    assert.ok(getCalendarTasks(id, "vehicle").some(task => task.deadlineField === "insuranceUntil"));
  }
});

test("the retired driver's document is expired, not about to expire, across calendar and communication records", () => {
  const retired = person("A10");
  assert.equal(retired.role, "retired");
  const deadline = getDemoDocumentDetails(retired.id, "driving").fields.find(field => field.label === "validUntil").value;
  assert.equal(deadline, "2026-10-31");
  assert.ok(deadline < DEMO_REFERENCE_DATE);
  assert.equal(getDemoDocumentValidity(retired.id, "driving"), "expired");
  assert.equal(getDemoDocumentValidity("A11", "driving"), "valid");
  assert.equal(getCalendarTasks(retired.id, "document")[0].date, deadline);
  const alert = getCommunications("notifications", retired).find(item => item.id === "driving");
  assert.equal(alert.content, "templates.drivingExpired");
  assert.equal(alert.priority, "attention");
  assert.deepEqual(alert.target, { kind: "document", document: "driving" });
  assert.equal(getCommunications("inbox", retired).find(item => item.id === "documents").content, "templates.deadlineExpired");
});

test("medical readers own their vehicles without gaining unassigned personal health cards", () => {
  for (const id of ["A14", "A15", "A19"]) {
    assert.ok(getDemoVehicle(id));
    assert.equal(getDemoDocumentValidity(id, "driving"), "valid");
  }
  assert.equal(person("A15").documents.includes("medical"), false);
  assert.equal(getDemoVehicle("A06"), null);
  assert.equal(getDemoDocumentValidity("A06", "driving"), "unknown");
  assert.equal(getDemoDocumentValidity("__proto__", "driving"), "unknown");
});
