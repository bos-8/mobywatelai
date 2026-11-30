"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { EMPTY_ASSISTANT, type AssistantEvent, type AssistantProgress, type AssistantRequest, type AssistantState } from "@/schema/assistant";
import type { DemoPersonaId } from "@/schema/demo-personas";
import { useTheme } from "../theme-provider";
import { useContrast } from "../contrast-provider";
import { LANGUAGE_COOKIE_KEY, persistLanguage } from "@/cookies";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { AssistantAppContext } from "@/schema/assistant-context";
import type { AssistantReminder } from "@/schema/assistant-reminders";

let browserContext: string | undefined;
function getBrowserContext() {
  if (browserContext) return browserContext;
  const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  let previous: string | null = null;
  try { previous = sessionStorage.getItem("mobywatelai_chat_context"); } catch {}
  // Reload restores this tab; a fresh/duplicated tab gets its own conversation.
  browserContext = navigation?.type === "reload" && previous && /^[a-f0-9-]{36}$/i.test(previous) ? previous : crypto.randomUUID();
  try { sessionStorage.setItem("mobywatelai_chat_context", browserContext); } catch {}
  return browserContext;
}

export function useAssistant(personaId: DemoPersonaId, context?: { getContext: () => AssistantAppContext; onReminder: (reminder: AssistantReminder) => boolean }) {
  const locale = useLocale() as "pl" | "en" | "de";
  const router = useRouter(), pathname = usePathname();
  const { theme, selectTheme } = useTheme(), { contrast, selectContrast } = useContrast();
  const key = `${personaId}:${locale}`;
  const [states, setStates] = useState<Record<string, AssistantState>>({});
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [reminderResults, setReminderResults] = useState<Record<string, "saved" | "failed">>({});
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [progress, setProgress] = useState<AssistantProgress | null>(null);
  const request = useRef<AbortController | null>(null), busy = useRef(false);
  const initialization = useRef<Promise<void>>(Promise.resolve());
  const applied = useRef(new Set<string>());
  const state = states[key] ?? EMPTY_ASSISTANT;
  const onReminder = context?.onReminder;
  useEffect(() => {
    const controller = new AbortController();
    request.current?.abort(); busy.current = false;
    initialization.current = fetch(`/api/assistant?personaId=${personaId}&locale=${locale}&contextId=${getBrowserContext()}`, { signal: controller.signal, cache: "no-store" })
      .then(async response => {
        if (!response.ok) return;
        const value: AssistantState = await response.json();
        if (!controller.signal.aborted) {
          value.receipts.forEach(receipt => applied.current.add(receipt.id));
          setStates(current => ({ ...current, [key]: value }));
        }
      }).catch(() => {});
    return () => { controller.abort(); request.current?.abort(); };
  }, [key, personaId, locale]);
  useEffect(() => {
    for (const receipt of state.receipts) {
      if (!receipt.accepted || applied.current.has(receipt.id)) continue;
      if (receipt.reminder) {
        applied.current.add(receipt.id);
        const result = onReminder?.(receipt.reminder) ? "saved" : "failed";
        setReminderResults(current => ({ ...current, [receipt.id]: result }));
        continue;
      }
      if (receipt.language) {
        if (busyKey === key || !receipt.contextId) continue;
        applied.current.add(receipt.id); browserContext = receipt.contextId;
        try { sessionStorage.setItem("mobywatelai_chat_context", receipt.contextId); } catch {}
        persistLanguage(receipt.language, LANGUAGE_COOKIE_KEY);
        router.replace(`${pathname}${window.location.search}${window.location.hash}`, { locale: receipt.language, scroll: false });
        continue;
      }
      if (!receipt.preferences) continue;
      applied.current.add(receipt.id);
      if (receipt.preferences.theme) selectTheme(receipt.preferences.theme);
      if (receipt.preferences.contrast) selectContrast(receipt.preferences.contrast);
    }
  }, [state.receipts, selectTheme, selectContrast, busyKey, key, pathname, router, onReminder]);
  async function send(action: { message: string } | { confirmation: { operationId: string; accepted: boolean } } | { reset: true }) {
    if ("reset" in action) { request.current?.abort(); busy.current = false; }
    if (busy.current) return;
    busy.current = true; setBusyKey(key); setProgress(null); setErrors(current => ({ ...current, [key]: null }));
    const controller = new AbortController(); request.current = controller;
    try {
      await initialization.current;
      controller.signal.throwIfAborted();
      const body: AssistantRequest = { personaId, locale, requestId: crypto.randomUUID(), contextId: getBrowserContext(), preferences: { theme, contrast }, ...(context ? { appContext: context.getContext() } : {}), ...action };
      if ("message" in action) setStates(current => ({ ...current, [key]: { ...(current[key] ?? EMPTY_ASSISTANT), messages: [...(current[key]?.messages ?? []), { id: body.requestId, createdAt: Date.now(), role: "user", text: action.message }] } }));
      const response = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/x-ndjson", "X-Assistant-Progress": "1" }, body: JSON.stringify(body), signal: controller.signal, cache: "no-store" });
      if (!response.ok) { const value = await response.json(); throw new Error(value.error || "upstream_error"); }
      const reader = response.body?.getReader();
      if (!reader) throw new Error("upstream_error");
      const decoder = new TextDecoder(); let buffer = "";
      function receive(event: AssistantEvent) {
        if (controller.signal.aborted || request.current !== controller) return;
        if (event.type === "ping") return;
        if (event.type === "progress") { setProgress(event.phase); return; }
        if (event.type === "error") { setErrors(current => ({ ...current, [key]: event.code })); return; }
        if (event.type !== "state" && event.type !== "delta") return;
        if (event.type === "delta") setProgress("answering");
        setStates(current => {
          if (event.type === "state") return { ...current, [key]: event.state };
          const previous = current[key] ?? EMPTY_ASSISTANT;
          const exists = previous.messages.some(message => message.id === event.id);
          return { ...current, [key]: { ...previous, messages: exists ? previous.messages.map(message => message.id === event.id ? { ...message, text: message.text + event.text } : message)
            : [...previous.messages, { id: event.id, createdAt: event.createdAt ?? Date.now(), role: "assistant", text: event.text }] } };
        });
      }
      try {
        while (true) {
          const chunk = await reader.read();
          buffer += decoder.decode(chunk.value, { stream: !chunk.done });
          const lines = buffer.split("\n"); buffer = lines.pop() || "";
          for (const line of lines) if (line.trim()) receive(JSON.parse(line));
          if (chunk.done) break;
        }
        if (buffer.trim()) receive(JSON.parse(buffer));
      } finally { reader.releaseLock(); }
    } catch (error) {
      if (!controller.signal.aborted) setErrors(current => ({ ...current, [key]: error instanceof Error ? error.message : "upstream_error" }));
    } finally {
      if (request.current === controller) { request.current = null; busy.current = false; setBusyKey(null); setProgress(null); }
    }
  }
  return { state, reminderResults, busy: busyKey === key, progress: busyKey === key ? progress : null, error: errors[key] ?? null,
    ask: (message: string) => send({ message }), confirm: (operationId: string, accepted: boolean) => send({ confirmation: { operationId, accepted } }), reset: () => send({ reset: true }) };
}
export type PhoneAssistantController = ReturnType<typeof useAssistant>;
