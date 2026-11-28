import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { DEMO_PERSONAS } from "../src/schema/demo-personas.ts";
import { getDocumentValidity } from "../src/schema/demo-documents.ts";
import { getDemoDocumentDetails } from "../src/schema/demo-document-details.ts";

const assigned = DEMO_PERSONAS.flatMap(person => person.documents
  .filter(kind => kind !== "identity" && kind !== "medical")
  .map(kind => ({ person, kind })));

test("every assigned secondary card has stable immutable details and a unique document number", () => {
  const numbers = new Set();
  for (const { person, kind } of assigned) {
    const details = getDemoDocumentDetails(person.id, kind);
    assert.ok(details, `${person.id}/${kind}`);
    assert.equal(details, getDemoDocumentDetails(person.id, kind));
    assert.equal(numbers.has(details.number), false);
    numbers.add(details.number);
    assert.ok(details.fields.length >= 4);
    assert.ok(Object.isFrozen(details) && Object.isFrozen(details.fields));
    assert.throws(() => { details.fields[0].value = "changed"; }, TypeError);
    for (const field of details.fields) if (field.format === "date") assert.notEqual(getDocumentValidity(field.value), "unknown");
  }
});

test("unassigned and unknown cards never expose another person's details", () => {
  for (const [person, kind] of [["A01", "driving"], ["A06", "vehicle"], ["A04", "professional"], ["A20", "school"], ["__proto__", "constructor"], [null, "school"], ["A01", null], ["A01", {}]]) {
    assert.equal(getDemoDocumentDetails(person, kind), null);
  }
});

test("document types expose distinct fields and role-specific driving and family information", () => {
  const shapes = new Map();
  for (const { person, kind } of assigned) if (!shapes.has(kind)) shapes.set(kind, getDemoDocumentDetails(person.id, kind).fields.map(field => field.label).join(","));
  assert.equal(new Set(shapes.values()).size, shapes.size);
  const value = (person, kind, label) => getDemoDocumentDetails(person, kind).fields.find(field => field.label === label)?.value;
  assert.equal(value("A02", "driving", "documentType"), "temporary");
  assert.equal(value("A08", "driving", "categories"), "B / C / CE");
  assert.equal(value("A04", "driving", "categories"), "B");
  assert.notEqual(value("A01", "family", "familyRole"), value("A05", "family", "familyRole"));
});

test("all field labels and translated values are available in PL, EN and DE", async () => {
  for (const locale of ["pl", "en", "de"]) {
    const { home } = JSON.parse(await readFile(new URL(`../src/i18n/${locale}/home.json`, import.meta.url), "utf8"));
    const messages = home.phone.documentDetails;
    for (const key of ["back", "showQr", "showEmergencyQr"]) assert.ok(messages[key]?.trim());
    for (const { person, kind } of assigned) for (const field of getDemoDocumentDetails(person.id, kind).fields) {
      assert.ok(messages.fields[field.label]?.trim(), `${locale}/fields/${field.label}`);
      if (field.format === "message") assert.ok(messages.values[field.value]?.trim(), `${locale}/values/${field.value}`);
    }
    assert.ok(messages.fields.sharing && messages.values.enabled && messages.values.disabled);
  }
});
