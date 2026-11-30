import assert from "node:assert/strict";
import test from "node:test";
import { DEMO_PERSONAS } from "../src/schema/demo-personas.ts";
import { getDemoDocumentDetails } from "../src/schema/demo-document-details.ts";
import { getDemoDocumentValidity } from "../src/schema/document-validity.ts";
import { getCalendarTasks } from "../src/schema/calendar-tasks.ts";
import { canReadEmergencyCard } from "../src/schema/emergency-cards.ts";
import { HOME_PHONE_ROUTE, parsePhonePath, phoneUrl, routeForPersona } from "../src/schema/phone-navigation.ts";
import { createDocumentQr, createQrFallback, parsePersonQr, parseQrFallback } from "../src/schema/qr.ts";

test("one doctoral student can open and present her assigned card without gaining medical privileges", () => {
  const owners = DEMO_PERSONAS.filter(person => person.documents.includes("doctoral"));
  assert.deepEqual(owners.map(person => person.id), ["A16"]);
  const owner = owners[0], document = getDemoDocumentDetails(owner.id, "doctoral");
  assert.equal(document.fields.find(field => field.label === "yearOfStudy").value, "3");
  assert.equal(document.fields.find(field => field.label === "validUntil").value, "2027-03-31");
  assert.equal(getDemoDocumentValidity(owner.id, "doctoral"), "valid");
  assert.ok(getCalendarTasks(owner.id, "document").some(task => task.documentKind === "doctoral" && task.date === "2027-03-31"));
  const route = parsePhonePath(["documents", "doctoral"]);
  assert.equal(phoneUrl("pl", routeForPersona(route, owner), owner.id), "/pl/documents/doctoral?persona=A16");
  assert.deepEqual(routeForPersona(route, DEMO_PERSONAS[0]), HOME_PHONE_ROUTE);
  assert.equal(getDemoDocumentDetails("A04", "doctoral"), null);
  const qr = createDocumentQr("doctoral", owner.id);
  assert.deepEqual(parsePersonQr(parseQrFallback(createQrFallback(qr))), { kind: "document", personaId: "A16", documentKind: "doctoral" });
  assert.equal(canReadEmergencyCard("A16", "A12"), false);
});
