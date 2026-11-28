import type { DemoPersonaId } from "./demo-personas";

// Explicit assignment for every profile; adding a persona requires choosing its wallpaper.
const wallpapers: Readonly<Record<DemoPersonaId, "lake" | "mountains" | "city">> = Object.freeze({
  A01: "lake", A02: "city", A03: "lake", A04: "city", A05: "lake",
  A06: "mountains", A07: "city", A08: "mountains", A09: "city",
  A10: "lake", A11: "mountains", A12: "lake", A13: "mountains",
  A14: "lake", A15: "mountains", A16: "city", A17: "mountains",
  A18: "city", A19: "mountains",
});

export function getDemoWallpaper(personaId: DemoPersonaId) {
  return wallpapers[personaId];
}
