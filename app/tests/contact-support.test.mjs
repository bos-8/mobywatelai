import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { DEMO_PERSONAS } from "../src/schema/demo-personas.ts";
import { getDemoContactDetails, getDemoMailEnvelope } from "../src/schema/demo-contact-details.ts";
import { getEmergencyCard, getPublicCaregiverNote, getPublicEmergencyContact, canReadEmergencyCard } from "../src/schema/emergency-cards.ts";
import { getEmergencySupport } from "../src/schema/emergency-support.ts";
import { getConversation } from "../src/server/assistant/store.ts";
import { executeTool } from "../src/server/assistant/tools.ts";

test("each persona has a unique fictional email, and 14 of 19 have their own phone distinct from ICE", () => {
  const contacts = DEMO_PERSONAS.map(person => getDemoContactDetails(person.id));
  assert.equal(contacts.length, 19);
  assert.equal(new Set(contacts.map(contact => contact.email)).size, 19);
  assert.equal(contacts.filter(contact => contact.phone).length, 14);
  for (const person of DEMO_PERSONAS) {
    const contact = getDemoContactDetails(person.id);
    assert.ok(Object.isFrozen(contact));
    assert.match(contact.email, /^[a-z0-9.]+@example\.test$/);
    if (contact.phone) {
      assert.match(contact.phone, /^\+48 000 100 \d{3}$/);
      assert.notEqual(contact.phone, getEmergencyCard(person.id)?.contact?.phone);
    } else assert.equal(contact.phone, null);
  }
});

test("mail envelopes use the selected owner's address and never manufacture missing IDs", () => {
  for (const person of DEMO_PERSONAS) for (const id of ["welcome", "documents", "security"]) {
    const envelope = getDemoMailEnvelope(person.id, id);
    assert.equal(envelope.to, getDemoContactDetails(person.id).email);
    assert.match(envelope.from, /^[a-z]+@example\.test$/);
    assert.ok(Object.isFrozen(envelope));
  }
  for (const invalid of [null, {}, 12, "A20", "constructor", "__proto__"]) {
    assert.equal(getDemoContactDetails(invalid), null);
    assert.equal(getDemoMailEnvelope(invalid, "welcome"), null);
    assert.equal(getDemoMailEnvelope("A04", invalid), null);
    assert.deepEqual(getEmergencySupport(invalid, "pl"), { message: null, note: null });
  }
  assert.equal(getDemoMailEnvelope("A04", "health"), null);
});

test("ten profiles have localised, unsent message drafts addressed to their existing ICE contact", () => {
  const expected = ["A01", "A03", "A05", "A08", "A11", "A12", "A13", "A14", "A16", "A19"];
  for (const locale of ["pl", "en", "de"]) {
    assert.deepEqual(DEMO_PERSONAS.filter(person => getEmergencySupport(person.id, locale).message).map(person => person.id), expected);
    for (const person of DEMO_PERSONAS) {
      const message = getEmergencySupport(person.id, locale).message;
      if (!message) continue;
      const card = getEmergencyCard(person.id);
      assert.equal(message.recipientName, card.contact.name);
      assert.equal(message.recipientPhone, card.contact.phone);
      assert.ok(message.text.includes(person.name));
      assert.ok(!message.text.includes("{name}"));
      assert.match(message.text, /\[[^\]]+\]/, "location must remain an explicit placeholder");
      assert.ok(Object.isFrozen(message));
      assert.deepEqual(Object.keys(message).sort(), ["recipientName", "recipientPhone", "text"]);
    }
  }
  assert.deepEqual(getEmergencySupport("A12", "invalid"), getEmergencySupport("A12", "pl"));
});

test("public caregiver note is a separate, nonclinical projection with no message or medical details", () => {
  const note = getPublicCaregiverNote("A12");
  assert.ok(Object.isFrozen(note));
  assert.deepEqual(Object.keys(note).sort(), ["author", "key", "relationship"]);
  assert.deepEqual(Object.keys(getPublicEmergencyContact("A12")).sort(), ["name", "phone", "relationship"]);
  for (const person of DEMO_PERSONAS) for (const locale of ["pl", "en", "de"]) {
    const support = getEmergencySupport(person.id, locale, true);
    assert.equal(support.message, null);
    if (person.id !== "A12") {
      assert.equal(getPublicCaregiverNote(person.id), null);
      assert.equal(support.note, null);
    } else {
      assert.equal(support.note.author, "Magdalena Krawczyk");
      assert.equal(support.note.relationship, "daughter");
      assert.equal(support.note.public, true);
      assert.match(support.note.text, /Pani Ireno/);
      assert.doesNotMatch(support.note.text, /demen|lamotrig|metformin|amlodipin|Rh\+|@example/i);
      assert.deepEqual(Object.keys(support.note).sort(), ["author", "public", "relationship", "text"]);
      assert.ok(Object.isFrozen(support.note));
    }
  }
  assert.equal(canReadEmergencyCard("A04", "A12"), false);
  assert.equal(canReadEmergencyCard("A14", "A12"), true);
  assert.equal(canReadEmergencyCard("A14", "A17"), false);
});

test("private family notes stay in the medical scope and are translated in all supported languages", async () => {
  const expected = ["A12", "A13", "A16"];
  for (const locale of ["pl", "en", "de"]) {
    assert.deepEqual(DEMO_PERSONAS.filter(person => getEmergencySupport(person.id, locale).note).map(person => person.id), expected);
    const { home } = JSON.parse(await readFile(new URL(`../src/i18n/${locale}/home.json`, import.meta.url), "utf8"));
    for (const value of Object.values(home.health.support)) assert.ok(value.trim());
    for (const key of ["fromEmail", "toEmail"]) assert.ok(home.phone.communications[key]?.trim());
    for (const id of expected) {
      const support = getEmergencySupport(id, locale);
      assert.ok(support.note.text.length > 80);
      assert.equal(support.note.public, id === "A12");
      assert.ok(Object.isFrozen(getEmergencyCard(id).caregiverNote));
    }
  }
});

test("assistant reads the owner's localised note and draft, rejects another subject, and performs no delivery", () => {
  const current = getConversation(randomUUID(), "A12", "pl", "contact-support-test");
  const result = executeTool(current, { id: "health", name: "read_health_card", input: {} }).result;
  assert.match(result.support.note.text, /Pani Ireno/);
  assert.equal(result.support.message.recipientName, "Magdalena Krawczyk");
  assert.equal(result.editingSupported, false);
  assert.equal(current.pending, null);
  assert.deepEqual(executeTool(current, { id: "another", name: "read_health_card", input: { personaId: "A16" } }).result, { error: "unexpected_tool_arguments" });
  const access = executeTool(current, { id: "access", name: "read_emergency_access", input: {} }).result;
  assert.equal(access.publicCaregiverNoteAvailable, true);
  const other = getConversation(randomUUID(), "A16", "en", "contact-support-test");
  assert.equal(executeTool(other, { id: "access", name: "read_emergency_access", input: {} }).result.publicCaregiverNoteAvailable, false);
  assert.equal(executeTool(other, { id: "health", name: "read_health_card", input: {} }).result.support.note.author, "Joanna Zając");
});
