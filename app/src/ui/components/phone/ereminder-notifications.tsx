"use client";

import { useTranslations } from "next-intl";
import { Bell, Check2, Calendar3 } from "react-bootstrap-icons";
import type { DueReminder } from "@/schema/reminder-calendar";
import { useCalendarLabels } from "./calendar-labels";

export function EReminderNotifications({ personaId, items, onOpen, onDismiss }: { personaId: string; items: readonly DueReminder[]; onOpen: (day: string) => void; onDismiss: (keys: readonly string[]) => void }) {
  const t = useTranslations("home.phone.agenda"), labels = useCalendarLabels(personaId);
  if (!items.length) return null;
  return <section className="phone-ereminder-notifications" aria-label={t("reminders")} data-ereminder-notifications>
    <h2><Bell aria-hidden="true" />{t("reminders")}</h2>
    {items.map(item => <article className="phone-ereminder-card" key={item.key} data-ereminder-due={item.key}>
      <small>{t("notificationTitle")}</small><h3>{labels.title(item.entry)}</h3><p>{t("dueDate", { date: labels.date(item.entry.date) })}</p>
      <time dateTime={`${item.scheduledDay}T${item.time}`}>{labels.date(item.scheduledDay)} · {item.time}</time>
      <div className="phone-agenda-actions"><button type="button" data-ereminder-open onClick={() => onOpen(item.entry.date)}><Calendar3 aria-hidden="true" />{t("openCalendar")}</button><button type="button" data-ereminder-dismiss onClick={() => onDismiss([item.key])}><Check2 aria-hidden="true" />{t("dismiss")}</button></div>
    </article>)}
  </section>;
}
