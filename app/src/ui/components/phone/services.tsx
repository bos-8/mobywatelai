"use client";

import { useId } from "react";
import { useTranslations } from "next-intl";
import { HeartPulse } from "react-bootstrap-icons";
import { SERVICE_SECTIONS, type ServiceId } from "@/schema/services";
import { PhoneActionRow } from "./action-row";
import { serviceIcons } from "./service-icons";
import "./services.css";

export function PhoneServices({ hasMedical, onMedical, onSelect }: { hasMedical: boolean; onMedical: () => void; onSelect: (service: ServiceId) => void }) {
  const t = useTranslations("home.phone"), id = useId();
  return <section className="phone-section-page phone-services" data-phone-services aria-label={t("bottomNav.services")}>
    {SERVICE_SECTIONS.map(group => <section key={group.id} className="phone-service-group" data-service-section={group.id} data-tone={group.tone} aria-labelledby={`${id}-${group.id}`}>
      <h2 id={`${id}-${group.id}`}>{t(`serviceCatalog.sections.${group.id}`)}</h2>
      <div className="phone-service-list">
        {group.services.map(service => { const Icon = serviceIcons[service], title = t(`serviceCatalog.items.${service}`); return <PhoneActionRow key={service} icon={<Icon />} data-phone-service={service} onClick={() => onSelect(service)}>{title}</PhoneActionRow>; })}
        {group.id === "health" && hasMedical && <PhoneActionRow icon={<HeartPulse />} data-phone-service="medical" onClick={onMedical}>{t("cards.medical")}</PhoneActionRow>}
      </div>
    </section>)}
  </section>;
}
