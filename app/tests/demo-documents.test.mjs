import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { DEMO_PERSONAS, DEMO_REFERENCE_DATE } from "../src/schema/demo-personas.ts";
import { DEMO_IDENTITY_DOCUMENTS_VERSION, getDemoIdentityDocument, getDocumentValidity } from "../src/schema/demo-documents.ts";

test("all 19 people have a unique, clearly fictional identity number and explicit expiry", () => {
  const numbers = new Set();
  assert.equal(DEMO_PERSONAS.length, 19);
  assert.ok(DEMO_IDENTITY_DOCUMENTS_VERSION);
  for (const persona of DEMO_PERSONAS) {
    const document = getDemoIdentityDocument(persona.id);
    assert.ok(persona.documents.includes("identity"));
    assert.equal(document.number, `DEMO-${persona.id}-ID-01`);
    assert.equal(numbers.has(document.number), false);
    numbers.add(document.number);
    assert.match(document.validUntil, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(getDocumentValidity(document.validUntil), "valid");
  }
});

test("document data is stable and immutable across repeated reads", () => {
  for (const persona of DEMO_PERSONAS) {
    const document = getDemoIdentityDocument(persona.id);
    assert.equal(document, getDemoIdentityDocument(persona.id));
    assert.equal(Object.isFrozen(document), true);
    assert.throws(() => { document.number = "changed-by-model"; }, TypeError);
    assert.throws(() => { document.validUntil = "2099-01-01"; }, TypeError);
  }
});

test("unknown or prototype-property identities never fall back to someone else's document", () => {
  for (const id of [null, undefined, 1, {}, "", "A00", "A20", "a01", "__proto__", "constructor", "toString"]) {
    assert.equal(getDemoIdentityDocument(id), null);
  }
});

test("validity distinguishes future expiry, the final calendar day and expiry in the past", () => {
  assert.equal(getDocumentValidity("2026-11-29", "2026-11-28"), "valid");
  assert.equal(getDocumentValidity("2026-11-28", "2026-11-28"), "expires_today");
  assert.equal(getDocumentValidity("2026-11-27", "2026-11-28"), "expired");
});

test("missing and malformed expiry values remain unknown, never permanently valid", () => {
  for (const date of [null, undefined, "", 0, {}, "2026-02-29", "2026-04-31", "2026-13-01", "2026-11-00", "2026-1-01", "2026-11-28T23:59:59Z", " 2026-11-28", "invalid"]) {
    assert.equal(getDocumentValidity(date), "unknown");
  }
});

test("invalid scenario dates fail explicitly instead of silently using today's date", () => {
  for (const date of [null, "", "2026-02-30", "2026-11-28T00:00:00Z", "invalid"]) {
    assert.throws(() => getDocumentValidity("2030-01-01", date), /Invalid scenario date/);
  }
});

test("calendar comparisons handle leap years, year boundaries and daylight-saving dates", () => {
  assert.equal(getDocumentValidity("2028-02-29", "2028-02-28"), "valid");
  assert.equal(getDocumentValidity("2028-02-29", "2028-03-01"), "expired");
  assert.equal(getDocumentValidity("2026-12-31", "2027-01-01"), "expired");
  assert.equal(getDocumentValidity("2026-03-29", "2026-03-29"), "expires_today");
  assert.equal(getDocumentValidity("2026-10-25", "2026-10-26"), "expired");
});

test("the shared reference date is used by default and alternate scenarios do not mutate fixtures", () => {
  assert.equal(DEMO_REFERENCE_DATE, "2026-11-28");
  const document = getDemoIdentityDocument("A04");
  const before = JSON.stringify(document);
  assert.equal(getDocumentValidity(document.validUntil), "valid");
  assert.equal(getDocumentValidity(document.validUntil, "2027-01-01"), "expired");
  assert.equal(JSON.stringify(document), before);
  assert.equal(getDocumentValidity(document.validUntil), "valid");
});

test("document states are identical across device timezones", () => {
  const code = `import { getDocumentValidity } from './src/schema/demo-documents.ts'; console.log(JSON.stringify(['2026-11-27','2026-11-28','2026-11-29'].map(date => getDocumentValidity(date))));`;
  for (const timezone of ["Europe/Warsaw", "America/Los_Angeles", "Pacific/Kiritimati"]) {
    const result = spawnSync(process.execPath, ["--input-type=module", "-e", code], {
      cwd: fileURLToPath(new URL("../", import.meta.url)), encoding: "utf8", timeout: 10000,
      env: { ...process.env, TZ: timezone, NODE_OPTIONS: "" },
    });
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(JSON.parse(result.stdout), ["expired", "expires_today", "valid"]);
  }
});

test("all supported languages provide the four validity states and a scenario-date label", async () => {
  for (const locale of ["pl", "en", "de"]) {
    const { home } = JSON.parse(await readFile(new URL(`../src/i18n/${locale}/home.json`, import.meta.url), "utf8"));
    const labels = home.phone.identityDetails;
    assert.deepEqual(Object.keys(labels.status).sort(), ["expired", "expires_today", "unknown", "valid"]);
    assert.ok(Object.values(labels.status).every(label => typeof label === "string" && label.trim()));
    assert.ok(labels.asOf.includes("{date}"));
    assert.ok(labels.statusLabel.trim());
  }
});
