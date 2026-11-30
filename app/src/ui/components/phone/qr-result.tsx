"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import type { DemoPersona } from "@/schema/demo-personas";
import { getDemoPersona } from "@/schema/demo-personas";
import { canReadEmergencyCard, getEmergencyCard, getPublicEmergencyContact } from "@/schema/emergency-cards";
import { parsePersonQr } from "@/schema/qr";
import { EmergencyContactDetails, HealthFields } from "./health-card";
import { DocumentQrFields } from "./document-qr-fields";
import { DocumentCardData } from "./document-card-data";
import { EmergencySupportDetails } from "./emergency-support";

export function QrResult({ value, reader }: { value: string; reader: DemoPersona }) {
  const t = useTranslations("home.qr");
  const parsed = parsePersonQr(value);
  if (!parsed) return <p role="alert" className="phone-qr-error" data-qr-result="invalid">{t("errors.unsupported")}</p>;
  const subject = getDemoPersona(parsed.personaId);
  const card = getEmergencyCard(subject.id);
  const publicContact = getPublicEmergencyContact(subject.id);
  const medicalAccess = canReadEmergencyCard(reader.id, subject.id);
  if (parsed.kind === "emergency" && !card?.sharingEnabled && !publicContact) return <p role="alert" className="phone-qr-error" data-qr-result="sharingOff">{t("sharingOff")}</p>;
  if (parsed.kind === "emergency" && !medicalAccess && !publicContact) return <p role="alert" className="phone-qr-error" data-qr-result="denied">{t("errors.denied")}</p>;
  const publicOnly = parsed.kind === "emergency" && !medicalAccess && publicContact !== null;
  return <section className="phone-qr-result" aria-label={t("receivedData")} data-qr-result={publicOnly ? "publicContact" : parsed.kind} data-qr-subject={subject.id}>
    <p className="phone-qr-hint">{t("reader", { name: reader.name })}</p>
    <div className="phone-qr-person"><Image src={subject.portrait} width={256} height={336} sizes="48px" alt="" /><div><h2>{subject.name}</h2><p>{t("age", { age: subject.age })}</p></div></div>
    {parsed.kind === "identity" ? <div data-qr-document="identity"><h3>{t("identityDocument")}</h3><DocumentCardData persona={subject} kind="identity" /></div> : parsed.kind === "document" ? <DocumentQrFields personaId={subject.id} kind={parsed.documentKind} /> : publicOnly ? <div data-qr-public-contact>
      <h3>{t("publicContactTitle")}</h3><p className="phone-qr-hint">{t("publicContactHint")}</p>
      <dl className="phone-qr-fields"><div><dt>{t("fields.contact")}</dt><dd><EmergencyContactDetails contact={publicContact} /></dd></div></dl>
      <EmergencySupportDetails personaId={subject.id} publicOnly />
    </div> : card && <>
      <HealthFields card={card} personaId={subject.id} />
      <p className="phone-qr-hint">{t("declaredData")}</p>
    </>}
  </section>;
}
