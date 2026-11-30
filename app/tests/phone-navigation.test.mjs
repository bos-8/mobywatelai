import assert from "node:assert/strict";
import test from "node:test";
import { DEMO_PERSONAS } from "../src/schema/demo-personas.ts";
import { HOME_PHONE_ROUTE, parsePhonePath, phonePath, phonePersona, phoneUrl, routeForPersona } from "../src/schema/phone-navigation.ts";

test("every assigned card and QR URL round-trips without embedding personal data or QR contents", () => {
  for (const person of DEMO_PERSONAS) for (const kind of person.documents) {
    for (const path of [`/documents/${kind}`, `/documents/${kind}/qr`, `/qr/document/${kind}`, `/qr/show/${kind}`]) {
      const route = parsePhonePath(path.split("/").filter(Boolean));
      assert.ok(route, path);
      assert.equal(phonePath(route), path);
      const url = new URL(phoneUrl("pl", route, person.id), "https://example.invalid");
      assert.equal(url.search, `?persona=${person.id}`);
      assert.equal(url.pathname, `/pl${path}`);
      assert.equal(phonePersona(url.searchParams.get("persona")), person);
    }
  }
});

test("only known navigation screens and exact path shapes are accepted", () => {
  for (const path of ["", "/services", "/tasks", "/calendar", "/ai", "/more", "/qr", "/qr/scan", "/qr/manual", "/inbox", "/notifications", "/inbox/welcome", "/inbox/documents", "/inbox/security", "/notifications/identity", "/notifications/health", "/notifications/safety"]) {
    assert.equal(phonePath(parsePhonePath(path.split("/").filter(Boolean))), path);
  }
  for (const path of ["/unknown", "/documents", "/documents/toString", "/qr/show", "/qr/manual/identity", "/qr/show/identity/extra", "/services/extra", "/documents/identity/qr/extra", "/inbox/unknown", "/notifications/welcome", "/inbox/identity", "/notifications/health/extra", "/inbox/__proto__"]) {
    assert.equal(parsePhonePath(path.split("/").filter(Boolean)), null, path);
  }
});

test("unknown personas fall back safely and incompatible document views reset", () => {
  for (const value of [null, "unknown", "__proto__", "a04", "A04<script>"]) assert.equal(phonePersona(value).id, "A04");
  const person = phonePersona("A02");
  assert.equal(phonePath(routeForPersona(parsePhonePath(["notifications", "health"]), person)), "/notifications");
  assert.equal(phonePath(routeForPersona(parsePhonePath(["notifications", "health"]), phonePersona("A04"))), "/notifications/health");
  assert.equal(routeForPersona(parsePhonePath(["documents", "medical"]), person), HOME_PHONE_ROUTE);
  assert.equal(phonePath(routeForPersona(parsePhonePath(["qr", "show", "medical"]), person)), "/qr/show/identity");
  assert.equal(phonePath(routeForPersona(parsePhonePath(["qr", "show", "medical"]), phonePersona("A17"))), "/qr/show/identity");
  assert.equal(phonePath(routeForPersona(parsePhonePath(["qr", "show", "medical"]), phonePersona("A12"))), "/qr/show/medical");
  assert.equal(phonePath(routeForPersona(parsePhonePath(["documents", "identity"]), person)), "/documents/identity");
});
