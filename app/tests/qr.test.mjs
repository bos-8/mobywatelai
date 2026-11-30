import assert from "node:assert/strict";
import test from "node:test";
import { DEMO_PERSONAS } from "../src/schema/demo-personas.ts";
import { createDocumentQr, createPersonQr, createQrFallback, parseQrFallback, parsePersonQr, getQrWindow, QR_VALIDITY_MS } from "../src/schema/qr.ts";

test("every assigned card has a distinct QR referencing its person and exact document kind", () => {
  const codes = new Set();
  for (const person of DEMO_PERSONAS) for (const kind of person.documents) {
    const code = createDocumentQr(kind, person.id), parsed = parsePersonQr(code);
    assert.ok(parsed);
    assert.equal(parsed.personaId, person.id);
    assert.equal(codes.has(code), false);
    codes.add(code);
    assert.equal(code.includes(person.name), false);
    if (kind === "identity" || kind === "medical") {
      assert.equal(parsed.kind, kind === "identity" ? "identity" : "emergency");
    } else {
      assert.equal(parsed.kind, "document");
      assert.equal(parsed.documentKind, kind);
    }
  }
});

test("medical and identity cards retain their existing QR routes", () => {
  assert.equal(createDocumentQr("identity", "A19"), createPersonQr("identity", "A19"));
  assert.equal(createDocumentQr("medical", "A17"), createPersonQr("emergency", "A17"));
  assert.equal(parsePersonQr(createPersonQr("emergency", "A12")).kind, "emergency");
});

test("generic document QR cannot bypass medical policy or reference unassigned cards", () => {
  const slot = getQrWindow().slot;
  for (const person of DEMO_PERSONAS) {
    assert.equal(parsePersonQr(`mobywatelai:2:document:${person.id}:medical:${slot}`), null);
    assert.equal(parsePersonQr(`mobywatelai:2:document:${person.id}:identity:${slot}`), null);
  }
  for (const code of [
    "mobywatelai:1:document:A04:professional", "mobywatelai:1:document:A01:vehicle",
    "mobywatelai:1:document:A20:driving", "mobywatelai:1:document:A04:constructor",
    "mobywatelai:2:document:A04:vehicle", "mobywatelai:1:document:A04:vehicle:extra",
    "https://example.invalid/", "x".repeat(81),
    `mobywatelai:2:emergency:A02:${slot}`, `mobywatelai:2:document:A01:vehicle:${slot}`,
    `mobywatelai:2:document:A04:constructor:${slot}`,
  ]) assert.equal(parsePersonQr(code), null, code);
  assert.throws(() => createDocumentQr("medical", "A02"), /Unassigned/);
  assert.throws(() => createDocumentQr("vehicle", "A20"), /Unassigned/);
});

test("QR and numeric representations rotate together at the two-minute boundary and reject expired/future windows", () => {
  const start = getQrWindow(Date.UTC(2026, 10, 28)).slot * QR_VALIDITY_MS;
  for (const person of DEMO_PERSONAS) for (const kind of person.documents) {
    const oldQr = createDocumentQr(kind, person.id, start), oldNumber = createQrFallback(oldQr, start);
    assert.equal(createDocumentQr(kind, person.id, start + QR_VALIDITY_MS - 1), oldQr);
    assert.ok(parsePersonQr(oldQr, start + QR_VALIDITY_MS - 1));
    assert.equal(parseQrFallback(oldNumber, start + QR_VALIDITY_MS - 1), oldQr);
    const nextQr = createDocumentQr(kind, person.id, start + QR_VALIDITY_MS);
    const nextNumber = createQrFallback(nextQr, start + QR_VALIDITY_MS);
    assert.notEqual(nextQr, oldQr); assert.notEqual(nextNumber, oldNumber);
    assert.equal(parsePersonQr(oldQr, start + QR_VALIDITY_MS), null);
    assert.equal(parseQrFallback(oldNumber, start + QR_VALIDITY_MS), null);
    assert.equal(parsePersonQr(nextQr, start), null);
    assert.equal(parseQrFallback(nextNumber, start), null);
    assert.equal(parseQrFallback(nextNumber, start + QR_VALIDITY_MS), nextQr);
    assert.throws(() => createQrFallback(oldQr, start + QR_VALIDITY_MS), /Invalid/);
  }
  assert.equal(parsePersonQr("mobywatelai:1:identity:A04", start), null);
  assert.equal(getQrWindow(start).expiresAt, start + QR_VALIDITY_MS);
});

test("numeric fallback uniquely resolves every assigned card to the same QR including medical policy routes", () => {
  assert.ok(DEMO_PERSONAS.reduce((count, person) => count + person.documents.length, 0) > 64, "Expanded inventory must exercise references beyond the former limit");
  const codes = new Set();
  for (const person of DEMO_PERSONAS) for (const kind of person.documents) {
    const qr = createDocumentQr(kind, person.id), code = createQrFallback(qr);
    assert.match(code, /^\d{8}$/);
    assert.equal(codes.has(code), false);
    codes.add(code);
    assert.equal(parseQrFallback(code), qr);
    assert.equal(parseQrFallback(`${code.slice(0, 4)} ${code.slice(4)}`), qr);
    assert.equal(parseQrFallback(`${code.slice(0, 4)}-${code.slice(4)}`), qr);
    for (let index = 0; index < code.length; index++) {
      const mistyped = code.slice(0, index) + (Number(code[index]) + 1) % 10 + code.slice(index + 1);
      assert.equal(parseQrFallback(mistyped), null);
    }
  }
  assert.equal(parsePersonQr(parseQrFallback(createQrFallback(createPersonQr("emergency", "A17")))).kind, "emergency");
});

test("numeric entry rejects invalid references and malformed input", () => {
  const withChecksum = body => body + String(98 - (Number(body) * 100 % 97)).padStart(2, "0");
  for (const value of ["", "12345678", "1e123456", "a10010000", "0".repeat(33), withChecksum("102000"), withChecksum("100199"), withChecksum("100103")]) {
    assert.equal(parseQrFallback(value), null, value);
  }
  assert.throws(() => createQrFallback("mobywatelai:1:document:A17:medical"), /Invalid/);
});
