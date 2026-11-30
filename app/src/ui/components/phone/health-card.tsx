"use client";

import { useTranslations } from "next-intl";
import { ExclamationCircle, People } from "react-bootstrap-icons";
import type { DemoPersona } from "@/schema/demo-personas";
import { getMissingHealthFields, type EmergencyCard, type EmergencyContact } from "@/schema/emergency-cards";
import { CardFields } from "@/ui/basic/card";
import { EmergencySupportDetails } from "./emergency-support";

export function EmergencyContactDetails({ contact }: { contact: Pick<EmergencyContact, "name" | "relationship" | "phone"> | null }) {
  const t = useTranslations("home.qr");
  return contact ? <span className="phone-health-contact" data-health-contact tabIndex={-1}><span>{contact.name} · {t(`relationships.${contact.relationship}`)}</span><span>{contact.phone || t("phoneNotProvided")}</span></span> : t("notProvided");
}

export function HealthFields({ card, personaId, includeSharing = false }: { card: EmergencyCard | null; personaId: string; includeSharing?: boolean }) {
  const t = useTranslations("home.qr"), details = useTranslations("home.phone.documentDetails");
  const fields = [
    { label: t("fields.conditions"), value: card?.conditions ? card.conditions.map(item => t(`conditions.${item}`)).join(", ") || t("noneDeclared") : t("notProvided") },
    { label: t("fields.medications"), value: card?.medications ? card.medications.map(item => t(`medications.${item}`)).join(", ") || t("noneDeclared") : t("notProvided") },
    { label: t("fields.allergies"), value: card?.allergies ? card.allergies.map(item => t(`allergies.${item}`)).join(", ") || t("noneDeclared") : t("notProvided") },
    { label: t("fields.bloodGroup"), value: card?.bloodGroup || t("notProvided") },
    { label: t("fields.contact"), value: <EmergencyContactDetails contact={card?.contact || null} /> },
    ...(includeSharing ? [{ label: details("fields.sharing"), value: details(`values.${card?.sharingEnabled ? "enabled" : "disabled"}`) }] : []),
  ];
  return <div className="phone-health-fields" data-health-fields><CardFields fields={fields} /><EmergencySupportDetails personaId={personaId} /></div>;
}

export function HealthCompletionNotice({ persona, card }: { persona: DemoPersona; card: EmergencyCard | null }) {
  const t = useTranslations("home.health"), qr = useTranslations("home.qr");
  const missing = getMissingHealthFields(card);
  if (!missing.length) return null;
  return <aside className="phone-health-completion" tabIndex={-1} aria-label={t("completeTitle")} data-health-incomplete>
    <ExclamationCircle aria-hidden="true" /><div><h2>{t("completeTitle")}</h2><p>{t("missingIntro")}</p>
      <ul>{missing.map(field => <li key={field}>{qr(`fields.${field}`)}</li>)}</ul>
      {persona.age >= 65 && <p>{t("seniorHint")}</p>}
    </div>
  </aside>;
}

export function PublicContactNotice() {
  const t = useTranslations("home.health");
  return <p className="phone-health-public-note" data-public-contact-notice><People aria-hidden="true" />{t("publicContactNotice")}</p>;
}
