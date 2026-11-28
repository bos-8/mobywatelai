"use client";

import { useFormatter, useTranslations } from "next-intl";
import { DEMO_REFERENCE_DATE, type DemoPersona } from "@/schema/demo-personas";
import { getDemoIdentityDocument, getDocumentValidity } from "@/schema/demo-documents";
import { CardFields } from "@/ui/basic/card";
import { DocumentPortrait } from "./document-face";

/** Read-only identity data and validity for the shared, versioned demo fixtures. */
export function PhoneIdentityDetails({ persona, labelledBy }: { persona: DemoPersona; labelledBy: string }) {
  const t = useTranslations("home.phone");
  const format = useFormatter();
  const document = getDemoIdentityDocument(persona.id);
  const validity = getDocumentValidity(document?.validUntil);
  const formatDate = (date: string) => format.dateTime(new Date(`${date}T00:00:00.000Z`), { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

  const fields = [
    { label: t("identityDetails.fullName"), value: persona.name },
    { label: t("identityDetails.birthDate"), value: formatDate(persona.birthDate) },
    { label: t("identityDetails.city"), value: persona.city },
    { label: t("identityDetails.documentNumber"), value: document?.number ?? t("identityDetails.noData") },
    { label: t("identityDetails.validUntil"), value: validity !== "unknown" && document?.validUntil ? formatDate(document.validUntil) : t("identityDetails.noData") },
    { label: t("identityDetails.statusLabel"), value: t(`identityDetails.status.${validity}`) },
  ];

  return <section className="phone-identity-details" aria-labelledby={labelledBy} data-identity-details data-identity-persona={persona.id}>
    <div className="phone-identity-details-body">
      <DocumentPortrait persona={persona} />
      <CardFields fields={fields} />
      <p className="phone-identity-reference" data-identity-reference>{t("identityDetails.asOf", { date: formatDate(DEMO_REFERENCE_DATE) })}</p>
    </div>
  </section>;
}
