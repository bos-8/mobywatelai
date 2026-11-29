"use client";

import { useId } from "react";
import { useTranslations } from "next-intl";
import { Book, Briefcase, Building, BusFront, CameraVideo, CarFront, Check2Square, ClockHistory, CreditCard, FileEarmarkLock, FileEarmarkText, Folder2Open, Globe, HeartPulse, House, Passport, Pen, PenFill, PersonBadge, PersonCheck, PersonVcard, Prescription2, Receipt, Shield, ShieldCheck, ShieldLock, Speedometer2, TicketPerforated, TrainFront, Tree, Virus, Water, Wifi, Wind } from "react-bootstrap-icons";
import { SERVICE_SECTIONS, type ServiceId } from "@/schema/services";
import { PhoneActionRow } from "./action-row";
import "./services.css";

const icons: Record<ServiceId, typeof ShieldLock> = {
  reservePesel: ShieldLock, reserveDocument: FileEarmarkLock, onlineSafety: ShieldCheck, checkIdentity: PersonVcard, checkPesel: PersonCheck,
  defenceTraining: Shield, safetyGuide: Book, publicHealth: Virus, prescriptions: Prescription2, patientAccount: HeartPulse,
  landRegister: House, passportCollection: Passport, qualifiedSignature: Pen, handleCase: FileEarmarkText, yourCases: Folder2Open,
  identityCollection: PersonVcard, zusVisit: CameraVideo, elections: Check2Square, personalSignature: PenFill,
  collision: CarFront, checkInsurance: ShieldCheck, penaltyPoints: Speedometer2, drivingEntitlements: PersonBadge, vehicleHistory: ClockHistory,
  ePayments: CreditCard, fines: Receipt, companyRegister: Building, company: Briefcase, environmentViolation: Tree, airQuality: Wind,
  floodAlert: Water, odysseus: Globe, safeBus: BusFront, bilkom: TrainFront, mkaCard: TicketPerforated, internetAccess: Wifi,
};

export function PhoneServices({ hasMedical, onMedical, onUnavailable, onAssistant }: { hasMedical: boolean; onMedical: () => void; onUnavailable: (title: string) => void; onAssistant?: (prompt: string) => void }) {
  const t = useTranslations("home.phone"), id = useId();
  return <section className="phone-section-page phone-services" data-phone-services aria-label={t("bottomNav.services")}>
    {SERVICE_SECTIONS.map(group => <section key={group.id} className="phone-service-group" data-service-section={group.id} data-tone={group.tone} aria-labelledby={`${id}-${group.id}`}>
      <h2 id={`${id}-${group.id}`}>{t(`serviceCatalog.sections.${group.id}`)}</h2>
      <div className="phone-service-list">
        {group.services.map(service => { const Icon = icons[service], title = t(`serviceCatalog.items.${service}`); return <PhoneActionRow key={service} icon={<Icon />} data-phone-service={service} onClick={() => {
          if (onAssistant && ["reservePesel", "reserveDocument", "checkPesel", "onlineSafety", "collision", "drivingEntitlements", "checkInsurance", "yourCases", "environmentViolation"].includes(service)) onAssistant(title);
          else onUnavailable(title);
        }}>{title}</PhoneActionRow>; })}
        {group.id === "health" && hasMedical && <PhoneActionRow icon={<HeartPulse />} data-phone-service="medical" onClick={onMedical}>{t("cards.medical")}</PhoneActionRow>}
      </div>
    </section>)}
  </section>;
}
