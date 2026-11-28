"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { BoxArrowUpRight, X } from "react-bootstrap-icons";
import type { DemoPersona } from "@/schema/demo-personas";
import { getCalendarTasks, type CalendarTask, type CalendarTaskCategory } from "@/schema/calendar-tasks";
import { createGoogleCalendarUrl } from "@/schema/google-calendar";
import { PhoneIconButton } from "./icon-button";

/** Previews the exact event before opening Google; no account access or save confirmation is implied. */
export function PhoneCalendarDialog({ persona, category, onClose }: {
  persona: DemoPersona; category: CalendarTaskCategory; onClose: () => void;
}) {
  const t = useTranslations("home.phone");
  const format = useFormatter();
  const id = useId();
  const closeButton = useRef<HTMLButtonElement>(null);
  const tasks = getCalendarTasks(persona.id, category);
  const [selectedId, setSelectedId] = useState(tasks[0]?.id ?? "");
  const selected = tasks.find(task => task.id === selectedId);
  useLayoutEffect(() => { closeButton.current?.focus(); }, []);
  const date = (value: string) => format.dateTime(new Date(`${value}T00:00:00.000Z`), { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  const label = (task: CalendarTask) => {
    const document = task.documentKind === "driving" && persona.id === "A02" ? t("temporaryDriving") : t(`cards.${task.documentKind}`);
    return t("calendar.taskLabel", { document, deadline: t(`calendar.deadlines.${task.deadlineField}`) });
  };
  const event = selected ? {
    title: t("calendar.eventTitle", { task: label(selected), name: persona.name }),
    description: t("calendar.eventDescription", { name: persona.name, date: date(selected.date) }), date: selected.date,
  } : null;

  return <div className="phone-notice-backdrop" onClick={onClose}>
    <section role="dialog" aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`} className="phone-notice phone-calendar-dialog"
      data-calendar-dialog data-calendar-persona={persona.id} onClick={event => event.stopPropagation()}
      onKeyDown={event => {
        if (event.key === "Escape") { event.preventDefault(); onClose(); }
        if (event.key === "Tab") {
          const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), select, a[href]'));
          const first = controls[0], last = controls.at(-1);
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
        }
      }}>
      <PhoneIconButton ref={closeButton} label={t("close")} onClick={onClose} data-calendar-close><X aria-hidden="true" /></PhoneIconButton>
      <h2 id={`${id}-title`}>{t("calendar.title")}</h2>
      <p id={`${id}-description`}>{t("calendar.instructions")}</p>
      <label htmlFor={`${id}-task`}>{t("calendar.chooseDeadline")}</label>
      <select id={`${id}-task`} value={selectedId} onChange={event => setSelectedId(event.target.value)} disabled={!tasks.length} data-calendar-select>
        {tasks.map(task => <option key={task.id} value={task.id}>{label(task)} · {date(task.date)}</option>)}
      </select>
      {event ? <>
        <dl className="phone-calendar-preview">
          <dt>{t("calendar.eventLabel")}</dt><dd data-calendar-event-title>{event.title}</dd>
          <dt>{t("calendar.profileLabel")}</dt><dd>{persona.name}</dd>
          <dt>{t("calendar.dateLabel")}</dt><dd data-calendar-event-date>{date(event.date)}</dd>
        </dl>
        <p className="phone-calendar-note">{t("calendar.deadlineNote")}</p>
        <a href={createGoogleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className="phone-calendar-open" data-calendar-open>
          {t("calendar.openGoogle")}<BoxArrowUpRight aria-hidden="true" />
        </a>
      </> : <p role="status">{t("calendar.noDate")}</p>}
      <button type="button" className="phone-calendar-cancel" onClick={onClose}>{t("calendar.cancel")}</button>
    </section>
  </div>;
}
