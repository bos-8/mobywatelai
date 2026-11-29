import { type DemoPersonaId } from "./demo-personas.ts";

// Fixed scenario facts, never inferred from age, a name or a model response.
export const PESEL_RESERVATIONS: Readonly<Record<DemoPersonaId, boolean | null>> = Object.freeze({
  A01: null, A02: true, A03: true, A04: false, A05: true, A06: false, A07: false,
  A08: true, A09: false, A10: false, A11: true, A12: null, A13: true, A14: true,
  A15: true, A16: false, A17: true, A18: null, A19: true,
});
