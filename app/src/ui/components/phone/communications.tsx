"use client";

import { useFormatter, useTranslations } from "next-intl";
import { Bell, Briefcase, CarFront, Check2All, CreditCard2Front, ExclamationCircle, HeartPulse, ListTask, Mortarboard, Passport, People, PersonVcard, ShieldLock } from "react-bootstrap-icons";
import { getCommunications, type CommunicationView, type CommunicationItemId, type CommunicationItem, type CommunicationTarget, type CommunicationTopic } from "@/schema/phone-communications";
import type { DemoPersona } from "@/schema/demo-personas";
import { getDemoContactDetails, getDemoMailEnvelope } from "@/schema/demo-contact-details";
import { getEmergencyCard, getMissingHealthFields } from "@/schema/emergency-cards";
import { getDemoVehicle } from "@/schema/demo-vehicles";
import { PhoneActionRow } from "./action-row";
import { EReminderNotifications } from "./ereminder-notifications";
import type { EReminders } from "./use-ereminders";
import "./communications.css";

const icons: Record<CommunicationTopic, typeof Bell> = {
  identity: PersonVcard, health: HeartPulse, security: ShieldLock, driving: CreditCard2Front, vehicle: CarFront,
  education: Mortarboard, family: People, benefit: PersonVcard, professional: Briefcase, residence: Passport, tasks: ListTask,
};

export function PhoneCommunications({ view, itemId, persona, readIds, onOpen, onReadAll, onRelated, reminders, onCalendar }: {
  view: CommunicationView; itemId: CommunicationItemId | null; persona: DemoPersona; readIds: readonly string[];
  onOpen: (id: CommunicationItemId) => void; onReadAll: () => void; onRelated: (target: CommunicationTarget) => void;
  reminders: EReminders; onCalendar: (date?: string) => void;
}) {
  const t = useTranslations("home.phone.communications"), format = useFormatter();
  const phone = useTranslations("home.phone"), health = useTranslations("home.qr");
  const items = getCommunications(view, persona), selected = items.find(item => item.id === itemId);
  const unread = items.filter(item => !readIds.includes(`${view}:${item.id}`)).length + (view === "notifications" ? reminders.due.length : 0);
  const date = (value: string) => format.dateTime(new Date(value), { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Warsaw" });
  const card = getEmergencyCard(persona.id), vehicle = getDemoVehicle(persona.id), missing = getMissingHealthFields(card);
  const text = (item: CommunicationItem, field: "title" | "preview" | "body" | "sender" | "action") => t(`${item.content}.${field}`, {
    name: persona.name, city: persona.city, count: missing.length, documentCount: persona.documents.length,
    document: item.documentKind ? phone(item.documentKind === "driving" && persona.id === "A02" ? "temporaryDriving" : `cards.${item.documentKind}`) : phone("documents"),
    deadline: item.deadline ? format.dateTime(new Date(`${item.deadline}T12:00:00Z`), { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }) : t("noDeadline"),
    deadlineLabel: item.deadlineField ? phone(`calendar.deadlines.${item.deadlineField}`) : phone("details"),
    missing: format.list(missing.map(field => health(`fields.${field}`))),
    vehicle: vehicle?.model ?? "", registration: vehicle?.registration ?? "", contact: card?.contact?.name ?? health("notProvided"),
  });
  if (selected) {
    const Icon = icons[selected.topic];
    const mail = view === "inbox" ? getDemoMailEnvelope(persona.id, selected.id) : null;
    return <article className="phone-communications phone-message" data-communication-detail={selected.id} data-topic={selected.topic} data-priority={selected.priority} aria-label={text(selected, "title")}>
    <div className="phone-message-sender"><span aria-hidden="true"><Icon /></span><div><strong>{text(selected, "sender")}</strong><time dateTime={selected.date}>{date(selected.date)}</time></div></div>
    {mail && <dl className="phone-message-addresses" data-mail-envelope><div><dt>{t("fromEmail")}</dt><dd data-mail-from>{mail.from}</dd></div><div><dt>{t("toEmail")}</dt><dd data-mail-to>{mail.to}</dd></div></dl>}
    <span className="phone-message-priority">{selected.priority === "attention" && <ExclamationCircle aria-hidden="true" />}{t(`priority.${selected.priority}`)}</span>
    <h2 tabIndex={-1}>{text(selected, "title")}</h2>
    <p>{text(selected, "body")}</p>
    <PhoneActionRow data-communication-related icon={<Icon />} onClick={() => onRelated(selected.target)}>{text(selected, "action")}</PhoneActionRow>
  </article>;
  }
  return <section className="phone-communications" data-communications={view} aria-label={t(`${view}.title`)}>
    {view === "notifications" && <EReminderNotifications personaId={persona.id} items={reminders.due} onOpen={onCalendar} onDismiss={reminders.dismiss} />}
    {view === "inbox" && <p className="phone-inbox-address" data-inbox-email>{getDemoContactDetails(persona.id)?.email}</p>}
    <div className="phone-communications-summary"><p role="status">{unread ? t("unreadCount", { count: unread }) : t("allRead")}</p><button type="button" data-communications-read-all disabled={!unread} onClick={onReadAll}><Check2All aria-hidden="true" />{t("markAllRead")}</button></div>
    <div className="phone-communications-list">{items.map(item => {
      const isUnread = !readIds.includes(`${view}:${item.id}`);
      const Icon = icons[item.topic];
      return <PhoneActionRow key={item.id} data-communication-item={item.id} data-unread={isUnread} data-topic={item.topic} data-priority={item.priority} icon={<Icon />} onClick={() => onOpen(item.id)}>
        <span className="phone-message-meta"><span>{text(item, "sender")}</span><time dateTime={item.date}>{date(item.date)}</time></span>
        <strong>{text(item, "title")}</strong>
        <span className="phone-message-preview">{text(item, "preview")}</span>
        <span className="phone-message-badges"><span className="phone-message-priority">{item.priority === "attention" && <ExclamationCircle aria-hidden="true" />}{t(`priority.${item.priority}`)}</span>{isUnread && <span className="phone-message-unread">{t("new")}</span>}</span>
      </PhoneActionRow>;
    })}</div>
  </section>;
}
