// Fictional registrations and a single shared source for card artwork and details.
export const DEMO_VEHICLES = Object.freeze({
  A04: Object.freeze({ model: "Škoda Octavia", registration: "WA 0A004", image: "/vehicles/a04-liftback.webp" }),
  A08: Object.freeze({ model: "MAN TGX", registration: "PO 0A008", image: "/vehicles/a08-truck.webp" }),
  A09: Object.freeze({ model: "Toyota Corolla Sedan", registration: "SK 0A009", image: "/vehicles/a09-sedan.webp" }),
  A11: Object.freeze({ model: "Opel Astra Hatchback", registration: "WS 0A011", image: "/vehicles/a11-hatchback.webp" }),
  A19: Object.freeze({ model: "BMW Serii 5", registration: "WA 0A019", image: "/vehicles/a19-premium-sedan.webp" }),
});

export function getDemoVehicle(id: unknown) {
  return typeof id === "string" && Object.hasOwn(DEMO_VEHICLES, id) ? DEMO_VEHICLES[id as keyof typeof DEMO_VEHICLES] : null;
}
