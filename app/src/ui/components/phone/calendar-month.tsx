"use client";

import { useRef } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight } from "react-bootstrap-icons";
import { shiftDay, shiftMonth, type CalendarEntry } from "@/schema/reminder-calendar";

export function CalendarMonth({ month, today, selected, entries, onMonth, onSelect, onNearest }: {
  month: string; today: string; selected: string | null; entries: readonly CalendarEntry[];
  onMonth: (month: string) => void; onSelect: (day: string | null) => void; onNearest: () => void;
}) {
  const t = useTranslations("home.phone.agenda"), format = useFormatter(), grid = useRef<HTMLTableElement>(null);
  const first = new Date(`${month}-01T12:00:00Z`), leading = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const cursor = selected?.startsWith(month) ? selected : today.startsWith(month) ? today : `${month}-01`;
  const move = (delta: number) => { const next = shiftMonth(month, delta); if (next >= "2000-01" && next <= "2100-12") { onMonth(next); onSelect(null); } };
  return <section className="phone-month" aria-label={t("monthLabel", { month: format.dateTime(first, { month: "long", year: "numeric", timeZone: "UTC" }) })}>
    <div className="phone-month-toolbar"><button type="button" aria-label={t("previousMonth")} onClick={() => move(-1)} disabled={month === "2000-01"}><ChevronLeft aria-hidden="true" /></button>
      <label><input aria-label={t("chooseMonth")} type="month" min="2000-01" max="2100-12" value={month} data-calendar-month onChange={event => { if (/^(20\d{2}|2100)-(0[1-9]|1[0-2])$/.test(event.target.value)) { onMonth(event.target.value); onSelect(null); } }} /></label>
      <button type="button" aria-label={t("nextMonth")} onClick={() => move(1)} disabled={month === "2100-12"}><ChevronRight aria-hidden="true" /></button></div>
    <table ref={grid} aria-label={t("monthLabel", { month: format.dateTime(first, { month: "long", year: "numeric", timeZone: "UTC" }) })}>
      <thead><tr>{Array.from({ length: 7 }, (_, index) => <th key={index} scope="col" aria-label={format.dateTime(new Date(Date.UTC(2026, 10, 23 + index)), { weekday: "long", timeZone: "UTC" })}>{format.dateTime(new Date(Date.UTC(2026, 10, 23 + index)), { weekday: "narrow", timeZone: "UTC" })}</th>)}</tr></thead>
      <tbody>{Array.from({ length: 6 }, (_, row) => <tr key={row}>{Array.from({ length: 7 }, (_, column) => {
        const number = row * 7 + column - leading + 1;
        if (number < 1 || number > days) return <td key={column} />;
        const date = `${month}-${String(number).padStart(2, "0")}`, count = entries.filter(entry => entry.date === date).length;
        return <td key={column}><button type="button" data-calendar-day={date} data-has-events={count > 0} aria-pressed={selected === date} aria-current={today === date ? "date" : undefined}
          tabIndex={cursor === date ? 0 : -1} aria-label={t("dayLabel", { date: format.dateTime(new Date(`${date}T12:00:00Z`), { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }), count })}
          onClick={() => onSelect(selected === date ? null : date)} onKeyDown={event => {
            const delta = ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -column, End: 6 - column } as Record<string, number>)[event.key];
            if (delta === undefined) return;
            const next = shiftDay(date, delta); if (next < "2000-01-01" || next > "2100-12-31") return;
            event.preventDefault(); if (!next.startsWith(month)) onMonth(next.slice(0, 7)); onSelect(next);
            requestAnimationFrame(() => grid.current?.querySelector<HTMLButtonElement>(`[data-calendar-day="${next}"]`)?.focus());
          }}><span>{number}</span><i aria-hidden="true" /></button></td>;
      })}</tr>)}</tbody>
    </table>
    <div className="phone-month-shortcuts"><button type="button" data-calendar-today onClick={() => { onMonth(today.slice(0, 7)); onSelect(today); }}>{t("today")}</button><button type="button" data-calendar-nearest onClick={onNearest}>{t("nearest")}</button></div>
  </section>;
}
