import type { DemoDocumentKind } from "./demo-personas.ts";
import { getDemoIdentityDocument, getDocumentValidity } from "./demo-documents.ts";
import { getDemoDocumentDetails } from "./demo-document-details.ts";

/** One validity rule for main cards, detail views and scanned documents. */
export function getDemoDocumentValidity(personaId: unknown, kind: DemoDocumentKind) {
  const deadline = kind === "identity" ? getDemoIdentityDocument(personaId)?.validUntil
    : getDemoDocumentDetails(personaId, kind)?.fields.find(field => field.label === "validUntil")?.value;
  return getDocumentValidity(deadline);
}
