import { DEMO_PERSONAS, type DemoDocumentKind, type DemoPersonaId } from "./demo-personas.ts";

export type QrKind = "identity" | "emergency";
export type QrDocumentKind = Exclude<DemoDocumentKind, "identity" | "medical">;
export type QrMode = "scan" | QrKind | "document";
export type PersonQr = { kind: QrKind; personaId: DemoPersonaId } | { kind: "document"; personaId: DemoPersonaId; documentKind: QrDocumentKind };

export const QR_VALIDITY_MS = 120_000;
export function getQrWindow(now = Date.now()) {
  const slot = Math.floor(now / QR_VALIDITY_MS);
  return { slot, expiresAt: (slot + 1) * QR_VALIDITY_MS };
}

// Fictional references only, not credentials. Keep the order stable across devices.
const fallbackKinds: DemoDocumentKind[] = ["identity", "medical", "driving", "vehicle", "school", "student", "family", "pension", "disability", "professional", "qualification", "protection", "doctoral"];
const fallbackReferences = DEMO_PERSONAS.flatMap(person => fallbackKinds.filter(kind => person.documents.some(item => item === kind)).map(kind => ({ personaId: person.id, kind })));
// Six reference digits and two checksum digits. Numeric references repeat after 10,000 windows;
// production requires opaque, server-issued, expiring tokens instead of this public fixture mapping.
const FALLBACK_WINDOWS = 10_000;
// Four window digits and two document-index digits still fit the six-digit body.
const FALLBACK_CAPACITY = 100;
if (fallbackReferences.length > FALLBACK_CAPACITY) throw new Error("Numeric QR fixture capacity exceeded");

export function createQrFallback(value: string, now = Date.now()): string {
  const parsed = parsePersonQr(value, now);
  if (!parsed) throw new Error("Invalid QR reference");
  const kind = parsed.kind === "document" ? parsed.documentKind : parsed.kind === "emergency" ? "medical" : "identity";
  const index = fallbackReferences.findIndex(item => item.personaId === parsed.personaId && item.kind === kind);
  if (index < 0) throw new Error("Unassigned document");
  const body = String((getQrWindow(now).slot % FALLBACK_WINDOWS) * FALLBACK_CAPACITY + index).padStart(6, "0");
  return body + String(98 - (Number(body) * 100 % 97)).padStart(2, "0");
}

export function parseQrFallback(value: string, now = Date.now()): string | null {
  if (value.length > 32 || !/^[\d\s-]+$/.test(value)) return null;
  const digits = value.replace(/[\s-]/g, "");
  if (!/^\d{8}$/.test(digits) || Number(digits) % 97 !== 1) return null;
  const body = Number(digits.slice(0, 6));
  if (Math.floor(body / FALLBACK_CAPACITY) !== getQrWindow(now).slot % FALLBACK_WINDOWS) return null;
  const reference = fallbackReferences[body % FALLBACK_CAPACITY];
  return reference ? createDocumentQr(reference.kind, reference.personaId, now) : null;
}

// References fictional, public fixtures only; this is not a credential or consent token.
export function createPersonQr(kind: QrKind, personaId: DemoPersonaId, now = Date.now()): string {
  return `mobywatelai:2:${kind}:${personaId}:${getQrWindow(now).slot}`;
}

export function createDocumentQr(kind: DemoDocumentKind, personaId: DemoPersonaId, now = Date.now()): string {
  const person = DEMO_PERSONAS.find(item => item.id === personaId);
  if (!person?.documents.some(item => item === kind)) throw new Error("Unassigned document");
  if (kind === "identity" || kind === "medical") return createPersonQr(kind === "identity" ? "identity" : "emergency", personaId, now);
  return `mobywatelai:2:document:${personaId}:${kind}:${getQrWindow(now).slot}`;
}

export function parsePersonQr(value: string, now = Date.now()): PersonQr | null {
  if (value.length > 80) return null;
  const documentMatch = /^mobywatelai:2:document:(A\d{2}):([a-z]+):(0|[1-9]\d{0,11})$/.exec(value.trim());
  if (documentMatch) {
    const person = DEMO_PERSONAS.find(item => item.id === documentMatch[1]);
    const kind = documentMatch[2];
    // Medical data must always use its dedicated consent/role checks.
    if (Number(documentMatch[3]) !== getQrWindow(now).slot || !person || kind === "identity" || kind === "medical" || !person.documents.some(item => item === kind)) return null;
    return { kind: "document", personaId: person.id, documentKind: kind as QrDocumentKind };
  }
  const match = /^mobywatelai:2:(identity|emergency):(A\d{2}):(0|[1-9]\d{0,11})$/.exec(value.trim());
  if (!match || Number(match[3]) !== getQrWindow(now).slot) return null;
  const persona = DEMO_PERSONAS.find(item => item.id === match[2]);
  return persona?.documents.some(kind => kind === (match[1] === "identity" ? "identity" : "medical")) ? { kind: match[1] as QrKind, personaId: persona.id } : null;
}
