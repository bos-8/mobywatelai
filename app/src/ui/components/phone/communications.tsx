"use client";

import { useFormatter, useTranslations } from "next-intl";
import { Bell, Check2All, Envelope, EnvelopeOpen, ShieldCheck } from "react-bootstrap-icons";
import { getCommunications, type CommunicationView, type CommunicationItemId } from "@/schema/phone-communications";
import type { DemoPersona } from "@/schema/demo-personas";
import { PhoneActionRow } from "./action-row";
import "./communications.css";

export function PhoneCommunications({ view, itemId, persona, readIds, onOpen, onReadAll, onRelated }: {
  view: CommunicationView; itemId: CommunicationItemId | null; persona: DemoPersona; readIds: readonly string[];
  onOpen: (id: CommunicationItemId) => void; onReadAll: () => void; onRelated: (id: CommunicationItemId) => void;
}) {
  const t = useTranslations("home.phone.communications"), format = useFormatter();
  const items = getCommunications(view, persona), selected = items.find(item => item.id === itemId);
  const unread = items.filter(item => !readIds.includes(`${view}:${item.id}`)).length;
  const date = (value: string) => format.dateTime(new Date(value), { year: "numeric", month: "long", day: "numeric" });
  if (selected) return <article className="phone-communications phone-message" data-communication-detail={selected.id} aria-label={t(`${view}.${selected.id}.title`)}>
    <div className="phone-message-sender"><span aria-hidden="true">{view === "inbox" ? <EnvelopeOpen /> : <Bell />}</span><div><strong>{t(`${view}.${selected.id}.sender`)}</strong><time dateTime={selected.date}>{date(selected.date)}</time></div></div>
    <h2 tabIndex={-1}>{t(`${view}.${selected.id}.title`)}</h2>
    <p>{t(`${view}.${selected.id}.body`, { name: persona.name })}</p>
    <PhoneActionRow data-communication-related icon={<ShieldCheck />} onClick={() => onRelated(selected.id)}>{t(`${view}.${selected.id}.action`)}</PhoneActionRow>
  </article>;
  return <section className="phone-communications" data-communications={view} aria-label={t(`${view}.title`)}>
    <div className="phone-communications-summary"><p role="status">{unread ? t("unreadCount", { count: unread }) : t("allRead")}</p><button type="button" data-communications-read-all disabled={!unread} onClick={onReadAll}><Check2All aria-hidden="true" />{t("markAllRead")}</button></div>
    <div className="phone-communications-list">{items.map(item => {
      const isUnread = !readIds.includes(`${view}:${item.id}`);
      return <PhoneActionRow key={item.id} data-communication-item={item.id} data-unread={isUnread} icon={view === "inbox" ? isUnread ? <Envelope /> : <EnvelopeOpen /> : <Bell />} onClick={() => onOpen(item.id)}>
        <span className="phone-message-meta"><span>{t(`${view}.${item.id}.sender`)}</span><time dateTime={item.date}>{date(item.date)}</time></span>
        <strong>{t(`${view}.${item.id}.title`)}{isUnread && <span className="phone-message-unread">{t("new")}</span>}</strong>
        <span className="phone-message-preview">{t(`${view}.${item.id}.preview`)}</span>
      </PhoneActionRow>;
    })}</div>
  </section>;
}
