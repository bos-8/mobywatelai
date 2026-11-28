"use client";

import { useId, type ReactNode } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { Calendar3, CalendarPlus, CarFront } from "react-bootstrap-icons";
import type { DemoPersona } from "@/schema/demo-personas";
import { getCalendarTasks, type CalendarTaskCategory } from "@/schema/calendar-tasks";

export function ReminderCard({ title, detail, icon, onClick, onAddToCalendar, kind }: {
  title: string; detail: string; icon: ReactNode; onClick: () => void; onAddToCalendar: () => void; kind: CalendarTaskCategory;
}) {
  const t = useTranslations("home.phone.calendar");
  return <div className="phone-reminder">
    <button type="button" className="phone-reminder-main" onClick={onClick}>
      {icon}<strong>{title}</strong><small>{detail}</small>
    </button>
    <button type="button" className="phone-calendar-add" onClick={onAddToCalendar} data-calendar-add={kind} aria-label={t("addForTask", { task: title })}>
      <CalendarPlus aria-hidden="true" /><span>{t("add")}</span>
    </button>
  </div>;
}

export function PhoneReminders({ persona, onSelect, onAddToCalendar }: {
  persona: DemoPersona; onSelect: (title: string) => void; onAddToCalendar: (kind: CalendarTaskCategory) => void;
}) {
  const t = useTranslations("home.phone");
  const format = useFormatter();
  const titleId = useId();
  const nearestDate = (kind: CalendarTaskCategory) => {
    const date = getCalendarTasks(persona.id, kind)[0]?.date;
    return date ? format.dateTime(new Date(`${date}T00:00:00.000Z`), { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }) : t("calendar.noDateShort");
  };
  const reminders = [
    { id: "document" as const, title: t(persona.id === "A04" ? "reminderOne" : "checkDocuments"), detail: nearestDate("document"), icon: <Calendar3 aria-hidden="true" /> },
    ...(persona.documents.some(kind => kind === "vehicle") ? [{ id: "vehicle" as const, title: t("reminderTwo"), detail: nearestDate("vehicle"), icon: <CarFront aria-hidden="true" /> }] : []),
  ];
  return <section className="phone-reminders" aria-labelledby={titleId}>
    <div className="phone-section-heading"><h2 id={titleId}>{t("reminders")}</h2><span>{reminders.length}</span></div>
    <div className="phone-reminder-list">{reminders.map(reminder => <ReminderCard key={reminder.id}
      title={reminder.title} detail={reminder.detail} icon={reminder.icon} kind={reminder.id}
      onClick={() => onSelect(reminder.title)} onAddToCalendar={() => onAddToCalendar(reminder.id)} />)}</div>
  </section>;
}
