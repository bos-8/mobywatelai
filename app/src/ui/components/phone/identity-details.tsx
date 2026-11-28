"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { ArrowLeft } from "react-bootstrap-icons";
import { DEMO_REFERENCE_DATE, type DemoPersona } from "@/schema/demo-personas";
import { getDemoIdentityDocument, getDocumentValidity } from "@/schema/demo-documents";
import { CardFields } from "@/ui/basic/card";
import { DocumentPortrait } from "./documents";
import { PhoneIconButton } from "./icon-button";

/** Read-only identity data and validity for the shared, versioned demo fixtures. */
export function PhoneIdentityDetails({ persona, onBack }: { persona: DemoPersona; onBack: () => void }) {
  const t = useTranslations("home.phone");
  const format = useFormatter();
  const titleId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);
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

  return <section className="phone-identity-details" aria-labelledby={titleId} data-identity-details data-identity-persona={persona.id}
    onKeyDown={event => { if (event.key === "Escape") { event.preventDefault(); onBack(); } }}>
    <div className="phone-identity-details-header">
      <PhoneIconButton label={t("identityDetails.back")} onClick={onBack} data-identity-back><ArrowLeft aria-hidden="true" /></PhoneIconButton>
      <h1 ref={heading} id={titleId} tabIndex={-1}>{t("cards.identity")}</h1>
    </div>
    <div className="phone-identity-details-body">
      <DocumentPortrait persona={persona} />
      <CardFields fields={fields} />
      <p className="phone-identity-reference" data-identity-reference>{t("identityDetails.asOf", { date: formatDate(DEMO_REFERENCE_DATE) })}</p>
    </div>
  </section>;
}
