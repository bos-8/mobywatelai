// Fictional registrations and a single shared source for card artwork and details.
function vehicle(model: string, registration: string, image: string, inspectionUntil = "2027-05-20", insuranceUntil = "2027-03-31") {
  return Object.freeze({ model, registration, image, inspectionUntil, insuranceUntil });
}
export const DEMO_VEHICLES = Object.freeze({
  A04: vehicle("Škoda Octavia", "WA 0A004", "/vehicles/a04-liftback.webp", "2026-12-05"),
  A05: vehicle("Škoda Octavia", "LU 0A005", "/vehicles/a04-liftback.webp", "2027-06-12", "2027-02-28"),
  A08: vehicle("MAN TGX", "PO 0A008", "/vehicles/a08-truck.webp"),
  A09: vehicle("Toyota Corolla Sedan", "SK 0A009", "/vehicles/a09-sedan.webp"),
  A10: vehicle("Opel Astra Hatchback", "GD 0A010", "/vehicles/a11-hatchback.webp", "2027-07-15", "2027-01-31"),
  A11: vehicle("Opel Astra Hatchback", "WS 0A011", "/vehicles/a11-hatchback.webp"),
  A14: vehicle("Toyota Corolla Sedan", "KR 0A014", "/vehicles/a09-sedan.webp", "2027-02-18", "2027-08-31"),
  A15: vehicle("Škoda Octavia", "KR 0A015", "/vehicles/a04-liftback.webp", "2027-04-09", "2026-12-19"),
  A16: vehicle("Opel Astra Hatchback", "KR 0A016", "/vehicles/a11-hatchback.webp", "2027-09-10", "2027-05-31"),
  A19: vehicle("BMW Serii 5", "WA 0A019", "/vehicles/a19-premium-sedan.webp"),
});

export function getDemoVehicle(id: unknown) {
  return typeof id === "string" && Object.hasOwn(DEMO_VEHICLES, id) ? DEMO_VEHICLES[id as keyof typeof DEMO_VEHICLES] : null;
}
