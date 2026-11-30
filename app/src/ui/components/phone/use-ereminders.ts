"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { DEMO_REFERENCE_DATE } from "@/schema/demo-personas";
import { getDueReminders, parseReminderSettings, validReminderRule, warsawClock, type CustomAffair, type ReminderRule, type ReminderSettings } from "@/schema/reminder-calendar";
import { applyAssistantReminder } from "@/schema/assistant-reminders";

const changed = "mobywatelai:reminders-updated", fallback = new Map<string, string>();
const serverTime = Date.parse(`${DEMO_REFERENCE_DATE}T12:00:00Z`);
const minute = () => Math.floor(Date.now() / 60000) * 60000;
function subscribeClock(listener: () => void) {
  const interval = window.setInterval(listener, 15000);
  window.addEventListener("focus", listener); document.addEventListener("visibilitychange", listener);
  return () => { clearInterval(interval); window.removeEventListener("focus", listener); document.removeEventListener("visibilitychange", listener); };
}
const readySubscribe = () => () => {};
export function useEReminders(personaId: string) {
  const key = `mobywatelai:ereminders:v1:${personaId}`;
  const subscribe = useCallback((listener: () => void) => {
    const update = (event: Event) => { if (!(event instanceof StorageEvent) || event.key === key || event.key === null) listener(); };
    window.addEventListener("storage", update); window.addEventListener(changed, update);
    return () => { window.removeEventListener("storage", update); window.removeEventListener(changed, update); };
  }, [key]);
  const snapshot = useCallback(() => {
    if (fallback.has(key)) return fallback.get(key)!;
    try { return localStorage.getItem(key) ?? ""; } catch { return ""; }
  }, [key]);
  const raw = useSyncExternalStore(subscribe, snapshot, () => "");
  const ready = useSyncExternalStore(readySubscribe, () => true, () => false);
  const now = useSyncExternalStore(subscribeClock, minute, () => serverTime);
  const settings = useMemo(() => parseReminderSettings(raw, personaId), [raw, personaId]);
  const write = (next: ReminderSettings) => {
    const validated = parseReminderSettings(JSON.stringify(next), personaId), value = JSON.stringify(validated);
    try { localStorage.setItem(key, value); fallback.delete(key); } catch { fallback.set(key, value); }
    window.dispatchEvent(new Event(changed));
  };
  const fresh = () => parseReminderSettings(snapshot(), personaId);
  const clock = warsawClock(now);
  return {
    ready, now, clock, settings, sessionOnly: ready && fallback.has(key), due: getDueReminders(personaId, settings, now),
    applyAssistant: (operation: unknown) => {
      const next = applyAssistantReminder(personaId, fresh(), operation);
      if (!next) return false;
      write(next); return true;
    },
    saveRule: (id: string, daysBefore: number, time: string) => {
      const rule: ReminderRule = { daysBefore, time, startsOn: clock.day };
      if (validReminderRule(rule)) { const current = fresh(); write({ ...current, rules: { ...current.rules, [id]: rule }, dismissed: current.dismissed.filter(item => !item.startsWith(`${id}@`)) }); }
    },
    disable: (id: string) => { const current = fresh(), rules = { ...current.rules }; delete rules[id]; write({ ...current, rules }); },
    addCustom: (custom: CustomAffair, daysBefore: number, time: string) => {
      const current = fresh(); if (current.custom.length >= 20) return false;
      write({ ...current, custom: [...current.custom, custom], rules: { ...current.rules, [custom.id]: { daysBefore, time, startsOn: clock.day } } }); return true;
    },
    removeCustom: (id: string) => { const current = fresh(), rules = { ...current.rules }; delete rules[id]; write({ ...current, rules, custom: current.custom.filter(item => item.id !== id), dismissed: current.dismissed.filter(item => !item.startsWith(`${id}@`)) }); },
    dismiss: (keys: readonly string[]) => { const current = fresh(); write({ ...current, dismissed: [...new Set([...current.dismissed, ...keys])].slice(-100) }); },
  };
}
export type EReminders = ReturnType<typeof useEReminders>;
