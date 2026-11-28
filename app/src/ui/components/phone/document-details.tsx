"use client";

import { useFormatter, useTranslations } from "next-intl";
import Image from "next/image";
import { QrCode } from "react-bootstrap-icons";
import { DEMO_REFERENCE_DATE, type DemoDocumentKind, type DemoPersona } from "@/schema/demo-personas";
import { getDemoDocumentDetails } from "@/schema/demo-document-details";
import { getEmergencyCard } from "@/schema/emergency-cards";
import { getDemoVehicle } from "@/schema/demo-vehicles";
import { CardFields } from "@/ui/basic/card";
import { DocumentHero, DocumentPortrait } from "./document-face";
import { PhoneIdentityDetails } from "./identity-details";
import { HealthCompletionNotice, HealthFields, PublicContactNotice } from "./health-card";

function DocumentInformation({ persona, kind, labelledBy }: { persona: DemoPersona; kind: Exclude<DemoDocumentKind, "identity">; labelledBy: string }) {
  const t = useTranslations("home.phone"), qr = useTranslations("home.qr"), format = useFormatter();
  const document = getDemoDocumentDetails(persona.id, kind), medical = getEmergencyCard(persona.id);
  const vehicle = kind === "vehicle" ? getDemoVehicle(persona.id) : null;
  const date = (value: string) => format.dateTime(new Date(`${value}T00:00:00.000Z`), { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  const fields = document ? [
    { label: t("documentDetails.fields.documentNumber"), value: document.number },
    ...document.fields.map(field => ({ label: t(`documentDetails.fields.${field.label}`), value: field.format === "date" ? date(field.value) : field.format === "message" ? t(`documentDetails.values.${field.value}`) : field.value })),
  ] : [{ label: t("documentDetails.fields.documentNumber"), value: qr("notProvided") }];
  return <section className="phone-document-information" aria-labelledby={labelledBy} data-document-information={kind}>
    <div className="phone-identity-details-body">
      <div className="phone-document-holder"><DocumentPortrait persona={persona} /><strong>{persona.name}</strong></div>
      {vehicle && <Image className="phone-vehicle-art" src={vehicle.image} width={768} height={512} sizes="(max-width: 767px) 100vw, 350px" alt={vehicle.model} />}
      {kind === "medical" ? <>
        <HealthCompletionNotice persona={persona} card={medical} />
        {medical?.publicContactEnabled && <PublicContactNotice />}
        <HealthFields card={medical} includeSharing />
      </> : <CardFields fields={fields} />}
      <p className="phone-identity-reference">{kind === "medical" ? qr("declaredData") : t("identityDetails.asOf", { date: date(DEMO_REFERENCE_DATE) })}</p>
    </div>
  </section>;
}

export function PhoneDocumentDetails({ persona, kind, labelledBy, onShowQr }: { persona: DemoPersona; kind: DemoDocumentKind; labelledBy: string; onShowQr: (kind: DemoDocumentKind) => void }) {
  const t = useTranslations("home.phone.documentDetails");
  return <div className="phone-document-sheet" data-document-details={kind}>
    <DocumentHero persona={persona} kind={kind} onShowQr={onShowQr} />
    {kind === "identity" ? <PhoneIdentityDetails persona={persona} labelledBy={labelledBy} /> : <DocumentInformation persona={persona} kind={kind} labelledBy={labelledBy} />}
    {kind === "medical" && <div className="phone-document-actions">
      <button type="button" className="phone-qr-button" data-document-show-qr onClick={() => onShowQr("medical")}><QrCode aria-hidden="true" />{t("showEmergencyQr")}</button>
    </div>}
  </div>;
}
