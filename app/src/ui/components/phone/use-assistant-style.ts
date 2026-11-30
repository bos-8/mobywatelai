"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { CommunicationStyle } from "@/schema/assistant-context";

const changed = "mobywatelai:assistant-style", fallback = new Map<string, CommunicationStyle>();
const readySubscribe = () => () => {};
export function useAssistantStyle(personaId: string) {
  const key = `mobywatelai:assistant-style:${personaId}`;
  const subscribe = useCallback((listener: () => void) => {
    const update = (event: Event) => { if (!(event instanceof StorageEvent) || event.key === key || event.key === null) listener(); };
    window.addEventListener("storage", update); window.addEventListener(changed, update);
    return () => { window.removeEventListener("storage", update); window.removeEventListener(changed, update); };
  }, [key]);
  const snapshot = useCallback((): CommunicationStyle => {
    if (fallback.has(key)) return fallback.get(key)!;
    try { return localStorage.getItem(key) === "simple" ? "simple" : "standard"; } catch { return "standard"; }
  }, [key]);
  const style = useSyncExternalStore(subscribe, snapshot, () => "standard" as CommunicationStyle);
  const ready = useSyncExternalStore(readySubscribe, () => true, () => false);
  return { style, ready, selectStyle: (next: CommunicationStyle) => {
    try { localStorage.setItem(key, next); fallback.delete(key); } catch { fallback.set(key, next); }
    window.dispatchEvent(new Event(changed));
  } };
}
