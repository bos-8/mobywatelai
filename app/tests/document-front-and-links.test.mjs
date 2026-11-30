import assert from "node:assert/strict";
import test from "node:test";
import { createAppLaunchUrl } from "../src/schema/app-launch-url.ts";
import { ASSISTANT_SCENARIOS, SOS_PARTICIPANTS, assistantScenarioUrl, sosParticipantUrl } from "../src/schema/demo-scenarios.ts";
import { DEMO_PERSONAS } from "../src/schema/demo-personas.ts";
import { getDemoDocumentHolder } from "../src/schema/demo-document-holders.ts";
import { getDemoDocumentDetails } from "../src/schema/demo-document-details.ts";
import { HOME_PHONE_ROUTE, parsePhonePath, phoneUrl } from "../src/schema/phone-navigation.ts";

test("launch QR targets follow the public origin, scheme and port while retaining role and example", () => {
  for (const origin of ["https://dev.mobywatelai.local:3000", "http://192.168.1.23:3000", "https://service.example.eu-central-1.cs.amazonlightsail.com", "https://www.example.test"]) {
    for (const locale of ["pl", "en", "de"]) {
      const paths = [...SOS_PARTICIPANTS.map(role => sosParticipantUrl(locale, role.id)), ...ASSISTANT_SCENARIOS.map(scenario => assistantScenarioUrl(locale, scenario.id))];
      for (const path of paths) {
        const url = new URL(createAppLaunchUrl(path, origin));
        assert.equal(url.origin, origin);
        assert.equal(url.pathname + url.search, path);
        assert.ok(url.searchParams.get("persona"));
      }
    }
  }
});

test("launch links reject external targets, embedded credentials and non-web origins", () => {
  for (const [path, origin] of [["//other.example.test/pl", "https://app.example.test"], ["/\\other.example.test/pl", "https://app.example.test"], ["https://other.example.test/pl", "https://app.example.test"], ["/pl", "javascript:alert(1)"], ["/pl", "ftp://app.example.test"], ["/pl", "https://user:password@app.example.test"], ["relative/path", "https://app.example.test"]]) {
    assert.throws(() => createAppLaunchUrl(path, origin));
  }
});

test("normalizing a known AI example preserves it for reload and sharing", () => {
  const route = parsePhonePath(["ai"]);
  for (const example of ASSISTANT_SCENARIOS) assert.equal(phoneUrl("pl", route, example.personaId, example.id), assistantScenarioUrl("pl", example.id));
  assert.equal(phoneUrl("pl", route, "A04", "unknown"), "/pl/ai?persona=A04");
  assert.equal(phoneUrl("pl", route, "A12", "pesel"), "/pl/ai?persona=A12");
  assert.equal(phoneUrl("pl", HOME_PHONE_ROUTE, "A04", "pesel"), "/pl?persona=A04");
});

test("document fronts have immutable fictional names and a masked PESEL, never a full identifier", () => {
  for (const person of DEMO_PERSONAS) {
    const holder = getDemoDocumentHolder(person.id);
    assert.ok(Object.isFrozen(holder));
    assert.equal(getDemoDocumentHolder(person.id), holder);
    assert.equal(`${holder.givenNames} ${holder.surname}`, person.name);
    assert.equal(holder.peselMasked.length, 11);
    assert.doesNotMatch(holder.peselMasked, /^\d{11}$/);
    assert.ok(holder.birthPlace && holder.identityIssuedOn);
    if (person.documents.includes("driving")) {
      const fields = getDemoDocumentDetails(person.id, "driving").fields;
      for (const key of ["givenNames", "surname", "birthPlace"]) assert.equal(fields.find(field => field.label === key).value, holder[key]);
      assert.equal(fields.find(field => field.label === "birthDate").value, person.birthDate);
      assert.ok(fields.find(field => field.label === "issuer").value.includes(person.city));
    }
  }
  assert.equal(getDemoDocumentHolder("A18").citizenship, "ukraine");
  for (const value of [null, {}, "A20", "constructor", "__proto__"]) assert.equal(getDemoDocumentHolder(value), null);
});
