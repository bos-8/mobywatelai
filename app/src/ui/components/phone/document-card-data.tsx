"use client";

import { useFormatter, useTranslations } from "next-intl";
import type { DemoDocumentKind, DemoPersona } from "@/schema/demo-personas";
import { getDemoIdentityDocument, getDocumentValidity } from "@/schema/demo-documents";
import { getDemoDocumentDetails } from "@/schema/demo-document-details";
import { getEmergencyCard } from "@/schema/emergency-cards";
import { CardFields } from "@/ui/basic/card";
import { getDemoDocumentHolder } from "@/schema/demo-document-holders";

/** On-card fields use the same fictional records as the detailed information below. */
export function DocumentCardData({ persona, kind }: { persona: DemoPersona; kind: DemoDocumentKind }) {
  const t = useTranslations("home.phone"), qr = useTranslations("home.qr"), format = useFormatter();
  const date = (value: string | null | undefined) => value && getDocumentValidity(value) !== "unknown"
    ? format.dateTime(new Date(`${value}T00:00:00.000Z`), { day: "numeric", month: "2-digit", year: "numeric", timeZone: "UTC" }) : t("identityDetails.noData");
  if (kind === "medical") {
    const card = getEmergencyCard(persona.id);
    return <CardFields fields={[
      { label: qr("fields.bloodGroup"), value: card?.bloodGroup || qr("notProvided") },
      { label: qr("fields.conditions"), value: card?.conditions ? card.conditions.map(condition => qr(`conditions.${condition}`)).join(", ") || qr("noneDeclared") : qr("notProvided") },
    ]} />;
  }
  const identity = getDemoIdentityDocument(persona.id), document = getDemoDocumentDetails(persona.id, kind);
  const holder = getDemoDocumentHolder(persona.id)!;
  // A physical-card summary has limited space; full fields remain in the table below.
  const summary: Partial<Record<DemoDocumentKind, readonly string[]>> = {
    driving: ["categories", "validUntil"], vehicle: ["registration", "inspectionUntil", "insuranceUntil"],
    school: ["class", "schoolYear"], student: ["studentNumber", "semester"], doctoral: ["doctoralNumber", "yearOfStudy", "validUntil"],
    family: ["familyRole", "childrenCount"], pension: ["benefitType"],
    disability: ["degree"], professional: ["profession"],
    qualification: ["completedOn", "validUntil"], protection: ["residenceCountry", "validUntil"],
  };
  const fields = kind === "identity" ? [
    { label: t("identityDetails.birthDate"), value: date(persona.birthDate) },
    { label: t("documentFace.citizenship"), value: t(`documentDetails.values.${holder.citizenship}`) },
    { label: "PESEL", value: holder.peselMasked },
    { label: t("identityDetails.documentNumber"), value: identity?.number ?? t("identityDetails.noData") },
    { label: t("identityDetails.validUntil"), value: date(identity?.validUntil) },
    { label: t("identityDetails.city"), value: persona.city },
  ] : [
    { label: t("documentDetails.fields.documentNumber"), value: document?.number ?? t("identityDetails.noData") },
    ...(document?.fields.filter(field => summary[kind]?.includes(field.label)).map(field => ({ label: t(`documentDetails.fields.${field.label}`), value: field.format === "date" ? date(field.value) : field.format === "message" ? t(`documentDetails.values.${field.value}`) : field.value })) ?? []),
  ];
  return <>{kind === "vehicle" && <strong className="phone-document-card-owner">{persona.name}</strong>}<CardFields fields={fields} /></>;
}
