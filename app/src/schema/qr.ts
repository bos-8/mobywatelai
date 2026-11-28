import { DEMO_PERSONAS, type DemoPersonaId } from "./demo-personas";

export type QrKind = "identity" | "emergency";
export type QrMode = "scan" | QrKind;
export type PersonQr = { kind: QrKind; personaId: DemoPersonaId };

// References fictional, public fixtures only; this is not a credential or consent token.
export function createPersonQr(kind: QrKind, personaId: DemoPersonaId): string {
  return `mobywatelai:1:${kind}:${personaId}`;
}

export function parsePersonQr(value: string): PersonQr | null {
  if (value.length > 80) return null;
  const match = /^mobywatelai:1:(identity|emergency):(A\d{2})$/.exec(value.trim());
  if (!match) return null;
  const persona = DEMO_PERSONAS.find(item => item.id === match[2]);
  return persona ? { kind: match[1] as QrKind, personaId: persona.id } : null;
}
