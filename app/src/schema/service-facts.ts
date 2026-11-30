import { DEMO_PERSONAS, type DemoDocumentKind } from "./demo-personas.ts";
import { PESEL_RESERVATIONS } from "./demo-citizen-check.ts";
import { getDemoDriverPoints } from "./demo-driver-points.ts";
import { getDemoVehicle } from "./demo-vehicles.ts";
import { getDemoDocumentDetails } from "./demo-document-details.ts";
import { isServiceId, type ServiceId } from "./services.ts";

export const SERVICE_DOCUMENTS: Partial<Record<ServiceId, DemoDocumentKind>> = {
  reserveDocument: "identity", identityCollection: "identity", drivingEntitlements: "driving",
  checkInsurance: "vehicle", vehicleHistory: "vehicle", penaltyPoints: "driving", prescriptions: "medical", patientAccount: "medical",
};
export type ServiceFact = Readonly<{ field: string; value: string | null; format?: "date" | "message" }>;
/** Reads only the current fixture; unavailable information is never replaced with zero. */
export function getServiceFacts(personaId: unknown, service: unknown): readonly ServiceFact[] {
  const persona = DEMO_PERSONAS.find(person => person.id === personaId);
  if (!persona || !isServiceId(service)) return [];
  if (service === "reservePesel") {
    const reserved = PESEL_RESERVATIONS[persona.id];
    return [{ field: "peselStatus", value: reserved === null ? "unknown" : reserved ? "reserved" : "notReserved", format: "message" }];
  }
  if (service === "penaltyPoints") {
    const points = getDemoDriverPoints(persona.id);
    const number = (value: number | null | undefined) => value == null ? null : String(value);
    return [
      { field: "activePoints", value: number(points?.activePoints) }, { field: "temporaryPoints", value: number(points?.temporaryPoints) },
      { field: "pointLimit", value: number(points?.limit) }, { field: "pointsRemaining", value: number(points?.remainingToLimit) },
      ...(points?.limitExceeded ? [{ field: "exceededBy", value: String(points.exceededBy) }] : []),
    ];
  }
  if (service === "checkInsurance" || service === "vehicleHistory") {
    const vehicle = getDemoVehicle(persona.id);
    return [{ field: "registration", value: vehicle?.registration ?? null }, { field: "model", value: vehicle?.model ?? null },
      { field: "insuranceUntil", value: vehicle?.insuranceUntil ?? null, format: "date" }, { field: "inspectionUntil", value: vehicle?.inspectionUntil ?? null, format: "date" }];
  }
  if (service === "drivingEntitlements") {
    const fields = getDemoDocumentDetails(persona.id, "driving")?.fields;
    return [{ field: "categories", value: fields?.find(field => field.label === "categories")?.value ?? null },
      { field: "validUntil", value: fields?.find(field => field.label === "validUntil")?.value ?? null, format: "date" }];
  }
  if (service === "fines") return [{ field: "fines", value: null }];
  return [];
}
