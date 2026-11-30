"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { Bell, PlusLg } from "react-bootstrap-icons";
import { isCalendarDate, REMINDER_LEADS, shiftDay, type CalendarEntry } from "@/schema/reminder-calendar";
import type { EReminders } from "./use-ereminders";
import { useCalendarLabels } from "./calendar-labels";

export function ReminderEditor({ entry, personaId, reminders, onClose, onSaved }: { entry: CalendarEntry | null; personaId: string; reminders: EReminders; onClose: () => void; onSaved: () => void }) {
  const t = useTranslations("home.phone.agenda"), id = useId(), labels = useCalendarLabels(personaId);
  const rule = entry ? reminders.settings.rules[entry.id] : null;
  const [title, setTitle] = useState(""), [date, setDate] = useState(reminders.clock.day), [monthly, setMonthly] = useState(false);
  const [days, setDays] = useState(rule?.daysBefore ?? 3), [time, setTime] = useState(rule?.time ?? "09:00"), [full, setFull] = useState(false);
  return <form className="phone-reminder-editor" data-reminder-editor aria-labelledby={`${id}-title`} onKeyDown={event => { if (event.key === "Escape") { event.preventDefault(); onClose(); } }} onSubmit={event => {
    event.preventDefault();
    if (entry) reminders.saveRule(entry.id, days, time);
    else if (!reminders.addCustom({ id: `custom:${crypto.randomUUID()}`, title: title.trim(), date, monthly }, days, time)) { setFull(true); return; }
    onSaved();
  }}>
    <h3 id={`${id}-title`}>{t(entry ? "editReminder" : "newAffair")}</h3>
    {entry ? <p>{labels.title(entry)}<br /><time dateTime={entry.date}>{labels.date(entry.date)}</time> · {t(entry.monthly ? "monthly" : "once")}</p> : <>
      <label htmlFor={`${id}-name`}>{t("affairName")}<input id={`${id}-name`} data-affair-name required autoFocus maxLength={80} value={title} onChange={event => setTitle(event.target.value)} /></label>
      <label htmlFor={`${id}-date`}>{t("deadline")}<input id={`${id}-date`} data-affair-date type="date" min={reminders.clock.day} max="2100-12-31" required value={date} onChange={event => setDate(event.target.value)} /></label>
      <label htmlFor={`${id}-repeat`}>{t("repeat")}<select id={`${id}-repeat`} data-affair-repeat value={monthly ? "monthly" : "once"} onChange={event => setMonthly(event.target.value === "monthly")}><option value="once">{t("once")}</option><option value="monthly">{t("monthly")}</option></select></label>
    </>}
    <div className="phone-reminder-timing"><label htmlFor={`${id}-days`}>{t("remindBefore")}<select autoFocus={!!entry} id={`${id}-days`} data-reminder-lead value={days} onChange={event => setDays(Number(event.target.value))}>{REMINDER_LEADS.map(value => <option key={value} value={value}>{t("lead", { days: value })}</option>)}</select></label>
      <label htmlFor={`${id}-time`}>{t("time")}<input id={`${id}-time`} data-reminder-time type="time" required value={time} onChange={event => setTime(event.target.value)} /></label></div>
    <p className="phone-agenda-muted">{isCalendarDate(entry?.date ?? date) && t("schedule", { date: labels.date(shiftDay(entry?.date ?? date, -days)), time })}<br />{t("deliveryHint")}</p>
    {full && <p role="alert">{t("limit")}</p>}
    <div className="phone-agenda-actions"><button type="submit" data-reminder-save disabled={!reminders.ready || (!entry && !title.trim())}><Bell aria-hidden="true" />{t("save")}</button><button type="button" onClick={onClose}>{t("cancel")}</button></div>
    {entry && rule && <button type="button" className="phone-agenda-text-button" data-reminder-disable onClick={() => { reminders.disable(entry.id); onSaved(); }}>{t("disable")}</button>}
    {!entry && <small><PlusLg aria-hidden="true" /> {t("monthlyHint")}</small>}
  </form>;
}
