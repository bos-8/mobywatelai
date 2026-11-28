"use client";

import { useId, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Calendar3, CarFront } from "react-bootstrap-icons";
import type { DemoPersona } from "@/schema/demo-personas";

export function ReminderCard({ title, detail, icon, onClick }: { title: string; detail: string; icon: ReactNode; onClick: () => void }) {
  return <button type="button" className="phone-reminder" onClick={onClick}>
    {icon}<strong>{title}</strong><small>{detail}</small>
  </button>;
}

export function PhoneReminders({ persona, onSelect }: { persona: DemoPersona; onSelect: (title: string) => void }) {
  const t = useTranslations("home.phone");
  const titleId = useId();
  const reminders = [
    { id: "document", title: t(persona.id === "A04" ? "reminderOne" : "checkDocuments"), detail: t(persona.id === "A04" ? "reminderOneDate" : "allDocuments"), icon: <Calendar3 aria-hidden="true" /> },
    ...(persona.documents.some(kind => kind === "vehicle") ? [{ id: "vehicle", title: t("reminderTwo"), detail: t(persona.id === "A04" ? "reminderTwoDate" : "checkDate"), icon: <CarFront aria-hidden="true" /> }] : []),
  ];
  return <section className="phone-reminders" aria-labelledby={titleId}>
    <div className="phone-section-heading"><h2 id={titleId}>{t("reminders")}</h2><span>{reminders.length}</span></div>
    <div className="phone-reminder-list">{reminders.map(reminder => <ReminderCard key={reminder.id}
      title={reminder.title} detail={reminder.detail} icon={reminder.icon} onClick={() => onSelect(reminder.title)} />)}</div>
  </section>;
}
