"use client";

import { useFormatter, useTranslations } from "next-intl";
import { QrCode } from "react-bootstrap-icons";
import { DEMO_REFERENCE_DATE, type DemoDocumentKind, type DemoPersona } from "@/schema/demo-personas";
import { getDemoDocumentDetails } from "@/schema/demo-document-details";
import { getEmergencyCard } from "@/schema/emergency-cards";
import type { QrKind } from "@/schema/qr";
import { CardFields } from "@/ui/basic/card";
import { DocumentPortrait } from "./documents";
import { PhoneIdentityDetails } from "./identity-details";

function DocumentInformation({ persona, kind, labelledBy }: { persona: DemoPersona; kind: Exclude<DemoDocumentKind, "identity">; labelledBy: string }) {
  const t = useTranslations("home.phone"), qr = useTranslations("home.qr"), format = useFormatter();
  const document = getDemoDocumentDetails(persona.id, kind), medical = getEmergencyCard(persona.id);
  const date = (value: string) => format.dateTime(new Date(`${value}T00:00:00.000Z`), { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  const fields = kind === "medical" ? [
    { label: qr("fields.conditions"), value: medical?.conditions.map(item => qr(`conditions.${item}`)).join(", ") || qr("notProvided") },
    { label: qr("fields.medications"), value: medical?.medications.map(item => qr(`medications.${item}`)).join(", ") || qr("notProvided") },
    { label: qr("fields.allergies"), value: qr("notProvided") },
    { label: qr("fields.bloodGroup"), value: medical?.bloodGroup || qr("notProvided") },
    { label: qr("fields.contact"), value: medical ? `${medical.contact.name} · ${qr(`relationships.${medical.contact.relationship}`)} · ${medical.contact.reference}` : qr("notProvided") },
    { label: t("documentDetails.fields.sharing"), value: t(`documentDetails.values.${medical?.sharingEnabled ? "enabled" : "disabled"}`) },
  ] : document ? [
    { label: t("documentDetails.fields.documentNumber"), value: document.number },
    ...document.fields.map(field => ({ label: t(`documentDetails.fields.${field.label}`), value: field.format === "date" ? date(field.value) : field.format === "message" ? t(`documentDetails.values.${field.value}`) : field.value })),
  ] : [{ label: t("documentDetails.fields.documentNumber"), value: qr("notProvided") }];
  return <section className="phone-document-information" aria-labelledby={labelledBy} data-document-information={kind}>
    <div className="phone-identity-details-body">
      <div className="phone-document-holder"><DocumentPortrait persona={persona} /><strong>{persona.name}</strong></div>
      <CardFields fields={fields} />
      <p className="phone-identity-reference">{kind === "medical" ? qr("declaredData") : t("identityDetails.asOf", { date: date(DEMO_REFERENCE_DATE) })}</p>
    </div>
  </section>;
}

export function PhoneDocumentDetails({ persona, kind, labelledBy, onShowQr }: { persona: DemoPersona; kind: DemoDocumentKind; labelledBy: string; onShowQr: (kind: QrKind) => void }) {
  const t = useTranslations("home.phone.documentDetails");
  return <div className="phone-document-sheet" data-document-details={kind}>
    {kind === "identity" ? <PhoneIdentityDetails persona={persona} labelledBy={labelledBy} /> : <DocumentInformation persona={persona} kind={kind} labelledBy={labelledBy} />}
    {(kind === "identity" || kind === "medical") && <div className="phone-document-actions">
      <button type="button" className="phone-qr-button" data-document-show-qr onClick={() => onShowQr(kind === "identity" ? "identity" : "emergency")}><QrCode aria-hidden="true" />{t(kind === "identity" ? "showQr" : "showEmergencyQr")}</button>
    </div>}
  </div>;
}
