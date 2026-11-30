"use client";

import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import type { DemoPersona } from "@/schema/demo-personas";
import { getDemoDocumentHolder } from "@/schema/demo-document-holders";
import { getDemoIdentityDocument } from "@/schema/demo-documents";
import { getDemoDocumentDetails } from "@/schema/demo-document-details";

type FrontField = { label: string; value: string; wide?: boolean };

/** Fixed-size document front. Revealing data swaps values without changing geometry. */
export function PersonalDocumentFront({ persona, kind, visible, dataId }: {
  persona: DemoPersona; kind: "identity" | "driving"; visible: boolean; dataId: string;
}) {
  const t = useTranslations("home.phone"), format = useFormatter();
  const holder = getDemoDocumentHolder(persona.id)!;
  const identity = getDemoIdentityDocument(persona.id)!;
  const driving = getDemoDocumentDetails(persona.id, "driving");
  const value = (label: string) => driving?.fields.find(field => field.label === label)?.value ?? "";
  const date = (raw: string | null) => raw ? format.dateTime(new Date(`${raw}T12:00:00Z`), { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }) : t("identityDetails.noData");
  const fields: FrontField[] = kind === "identity" ? [
    { label: t("documentFace.citizenship"), value: t(`documentDetails.values.${holder.citizenship}`) },
    { label: t("identityDetails.birthDate"), value: date(persona.birthDate) },
    { label: "PESEL", value: holder.peselMasked, wide: true },
    { label: t("identityDetails.documentNumber"), value: identity.number },
    { label: t("identityDetails.validUntil"), value: date(identity.validUntil) },
  ] : [
    { label: `3. ${t("documentFace.birthDatePlace")}`, value: `${date(persona.birthDate)}, ${holder.birthPlace}`, wide: true },
    { label: `4a. ${t("documentDetails.fields.issuedOn")}`, value: date(value("issuedOn")) },
    { label: `4b. ${t("documentDetails.fields.validUntil")}`, value: date(value("validUntil")) },
    { label: `4c. ${t("documentDetails.fields.issuer")}`, value: value("issuer"), wide: true },
    { label: `5. ${t("documentDetails.fields.documentNumber")}`, value: driving?.number ?? "" },
    { label: `9. ${t("documentDetails.fields.categories")}`, value: value("categories") },
  ];
  const renderFields = (masked: boolean) => fields.map(field => <span key={field.label} data-front-wide={field.wide || undefined}>
    <small>{field.label}</small><strong>{masked ? "••••••" : field.value}</strong>
  </span>);
  return <div className="phone-personal-front" data-personal-front={kind}>
    <div className="phone-front-portrait"><Image src={persona.portrait} width={256} height={336} sizes="74px" alt="" /><span aria-hidden="true">RZECZPOSPOLITA<br />POLSKA</span></div>
    <div className="phone-front-data">
      <div className="phone-front-names"><span><small>{kind === "driving" ? "1. " : ""}{t("documentFace.surname")}</small><strong>{holder.surname}</strong></span><span><small>{kind === "driving" ? "2. " : ""}{t("documentFace.givenNames")}</small><strong>{holder.givenNames}</strong></span></div>
      <div id={dataId} className="phone-front-fields ui-card-fields" data-document-card-data hidden={!visible}>{visible && renderFields(false)}</div>
      {!visible && <div className="phone-front-fields ui-card-fields phone-front-masked" aria-hidden="true">{renderFields(true)}</div>}
    </div>
  </div>;
}
