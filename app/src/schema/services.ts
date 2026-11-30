/** Informational catalogue; external public services are not integrated. */
export const SERVICE_SECTIONS = [
  { id: "dataProtection", tone: "purple", services: ["reservePesel", "reserveDocument", "onlineSafety", "checkIdentity", "checkPesel"] },
  { id: "safety", tone: "red", services: ["defenceTraining", "safetyGuide"] },
  { id: "health", tone: "orange", services: ["publicHealth", "prescriptions", "patientAccount"] },
  { id: "official", tone: "white", services: ["landRegister", "passportCollection", "qualifiedSignature", "handleCase", "yourCases", "identityCollection", "zusVisit", "elections", "personalSignature"] },
  { id: "driver", tone: "blue", services: ["collision", "checkInsurance", "penaltyPoints", "drivingEntitlements", "vehicleHistory"] },
  { id: "payments", tone: "cyan", services: ["ePayments", "fines"] },
  { id: "business", tone: "brown", services: ["companyRegister", "company"] },
  { id: "environment", tone: "green", services: ["environmentViolation", "airQuality", "floodAlert"] },
  { id: "travel", tone: "yellow", services: ["odysseus", "safeBus", "bilkom", "mkaCard"] },
  { id: "other", tone: "sky", services: ["internetAccess"] },
] as const;

export type ServiceId = typeof SERVICE_SECTIONS[number]["services"][number];
export const SERVICE_IDS: readonly ServiceId[] = SERVICE_SECTIONS.flatMap(section => [...section.services]);
export function isServiceId(value: unknown): value is ServiceId {
  return typeof value === "string" && SERVICE_IDS.some(service => service === value);
}
