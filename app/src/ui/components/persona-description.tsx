"use client";

import { useTranslations } from "next-intl";
import type { DemoPersona } from "@/schema/demo-personas";
import { getEmergencyCard, getMissingHealthFields } from "@/schema/emergency-cards";

export function PersonaDescription({ persona }: { persona: DemoPersona }) {
  const t = useTranslations("home.personas"), phone = useTranslations("home.phone"), qr = useTranslations("home.qr"), health = useTranslations("home.health");
  const card = getEmergencyCard(persona.id), missing = getMissingHealthFields(card);
  return <section className="person-description" aria-label={t("personDetails", { name: persona.name })} data-persona-description={persona.id}>
    <p><strong>{t("age", { age: persona.age })}</strong> · <strong>{t(`roles.${persona.role}`)}</strong> · {persona.city}</p>
    <p>{t(`summaries.${persona.id}`)}</p>
    <dl>
      <div><dt>{phone("documents")}</dt><dd>{persona.documents.map((kind, index) => <span key={kind}>{index > 0 && ", "}<strong>{phone(kind === "driving" && persona.id === "A02" ? "temporaryDriving" : `cards.${kind}`)}</strong></span>)}</dd></div>
      {card && <>
        <div><dt>{qr("fields.conditions")}</dt><dd><strong>{card.conditions ? card.conditions.map(item => qr(`conditions.${item}`)).join(", ") || qr("noneDeclared") : qr("notProvided")}</strong></dd></div>
        <div><dt>{qr("fields.medications")}</dt><dd><strong>{card.medications ? card.medications.map(item => qr(`medications.${item}`)).join(", ") || qr("noneDeclared") : qr("notProvided")}</strong></dd></div>
        {missing.length > 0 && <div><dt><strong>{health("completeTitle")}</strong></dt><dd>{missing.map(field => qr(`fields.${field}`)).join(", ")}</dd></div>}
      </>}
    </dl>
    {card?.publicContactEnabled && <p className="person-description-public"><strong>{qr("publicContactTitle")}</strong><br />{health("publicContactNotice")}</p>}
  </section>;
}
