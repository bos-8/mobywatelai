"use client";

import { useTranslations } from "next-intl";
import { ChatDots, ExclamationTriangle, HeartPulse, ShieldLock } from "react-bootstrap-icons";

export function PhoneServices({ hasMedical, onMedical, onUnavailable }: { hasMedical: boolean; onMedical: () => void; onUnavailable: (title: string) => void }) {
  const t = useTranslations("home.phone");
  return <section className="phone-section-page" data-phone-services>
    <div className="phone-service-list">
      {hasMedical && <button type="button" data-phone-service="medical" onClick={onMedical}><HeartPulse aria-hidden="true" /><span>{t("cards.medical")}</span></button>}
      <button type="button" onClick={() => onUnavailable(t("services.pesel"))}><ShieldLock aria-hidden="true" /><span>{t("services.pesel")}</span></button>
      <button type="button" onClick={() => onUnavailable(t("services.report"))}><ExclamationTriangle aria-hidden="true" /><span>{t("services.report")}</span></button>
    </div>
  </section>;
}

export function PhoneAssistant() {
  const t = useTranslations("home.phone");
  return <section className="phone-section-page phone-assistant-page" data-phone-assistant>
    <ChatDots aria-hidden="true" /><p>{t("placeholder")}</p>
  </section>;
}
