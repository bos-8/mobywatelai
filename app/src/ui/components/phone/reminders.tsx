"use client";

import type { ReactNode } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { Calendar3, CalendarPlus, CarFront, ChevronRight, HeartPulse, ListCheck } from "react-bootstrap-icons";
import type { DemoDocumentKind, DemoPersona } from "@/schema/demo-personas";
import { getDocumentValidity } from "@/schema/demo-documents";
import { getEmergencyCard, getMissingHealthFields } from "@/schema/emergency-cards";
import { getCalendarTasks, type CalendarTaskCategory } from "@/schema/calendar-tasks";

export function ReminderCard({ id, title, detail, icon, onClick, onAddToCalendar, kind, expired }: {
  id: string; title: string; detail: string; icon: ReactNode; onClick: () => void;
  onAddToCalendar?: () => void; kind?: CalendarTaskCategory;
  expired?: boolean;
}) {
  const t = useTranslations("home.phone.calendar");
  return <div className="phone-reminder" data-reminder-expired={expired || undefined}>
    <button type="button" className="phone-reminder-main" data-phone-reminder={id} onClick={onClick}>
      {icon}<strong>{title}</strong><small>{detail}</small>
    </button>
    {onAddToCalendar && <button type="button" className="phone-calendar-add" onClick={onAddToCalendar} data-calendar-add={kind} aria-label={t("addForTask", { task: title })}>
      <CalendarPlus aria-hidden="true" /><span>{t("add")}</span>
    </button>}
  </div>;
}

function useReminders(persona: DemoPersona) {
  const t = useTranslations("home.phone");
  const health = useTranslations("home.health");
  const format = useFormatter();
  const missing = getMissingHealthFields(getEmergencyCard(persona.id));
  const expiredDocument = getCalendarTasks(persona.id, "document").find(task => getDocumentValidity(task.date) === "expired");
  const nearestDate = (kind: CalendarTaskCategory) => {
    const date = getCalendarTasks(persona.id, kind)[0]?.date;
    return date ? format.dateTime(new Date(`${date}T00:00:00.000Z`), { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }) : t("calendar.noDateShort");
  };
  const reminders: { id: "health" | "document" | "vehicle"; title: string; detail: string; icon: ReactNode; expired?: boolean; documentKind?: DemoDocumentKind }[] = [
    ...(missing.length ? [{ id: "health" as const, title: health("completeTitle"), detail: health("missingCount", { count: missing.length }), icon: <HeartPulse aria-hidden="true" /> }] : []),
    { id: "document" as const, title: t(expiredDocument ? "expiredDocuments" : persona.id === "A04" ? "reminderOne" : "checkDocuments"), detail: nearestDate("document"), icon: <Calendar3 aria-hidden="true" />, expired: !!expiredDocument, documentKind: expiredDocument?.documentKind },
    ...(persona.documents.some(kind => kind === "vehicle") ? [{ id: "vehicle" as const, title: t("reminderTwo"), detail: nearestDate("vehicle"), icon: <CarFront aria-hidden="true" /> }] : []),
  ];
  return reminders;
}

export function PhoneTaskSummary({ persona, onOpen, onCalendar, extraCount = 0 }: { persona: DemoPersona; onOpen: () => void; onCalendar: () => void; extraCount?: number }) {
  const t = useTranslations("home.phone"), reminders = useReminders(persona);
  return <section className="phone-reminders" aria-label={t("todoTitle")}>
    <h2 className="phone-todo-heading"><button type="button" className="phone-todo-summary" data-phone-todo onClick={onOpen}>
      <ListCheck aria-hidden="true" /><span><strong>{t("todoTitle")}</strong><small data-todo-count={reminders.length + extraCount}>{t("attentionCount", { count: reminders.length + extraCount })}</small></span><ChevronRight aria-hidden="true" />
    </button></h2>
    <button type="button" className="phone-calendar-entry-link" data-open-calendar onClick={onCalendar}><Calendar3 aria-hidden="true" />{t("agenda.title")}<ChevronRight aria-hidden="true" /></button>
  </section>;
}

export function PhoneReminders({ persona, onSelect, onOpenHealth, onOpenDocument, onAddToCalendar, onCalendar }: {
  persona: DemoPersona; onSelect: (title: string) => void; onOpenHealth: () => void; onOpenDocument: (kind: DemoDocumentKind) => void; onAddToCalendar: (kind: CalendarTaskCategory) => void; onCalendar: () => void;
}) {
  const t = useTranslations("home.phone"), reminders = useReminders(persona);
  return <section className="phone-reminders phone-tasks-page" data-phone-tasks aria-label={t("todoTitle")}>
    <button type="button" className="phone-calendar-entry-link" data-open-calendar onClick={onCalendar}><Calendar3 aria-hidden="true" />{t("agenda.title")}<ChevronRight aria-hidden="true" /></button>
    <p className="phone-tasks-count">{t("attentionCount", { count: reminders.length })}</p>
    <div className="phone-reminder-list">{reminders.map(reminder => {
      const kind = reminder.id === "health" ? undefined : reminder.id;
      return <ReminderCard key={reminder.id} id={reminder.id} title={reminder.title} detail={reminder.detail} icon={reminder.icon} kind={kind} expired={reminder.expired}
        onClick={() => reminder.id === "health" ? onOpenHealth() : reminder.documentKind ? onOpenDocument(reminder.documentKind) : onSelect(reminder.title)}
        onAddToCalendar={kind ? () => onAddToCalendar(kind) : undefined} />;
    })}</div>
  </section>;
}
