"use client";

import { useFormatter, useTranslations } from "next-intl";
import Image from "next/image";
import { useRef } from "react";
import { CheckCircle, ExclamationCircle, InfoCircle, QrCodeScan, CreditCard2Front, ShieldCheck, ThreeDots } from "react-bootstrap-icons";
import { getDemoIdentityDocument, getDocumentValidity } from "@/schema/demo-documents";
import { DEMO_REFERENCE_DATE, type DemoDocumentKind, type DemoPersona } from "@/schema/demo-personas";
import { getDemoDocumentDetails } from "@/schema/demo-document-details";
import { getEmergencyCard, getMissingHealthFields } from "@/schema/emergency-cards";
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

export function PhoneDocumentDetails({ persona, kind, labelledBy, onShowQr, onAction, onAsk }: { persona: DemoPersona; kind: DemoDocumentKind; labelledBy: string; onShowQr: (kind: DemoDocumentKind) => void; onAction: (title: string) => void; onAsk: () => void }) {
  const t = useTranslations("home.phone.documentDetails");
  const identity = useTranslations("home.phone.identityDetails.status");
  const details = useRef<HTMLDivElement>(null);
  const expiration = kind === "identity" ? getDemoIdentityDocument(persona.id)?.validUntil : getDemoDocumentDetails(persona.id, kind)?.fields.find(field => field.label === "validUntil")?.value;
  const validity = getDocumentValidity(expiration);
  const incomplete = kind === "medical" && getMissingHealthFields(getEmergencyCard(persona.id)).length > 0;
  const tone = kind === "medical" ? incomplete ? "warning" : "info" : validity === "valid" ? "valid" : validity === "unknown" ? "info" : "warning";
  const StatusIcon = tone === "valid" ? CheckCircle : tone === "warning" ? ExclamationCircle : InfoCircle;
  const status = kind === "medical" ? t(incomplete ? "status.healthIncomplete" : "status.healthDeclared") : validity === "unknown" ? t("status.noExpiry") : identity(validity);
  const actions = [
    { key: "qr", Icon: QrCodeScan, label: t(kind === "identity" ? "actions.confirmIdentity" : "actions.confirmData") },
    { key: "details", Icon: CreditCard2Front, label: t(kind === "identity" ? "actions.identityData" : "actions.details") },
    { key: "protect", Icon: ShieldCheck, label: t(kind === "identity" ? "actions.reservePesel" : kind === "medical" ? "actions.sharing" : "actions.lostWallet") },
    { key: "ask", Icon: ThreeDots, label: t("actions.ask") },
  ];
  return <div className="phone-document-sheet" data-document-details={kind}>
    <DocumentHero key={`${persona.id}:${kind}`} persona={persona} kind={kind} onShowQr={onShowQr} />
    <div className="phone-document-status" data-document-validity={kind === "medical" ? incomplete ? "incomplete" : "declared" : validity} data-tone={tone}><StatusIcon aria-hidden="true" /><strong>{status}</strong></div>
    <nav className="phone-document-quick" aria-label={t("actionsLabel")}>
      {actions.map(({ key, Icon, label }) => <button key={key} type="button" data-document-action={key} onClick={() => { if (key === "qr") onShowQr(kind); else if (key === "ask") onAsk(); else if (key === "protect") onAction(label); else { details.current?.focus({ preventScroll: true }); details.current?.scrollIntoView({ behavior: "auto", block: "start" }); } }}><span><Icon aria-hidden="true" /></span>{label}</button>)}
    </nav>
    <div ref={details} tabIndex={-1} className="phone-document-data" role="group" aria-labelledby={labelledBy}>
    {kind === "identity" ? <PhoneIdentityDetails persona={persona} labelledBy={labelledBy} /> : <DocumentInformation persona={persona} kind={kind} labelledBy={labelledBy} />}
    </div>
  </div>;
}
