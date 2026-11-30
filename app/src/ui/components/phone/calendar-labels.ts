"use client";

import { useFormatter, useTranslations } from "next-intl";
import type { CalendarEntry } from "@/schema/reminder-calendar";
export function useCalendarLabels(personaId: string) {
  const t = useTranslations("home.phone.agenda"), phone = useTranslations("home.phone"), format = useFormatter();
  return {
    title: (entry: CalendarEntry) => entry.title ?? (entry.task ? phone("calendar.taskLabel", {
      document: phone(entry.documentKind === "driving" && personaId === "A02" ? "temporaryDriving" : `cards.${entry.documentKind}`),
      deadline: phone(`calendar.deadlines.${entry.task.deadlineField}`),
    }) : t(`business.${entry.kind}`)),
    date: (value: string) => format.dateTime(new Date(`${value}T12:00:00Z`), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }),
  };
}
