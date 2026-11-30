"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Bell, BellFill, BoxArrowUpRight, Calendar3, PlusLg, Trash } from "react-bootstrap-icons";
import type { DemoPersona, DemoDocumentKind } from "@/schema/demo-personas";
import { getCalendarTasks } from "@/schema/calendar-tasks";
import { getCalendarEntries, hasMonthlyBusinessAffairs, REMINDER_SOURCES, shiftMonth, type CalendarEntry } from "@/schema/reminder-calendar";
import { CalendarMonth } from "./calendar-month";
import { useCalendarLabels } from "./calendar-labels";
import { ReminderEditor } from "./reminder-editor";
import type { EReminders } from "./use-ereminders";
import "./affairs-calendar.css";

export type CalendarView = { month: string; selected: string | null };
export function PhoneAffairsCalendar({ persona, reminders, onDocument, initialView, onViewChange }: { persona: DemoPersona; reminders: EReminders; onDocument: (kind: DemoDocumentKind) => void; initialView?: CalendarView; onViewChange: (view: CalendarView) => void }) {
  const t = useTranslations("home.phone.agenda"), labels = useCalendarLabels(persona.id), today = reminders.clock.day;
  const [offset, setOffset] = useState(() => initialView ? (Number(initialView.month.slice(0, 4)) - Number(today.slice(0, 4))) * 12 + Number(initialView.month.slice(5, 7)) - Number(today.slice(5, 7)) : 0), [selected, setSelected] = useState<string | null>(initialView?.selected ?? null);
  const [editing, setEditing] = useState<CalendarEntry | "new" | null>(null), [saved, setSaved] = useState(false), [preview, setPreview] = useState<CalendarEntry | null>(null);
  const previousFocus = useRef<HTMLElement | null>(null), editor = useRef<HTMLDivElement>(null);
  const month = shiftMonth(today.slice(0, 7), offset), entries = getCalendarEntries(persona.id, month, reminders.settings.custom);
  useEffect(() => onViewChange({ month, selected }), [month, selected, onViewChange]);
  const filtered = selected?.startsWith(month) ? entries.filter(entry => entry.date === selected) : entries;
  const setMonth = (next: string) => setOffset((Number(next.slice(0, 4)) - Number(today.slice(0, 4))) * 12 + Number(next.slice(5, 7)) - Number(today.slice(5, 7)));
  const closeEditor = () => { setEditing(null); requestAnimationFrame(() => previousFocus.current?.focus({ preventScroll: true })); };
  const openEditor = (entry: CalendarEntry | "new") => { previousFocus.current = document.activeElement as HTMLElement | null; setEditing(entry); setSaved(false); requestAnimationFrame(() => editor.current?.scrollIntoView({ block: "nearest" })); };
  return <section className="phone-affairs-calendar" data-phone-calendar aria-label={t("title")}>
    <p className="phone-agenda-intro">{t("intro")}</p>
    <CalendarMonth month={month} today={today} selected={selected} entries={entries} onMonth={setMonth} onSelect={setSelected} onNearest={() => {
      const dates = [...["document", "vehicle"].flatMap(category => getCalendarTasks(persona.id, category as "document" | "vehicle").map(task => task.date)), ...[0, 1, 2].flatMap(delta => getCalendarEntries(persona.id, shiftMonth(today.slice(0, 7), delta), reminders.settings.custom).map(entry => entry.date))].filter(date => date >= today).sort();
      if (dates[0]) { setMonth(dates[0].slice(0, 7)); setSelected(dates[0]); }
    }} />
    <div className="phone-agenda-section-heading"><h2>{selected?.startsWith(month) ? labels.date(selected) : t("monthAffairs")}</h2>{selected?.startsWith(month) && <button type="button" onClick={() => setSelected(null)}>{t("showAll")}</button>}</div>
    {!filtered.length && <p className="phone-agenda-empty">{t("empty")}</p>}
    <div className="phone-agenda-entries">{filtered.map(entry => {
      const rule = reminders.settings.rules[entry.id];
      return <article key={entry.id} className="phone-agenda-entry" data-calendar-entry={entry.id}>
        <span className="phone-agenda-date"><Calendar3 aria-hidden="true" /><time dateTime={entry.date}>{labels.date(entry.date)}</time>{entry.monthly && <small>{t("monthly")}</small>}</span>
        <h3>{labels.title(entry)}</h3>
        {rule && <p className="phone-agenda-rule"><BellFill aria-hidden="true" />{t("ruleSummary", { days: rule.daysBefore, time: rule.time })}</p>}
        <div className="phone-agenda-actions"><button type="button" data-reminder-configure={entry.id} disabled={!reminders.ready || (!rule && entry.date < today)} onClick={() => openEditor(entry)}><Bell aria-hidden="true" />{t(rule ? "editReminder" : entry.date < today ? "pastDeadline" : "setReminder")}</button>
          {entry.documentKind && <button type="button" data-calendar-document={entry.documentKind} onClick={() => onDocument(entry.documentKind!)}>{t("document")}</button>}
          {rule && <button type="button" data-reminder-preview onClick={() => setPreview(preview?.id === entry.id ? null : entry)}>{t("preview")}</button>}
          {entry.kind === "custom" && <button type="button" data-affair-remove aria-label={t("removeAffair", { title: labels.title(entry) })} onClick={() => { reminders.removeCustom(entry.id); if (preview?.id === entry.id) setPreview(null); if (editing !== "new" && editing?.id === entry.id) setEditing(null); }}><Trash aria-hidden="true" /></button>}
        </div>
      </article>;
    })}</div>
    {preview && <aside className="phone-ereminder-card" data-ereminder-preview><small>{t("preview")}</small><h3>{labels.title(preview)}</h3><p>{t("dueDate", { date: labels.date(preview.date) })}</p><button type="button" onClick={() => setPreview(null)}>{t("close")}</button></aside>}
    <div className="phone-agenda-section-heading"><h2>{t("reminders")}</h2><span data-active-reminders>{t("activeCount", { count: Object.keys(reminders.settings.rules).length })}</span></div>
    <p className="phone-agenda-muted">{t("localHint")}</p>
    {reminders.sessionOnly && <p role="status" className="phone-agenda-storage-error">{t("sessionOnly")}</p>}
    {saved && <p role="status" data-reminder-saved>{t("saved")}</p>}
    <button type="button" className="phone-agenda-add" data-affair-add disabled={!reminders.ready || reminders.settings.custom.length >= 20} onClick={() => openEditor("new")}><PlusLg aria-hidden="true" />{t("newAffair")}</button>
    <div ref={editor}>{editing && <ReminderEditor key={editing === "new" ? "new" : editing.id} entry={editing === "new" ? null : editing} personaId={persona.id} reminders={reminders} onClose={closeEditor} onSaved={() => { setSaved(true); closeEditor(); }} />}</div>
    {hasMonthlyBusinessAffairs(persona.id) && <aside className="phone-agenda-business"><h3>{t("business.title")}</h3><p>{t("business.hint")}</p><a href={REMINDER_SOURCES.zus} target="_blank" rel="noopener noreferrer">ZUS <BoxArrowUpRight aria-hidden="true" /></a><a href={REMINDER_SOURCES.pit} target="_blank" rel="noopener noreferrer">podatki.gov.pl <BoxArrowUpRight aria-hidden="true" /></a></aside>}
  </section>;
}
