import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { DEMO_PERSONAS } from "../src/schema/demo-personas.ts";
import { EMERGENCY_CARDS, canReadEmergencyCard, getEmergencyCard, getMissingHealthFields, getPublicEmergencyContact } from "../src/schema/emergency-cards.ts";

test("most personas have a health card and every assigned card has its own immutable fixture", () => {
  const assigned = DEMO_PERSONAS.filter(person => person.documents.includes("medical"));
  assert.ok(assigned.length > DEMO_PERSONAS.length / 2 && assigned.length < DEMO_PERSONAS.length);
  assert.deepEqual(assigned.map(person => person.id).sort(), Object.keys(EMERGENCY_CARDS).sort());
  for (const person of assigned) {
    const card = getEmergencyCard(person.id);
    assert.equal(card, getEmergencyCard(person.id));
    assert.ok(Object.isFrozen(card));
    for (const group of ["conditions", "medications", "allergies"]) if (card[group]) assert.ok(Object.isFrozen(card[group]));
    if (card.contact) {
      assert.ok(Object.isFrozen(card.contact));
      assert.equal(card.contact.reference, `ICE-${person.id}`);
      if (card.contact.phone) assert.match(card.contact.phone, /^\+48 000 000 \d{3}$/);
    }
  }
});

test("missing information is distinct from an explicit report of no conditions, drugs or allergies", () => {
  assert.deepEqual(getMissingHealthFields(getEmergencyCard("A03")), []);
  assert.deepEqual(getEmergencyCard("A03").conditions, []);
  assert.deepEqual(getMissingHealthFields(getEmergencyCard("A04")), ["conditions", "medications", "allergies", "bloodGroup", "contact"]);
  assert.deepEqual(getMissingHealthFields(getEmergencyCard("A10")), ["medications", "allergies", "bloodGroup", "contactPhone"]);
  assert.deepEqual(getMissingHealthFields(getEmergencyCard("A12")), ["medications"]);
  assert.deepEqual(getMissingHealthFields(null), []);
});

test("medical information stays limited to the owner and medical roles with sharing enabled", () => {
  for (const subject of DEMO_PERSONAS) for (const reader of DEMO_PERSONAS) {
    const expected = Boolean(getEmergencyCard(subject.id)?.sharingEnabled) && (reader.id === subject.id || ["A14", "A15", "A19"].includes(reader.id));
    assert.equal(canReadEmergencyCard(reader.id, subject.id), expected, `${reader.id} reading ${subject.id}`);
  }
  assert.equal(canReadEmergencyCard("A04", "A12"), false);
  assert.equal(canReadEmergencyCard("A14", "A17"), false);
  assert.equal(canReadEmergencyCard("A17", "A17"), false);
});

test("only the opted-in senior exposes a public contact projection without medical details", () => {
  const expected = { name: "Magdalena Krawczyk", relationship: "daughter", phone: "+48 000 000 012" };
  assert.deepEqual(getPublicEmergencyContact("A12"), expected);
  assert.ok(Object.isFrozen(getPublicEmergencyContact("A12")));
  assert.deepEqual(getEmergencyCard("A12").conditions, ["dementia"]);
  assert.equal(getEmergencyCard("A12").publicContactEnabled, true);
  for (const person of DEMO_PERSONAS) {
    const contact = getPublicEmergencyContact(person.id);
    if (person.id !== "A12") assert.equal(contact, null, person.id);
    if (contact) assert.deepEqual(Object.keys(contact).sort(), ["name", "phone", "relationship"]);
  }
});

test("unknown, unassigned and prototype-property IDs never return health information or public contacts", () => {
  for (const id of ["A02", "A06", "A15", "A18", "A20", "constructor", "__proto__", null, {}, 12]) {
    assert.equal(getEmergencyCard(id), null);
    assert.equal(getPublicEmergencyContact(id), null);
    assert.equal(canReadEmergencyCard("A14", id), false);
  }
  assert.equal(canReadEmergencyCard("unknown", "A12"), false);
});

test("all health data, completion notices and public-contact messages have PL, EN and DE translations", async () => {
  for (const locale of ["pl", "en", "de"]) {
    const { home } = JSON.parse(await readFile(new URL(`../src/i18n/${locale}/home.json`, import.meta.url), "utf8"));
    for (const key of ["completeTitle", "missingIntro", "missingCount", "seniorHint", "publicContactNotice"]) assert.ok(home.health[key]?.trim(), `${locale}/${key}`);
    for (const key of ["publicContactTitle", "publicContactHint", "publicContactOwnHint", "notProvided", "noneDeclared"]) assert.ok(home.qr[key]?.trim(), `${locale}/${key}`);
    for (const card of Object.values(EMERGENCY_CARDS)) {
      for (const group of ["conditions", "medications", "allergies"]) for (const item of card[group] || []) assert.ok(home.qr[group][item]?.trim(), `${locale}/${group}/${item}`);
      for (const field of getMissingHealthFields(card)) assert.ok(home.qr.fields[field]?.trim(), `${locale}/fields/${field}`);
      if (card.contact) assert.ok(home.qr.relationships[card.contact.relationship]?.trim());
    }
  }
});
