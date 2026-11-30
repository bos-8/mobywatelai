import { DEMO_REFERENCE_DATE } from "./demo-personas.ts";
import { getDemoDocumentValidity } from "./document-validity.ts";

export const DRIVER_POINTS_RULES = Object.freeze({
  firstYearLimit: 20, standardLimit: 24, comparison: "strictly_greater_than" as const,
  source: "https://www.gov.pl/web/gov/sprawdz-swoje-punkty-karne", checkedOn: "2026-11-30",
});
function driver(firstLicenceIssuedOn: string, activePoints: number | null, temporaryPoints: number | null = 0) {
  return Object.freeze({ firstLicenceIssuedOn, activePoints, temporaryPoints });
}
// Fictional account balances, fixed at DEMO_REFERENCE_DATE. No registry is queried.
const records = Object.freeze({
  A02: driver("2026-11-20", 4),
  A04: driver("2016-08-19", 6),
  A05: driver("2010-06-12", 0),
  A08: driver("2000-06-15", 12),
  A09: driver("1986-09-15", 22, 2),
  A10: driver("1974-07-01", null, null),
  A11: driver("1988-05-20", 0),
  A14: driver("2007-07-05", 2),
  A15: driver("2009-08-13", 10),
  A16: driver("2018-06-20", 6),
  A19: driver("2001-05-10", 0),
});

export function pointBalance(activePoints: number | null, limit: 20 | 24) {
  const points = activePoints !== null && Number.isSafeInteger(activePoints) && activePoints >= 0 ? activePoints : null;
  return Object.freeze({
    remainingToLimit: points === null ? null : Math.max(0, limit - points),
    exceededBy: points === null ? null : Math.max(0, points - limit),
    atLimit: points === null ? null : points === limit,
    limitExceeded: points === null ? null : points > limit,
  });
}

/** No card/record means unavailable data, never proof that someone has no licence. */
export function getDemoDriverPoints(personaId: unknown) {
  if (typeof personaId !== "string" || !Object.hasOwn(records, personaId)) return null;
  const record = records[personaId as keyof typeof records];
  // The fixture dates are explicit first-issue dates, not the card renewal date or age.
  const anniversary = `${Number(record.firstLicenceIssuedOn.slice(0, 4)) + 1}${record.firstLicenceIssuedOn.slice(4)}`;
  const firstYear = DEMO_REFERENCE_DATE < anniversary;
  const limit = firstYear ? DRIVER_POINTS_RULES.firstYearLimit : DRIVER_POINTS_RULES.standardLimit;
  return Object.freeze({ ...record, limit, limitBasis: firstYear ? "first_year" : "experienced", ...pointBalance(record.activePoints, limit),
    licenceValidity: getDemoDocumentValidity(personaId, "driving"), asOf: DEMO_REFERENCE_DATE,
  });
}
