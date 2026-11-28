import { DEMO_REFERENCE_DATE, type DemoPersonaId } from "./demo-personas.ts";

export const DEMO_IDENTITY_DOCUMENTS_VERSION = "identity-v1";
export type DemoIdentityDocument = Readonly<{ number: string; validUntil: string | null }>;
export type DocumentValidity = "valid" | "expires_today" | "expired" | "unknown";

function identity(number: string, validUntil: string): DemoIdentityDocument {
  return Object.freeze({ number, validUntil });
}

// Fixed fictional dates for the demo, not statutory validity periods or registry data.
const documents: Readonly<Record<DemoPersonaId, DemoIdentityDocument>> = Object.freeze({
  A01: identity("DEMO-A01-ID-01", "2028-06-14"),
  A02: identity("DEMO-A02-ID-01", "2031-09-03"),
  A03: identity("DEMO-A03-ID-01", "2030-05-21"),
  A04: identity("DEMO-A04-ID-01", "2026-12-12"),
  A05: identity("DEMO-A05-ID-01", "2031-02-11"),
  A06: identity("DEMO-A06-ID-01", "2029-08-19"),
  A07: identity("DEMO-A07-ID-01", "2030-07-07"),
  A08: identity("DEMO-A08-ID-01", "2032-04-16"),
  A09: identity("DEMO-A09-ID-01", "2027-01-15"),
  A10: identity("DEMO-A10-ID-01", "2026-12-05"),
  A11: identity("DEMO-A11-ID-01", "2031-03-22"),
  A12: identity("DEMO-A12-ID-01", "2029-10-08"),
  A13: identity("DEMO-A13-ID-01", "2030-11-20"),
  A14: identity("DEMO-A14-ID-01", "2032-01-18"),
  A15: identity("DEMO-A15-ID-01", "2031-07-09"),
  A16: identity("DEMO-A16-ID-01", "2030-04-26"),
  A17: identity("DEMO-A17-ID-01", "2032-08-13"),
  A18: identity("DEMO-A18-ID-01", "2029-05-11"),
  A19: identity("DEMO-A19-ID-01", "2032-07-22"),
});

/** Returns the same read-only fixture on every device; unknown people have no document. */
export function getDemoIdentityDocument(personaId: unknown): DemoIdentityDocument | null {
  return typeof personaId === "string" && Object.hasOwn(documents, personaId)
    ? documents[personaId as DemoPersonaId] : null;
}

function isCalendarDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Compares calendar dates in the explicit scenario, independently of device time or timezone.
 * A missing/malformed expiry is unknown. The expiry day has its own state, without guessing a cutoff hour.
 * @throws {Error} If the scenario date is not a real YYYY-MM-DD calendar date.
 */
export function getDocumentValidity(validUntil: unknown, scenarioDate = DEMO_REFERENCE_DATE): DocumentValidity {
  if (!isCalendarDate(scenarioDate)) throw new Error("Invalid scenario date.");
  if (!isCalendarDate(validUntil)) return "unknown";
  if (validUntil < scenarioDate) return "expired";
  if (validUntil === scenarioDate) return "expires_today";
  return "valid";
}
