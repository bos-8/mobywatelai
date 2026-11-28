"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import type { DemoPersona } from "@/schema/demo-personas";
import { getDemoPersona } from "@/schema/demo-personas";
import { canReadEmergencyCard, getEmergencyCard } from "@/schema/emergency-cards";
import { parsePersonQr } from "@/schema/qr";

export function QrResult({ value, reader }: { value: string; reader: DemoPersona }) {
  const t = useTranslations("home.qr");
  const parsed = parsePersonQr(value);
  if (!parsed) return <p role="alert" className="phone-qr-error" data-qr-result="invalid">{t("errors.unsupported")}</p>;
  const subject = getDemoPersona(parsed.personaId);
  const card = getEmergencyCard(subject.id);
  if (parsed.kind === "emergency" && !card?.sharingEnabled) return <p role="alert" className="phone-qr-error" data-qr-result="sharingOff">{t("sharingOff")}</p>;
  if (parsed.kind === "emergency" && !canReadEmergencyCard(reader.id, subject.id)) return <p role="alert" className="phone-qr-error" data-qr-result="denied">{t("errors.denied")}</p>;
  return <section className="phone-qr-result" aria-label={t("receivedData")} data-qr-result={parsed.kind} data-qr-subject={subject.id}>
    <p className="phone-qr-hint">{t("reader", { name: reader.name })}</p>
    <div className="phone-qr-person"><Image src={subject.portrait} width={256} height={336} sizes="48px" alt="" /><div><h2>{subject.name}</h2><p>{t("age", { age: subject.age })}</p></div></div>
    {parsed.kind === "identity" ? <p>{t("identityDocument")}</p> : card && <>
      <dl className="phone-qr-fields">
        <div><dt>{t("fields.conditions")}</dt><dd>{card.conditions.map(item => t(`conditions.${item}`)).join(", ")}</dd></div>
        <div><dt>{t("fields.medications")}</dt><dd>{card.medications.map(item => t(`medications.${item}`)).join(", ")}</dd></div>
        <div><dt>{t("fields.allergies")}</dt><dd>{t("notProvided")}</dd></div>
        <div><dt>{t("fields.bloodGroup")}</dt><dd>{card.bloodGroup || t("notProvided")}</dd></div>
        <div><dt>{t("fields.contact")}</dt><dd>{card.contact.name} · {t(`relationships.${card.contact.relationship}`)}<small>{card.contact.reference} · {t("phoneNotProvided")}</small></dd></div>
      </dl>
      <p className="phone-qr-hint">{t("declaredData")}</p>
    </>}
  </section>;
}
