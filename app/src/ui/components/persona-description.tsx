"use client";

import { useTranslations } from "next-intl";
import type { DemoPersona } from "@/schema/demo-personas";
import { getEmergencyCard, getMissingHealthFields } from "@/schema/emergency-cards";
import { PESEL_RESERVATIONS } from "@/schema/demo-citizen-check";

export function PersonaDescription({ persona }: { persona: DemoPersona }) {
  const t = useTranslations("home.personas"), phone = useTranslations("home.phone"), qr = useTranslations("home.qr"), health = useTranslations("home.health");
  const card = getEmergencyCard(persona.id), missing = getMissingHealthFields(card);
  const [firstName, ...surname] = persona.name.split(" ");
  const reserved = PESEL_RESERVATIONS[persona.id];
  return <section className="person-description" aria-label={t("personDetails", { name: persona.name })} data-persona-description={persona.id}>
    <table className="person-facts" data-persona-facts>
      <caption className="sr-only">{t("personDetails", { name: persona.name })}</caption>
      <tbody>
      <tr><th scope="row">{t("fields.firstName")}</th><td>{firstName}</td></tr>
      <tr><th scope="row">{t("fields.lastName")}</th><td>{surname.join(" ")}</td></tr>
      <tr><th scope="row">{t("fields.age")}</th><td>{t("age", { age: persona.age })}</td></tr>
      <tr><th scope="row">{t("fields.city")}</th><td>{persona.city}</td></tr>
      <tr><th scope="row">{t("fields.role")}</th><td>{t(`roles.${persona.role}`)}</td></tr>
      {persona.vision !== "none" && <tr><th scope="row">{t("fields.vision")}</th><td>{t(`vision.${persona.vision}`)}</td></tr>}
      <tr><th scope="row">{phone("documents")}</th><td>{persona.documents.map((kind, index) => <span key={kind}>{index > 0 && ", "}<strong>{phone(kind === "driving" && persona.id === "A02" ? "temporaryDriving" : `cards.${kind}`)}</strong></span>)}</td></tr>
      <tr><th scope="row">{t("fields.peselStatus")}</th><td>{t(`peselStatus.${reserved === null ? "unknown" : reserved ? "reserved" : "notReserved"}`)}</td></tr>
      {card && <>
        <tr><th scope="row">{qr("fields.conditions")}</th><td><strong>{card.conditions ? card.conditions.map(item => qr(`conditions.${item}`)).join(", ") || qr("noneDeclared") : qr("notProvided")}</strong></td></tr>
        <tr><th scope="row">{qr("fields.medications")}</th><td>{card.medications ? card.medications.map(item => qr(`medications.${item}`)).join(", ") || qr("noneDeclared") : qr("notProvided")}</td></tr>
        <tr><th scope="row">{qr("fields.bloodGroup")}</th><td>{card.bloodGroup || qr("notProvided")}</td></tr>
      </>}
      </tbody>
    </table>
    <p className="person-description-summary">{t(`summaries.${persona.id}`)}</p>
    {missing.length > 0 && <p className="person-description-missing"><strong>{health("completeTitle")}</strong><br />{missing.map(field => qr(`fields.${field}`)).join(", ")}</p>}
    {card?.publicContactEnabled && <p className="person-description-public"><strong>{qr("publicContactTitle")}</strong><br />{health("publicContactNotice")}</p>}
  </section>;
}
