"use client";

import { useId } from "react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { ArrowUpRight, CalendarCheck, ChatDots, CreditCard2Front, InfoCircle, QrCodeScan } from "react-bootstrap-icons";
import type { DemoDocumentKind, DemoPersona } from "@/schema/demo-personas";
import { SERVICE_SECTIONS, type ServiceId } from "@/schema/services";
import { getServiceGuide, serviceSource } from "@/schema/service-guides";
import { getServiceFacts, SERVICE_DOCUMENTS } from "@/schema/service-facts";
import { getDocumentValidity } from "@/schema/demo-documents";
import { getDemoDocumentValidity } from "@/schema/document-validity";
import { serviceIcons } from "./service-icons";
import { PhoneActionRow } from "./action-row";
import { PhoneSafetyNotice } from "./safety-notice";
import "./services.css";

export function PhoneServiceDetails({ service, persona, onAssistant, onDocument, onTasks, onQr }: {
  service: ServiceId; persona: DemoPersona; onAssistant: (prompt: string) => void; onDocument: (kind: DemoDocumentKind) => void; onTasks: () => void; onQr: () => void;
}) {
  const t = useTranslations("home.phone"), locale = useLocale(), format = useFormatter(), id = useId();
  const guide = getServiceGuide(locale, service)!, Icon = serviceIcons[service];
  const group = SERVICE_SECTIONS.find(section => section.services.some(item => item === service))!;
  const title = t(`serviceCatalog.items.${service}`), facts = getServiceFacts(persona.id, service);
  const document = SERVICE_DOCUMENTS[service];
  const source = serviceSource(service);
  return <section className="phone-section-page phone-service-group phone-service-detail" data-tone={group.tone} data-service-detail={service} aria-labelledby={`${id}-title`}>
    <div className="phone-service-intro"><span className="phone-action-icon" aria-hidden="true"><Icon /></span><div>
      <p>{t(`serviceCatalog.sections.${group.id}`)}</p><h2 id={`${id}-title`}>{title}</h2>
    </div></div>
    <p className="phone-service-description">{guide.description}</p>
    {service === "collision" && <PhoneSafetyNotice typing={false} />}
    {facts.length > 0 && <section className="phone-service-facts" aria-labelledby={`${id}-facts`}>
      <h3 id={`${id}-facts`}>{t("serviceDetails.profileData", { name: persona.name })}</h3>
      <dl>{facts.map(fact => <div key={fact.field} data-service-fact={fact.field}>
        <dt>{t(`serviceDetails.fields.${fact.field}`)}</dt>
        <dd>{fact.value === null ? t("serviceDetails.noData") : fact.format === "message" ? t(`serviceDetails.values.${fact.value}`)
          : fact.format === "date" && getDocumentValidity(fact.value) !== "unknown" ? format.dateTime(new Date(`${fact.value}T00:00:00Z`), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : fact.value}</dd>
      </div>)}</dl>
      {document === "driving" && getDemoDocumentValidity(persona.id, document) === "expired" && <p className="phone-service-expired" data-service-expired>{t("expiredDocumentShort")}</p>}
    </section>}
    <section className="phone-service-prepare" aria-labelledby={`${id}-prepare`}><h3 id={`${id}-prepare`}>{t("serviceDetails.prepare")}</h3><p>{guide.prepare}</p></section>
    <section className="phone-service-steps" aria-labelledby={`${id}-steps`}><h3 id={`${id}-steps`}>{t("serviceDetails.steps")}</h3><ol>{guide.steps.map(step => <li key={step}>{step}</li>)}</ol></section>
    <div className="phone-service-actions">
      {document && persona.documents.some(kind => kind === document) && <PhoneActionRow icon={<CreditCard2Front />} data-service-document={document} onClick={() => onDocument(document)}>{t("serviceDetails.openDocument", { document: t(`cards.${document}`) })}</PhoneActionRow>}
      {service === "yourCases" && <PhoneActionRow icon={<CalendarCheck />} data-service-tasks onClick={onTasks}>{t("todoTitle")}</PhoneActionRow>}
      {service === "checkIdentity" && <PhoneActionRow icon={<QrCodeScan />} data-service-scanner onClick={onQr}>{t("serviceDetails.openScanner")}</PhoneActionRow>}
      <PhoneActionRow icon={<ChatDots />} data-service-assistant onClick={() => onAssistant(t("serviceDetails.askPrompt", { service: title }))}>{t("serviceDetails.ask")}</PhoneActionRow>
      <a className="phone-service-official" data-service-official href={source} target="_blank" rel="noopener noreferrer"><ArrowUpRight aria-hidden="true" />{t(service === "zusVisit" ? "serviceDetails.zusLink" : "serviceDetails.officialLink")}<small>{new URL(source).hostname}</small></a>
    </div>
    <p className="phone-service-scope"><InfoCircle aria-hidden="true" />{t("serviceDetails.scope")}</p>
  </section>;
}
