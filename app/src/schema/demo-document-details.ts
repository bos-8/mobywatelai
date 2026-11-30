import { DEMO_PERSONAS, type DemoDocumentKind, type DemoPersona } from "./demo-personas.ts";
import { getDemoVehicle } from "./demo-vehicles.ts";
import { getDemoDocumentHolder } from "./demo-document-holders.ts";

type SecondaryKind = Exclude<DemoDocumentKind, "identity" | "medical">;
export type DemoDetailField = Readonly<{ label: string; value: string; format: "text" | "date" | "message" }>;
export type DemoDocumentDetails = Readonly<{ number: string; fields: readonly DemoDetailField[] }>;
const field = (label: string, value: string, format: DemoDetailField["format"] = "text"): DemoDetailField => Object.freeze({ label, value, format });

// Fixed fictional document data. Dates are scenario fixtures, not statutory validity periods.
function fieldsFor(person: DemoPersona, kind: SecondaryKind): DemoDetailField[] {
  const id = person.id;
  switch (kind) {
    case "driving": return [
      field("surname", getDemoDocumentHolder(id)!.surname),
      field("givenNames", getDemoDocumentHolder(id)!.givenNames),
      field("birthDate", person.birthDate, "date"),
      field("birthPlace", getDemoDocumentHolder(id)!.birthPlace),
      field("categories", id === "A02" ? "B2" : id === "A08" ? "B / C / CE" : "B"),
      field("documentType", id === "A02" ? "temporary" : "driving", "message"),
      field("issuedOn", id === "A02" ? "2026-11-20" : "2021-06-15", "date"),
      field("validUntil", id === "A10" ? "2026-10-31" : id === "A02" ? "2026-12-20" : id === "A04" ? "2026-12-12" : id === "A09" ? "2026-12-05" : "2028-06-30", "date"),
      field("issuer", `Urząd Miasta — ${person.city}`),
    ];
    case "vehicle": return [
      field("registration", getDemoVehicle(id)!.registration),
      field("model", getDemoVehicle(id)!.model),
      field("vehicleType", id === "A08" ? "truck" : "passengerCar", "message"),
      field("fuel", id === "A08" ? "diesel" : "petrol", "message"),
      field("inspectionUntil", getDemoVehicle(id)!.inspectionUntil, "date"),
      field("insuranceUntil", getDemoVehicle(id)!.insuranceUntil, "date"),
    ];
    case "school": return [
      field("school", "secondarySchool", "message"),
      field("class", id === "A01" ? "2 A" : "4 B"),
      field("schoolYear", "2026/2027"),
      field("validUntil", "2027-09-30", "date"),
    ];
    case "student": return [
      field("university", "university", "message"),
      field("course", "computerScience", "message"),
      field("studentNumber", `S-${id}-2023`),
      field("semester", "5"),
      field("validUntil", "2027-03-31", "date"),
    ];
    case "doctoral": return [
      field("doctoralSchool", `Szkoła Doktorska — ${person.city}`),
      field("discipline", "computerScience", "message"),
      field("doctoralNumber", `DOK-2024-${id}`),
      field("yearOfStudy", "3"),
      field("issuedOn", "2024-10-01", "date"),
      field("validUntil", "2027-03-31", "date"),
    ];
    case "family": return [
      field("familyRole", id === "A01" ? "child" : "parent", "message"),
      field("familyReference", "RODZINA-01"),
      field("childrenCount", "3"),
      field(id === "A01" ? "parentName" : "children", id === "A01" ? "Anna Zielińska" : "Lena, Jan, Nina"),
    ];
    case "pension": return [
      field("benefitType", id === "A13" ? "disabilityPension" : "retirement", "message"),
      field("issuer", "pensionOffice", "message"),
      field("benefitReference", `SW-${id}-01`),
      field("validUntil", "2029-11-30", "date"),
    ];
    case "disability": return [
      field("certificate", `ORZ-${id}-01`),
      field("degree", "moderate", "message"),
      field("issuer", "assessmentBoard", "message"),
      field("validUntil", "2028-11-30", "date"),
    ];
    case "professional": return [
      field("licenceNumber", `PWZ-${id}-01`),
      field("profession", "doctor", "message"),
      field("specialty", id === "A19" ? "generalSurgery" : "familyMedicine", "message"),
      field("issuer", "medicalChamber", "message"),
    ];
    case "qualification": return [
      field("certificate", `QUAL-${id}-01`),
      field("profession", "paramedic", "message"),
      field("qualificationArea", "emergencyMedicine", "message"),
      field("completedOn", "2025-06-15", "date"),
      field("validUntil", "2028-06-15", "date"),
    ];
    case "protection": return [
      field("protectionType", "temporaryProtection", "message"),
      field("residenceCountry", "poland", "message"),
      field("city", person.city),
      field("validUntil", "2027-12-31", "date"),
    ];
  }
}

const prefixes: Record<SecondaryKind, string> = { driving: "PJ", vehicle: "POJ", school: "LS", student: "ST", doctoral: "DOK", family: "KDR", pension: "ER", disability: "ON", professional: "PWZ", qualification: "KW", protection: "OCH" };
const records: Readonly<Record<string, DemoDocumentDetails>> = Object.freeze(Object.fromEntries(DEMO_PERSONAS.flatMap(person =>
  person.documents.flatMap(kind => {
    if (kind === "identity" || kind === "medical") return [];
    const number = `${prefixes[kind]}-${person.id}-01`;
    return [[`${person.id}:${kind}`, Object.freeze({ number, fields: Object.freeze(fieldsFor(person, kind)) })]];
  }),
)));

/** Only explicitly assigned cards have details; unknown/unassigned combinations never fall back. */
export function getDemoDocumentDetails(personaId: unknown, kind: unknown): DemoDocumentDetails | null {
  if (typeof personaId !== "string" || typeof kind !== "string") return null;
  const key = `${personaId}:${kind}`;
  return Object.hasOwn(records, key) ? records[key] : null;
}
