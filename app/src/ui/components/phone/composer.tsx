"use client";

import { useEffect, useId, useRef, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { ArrowUp } from "react-bootstrap-icons";

export function PhoneComposer({ message, onChange, onSend, active = true, disabled = false }: { message: string; onChange: (message: string) => void; onSend: (message: string) => void; disabled?: boolean; active?: boolean }) {
  const t = useTranslations("home.phone");
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!active || disabled) return;
    const frame = requestAnimationFrame(() => input.current?.focus({preventScroll:true}));
    return () => cancelAnimationFrame(frame);
  }, [active, disabled]);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = message.trim();
    if (text && !disabled) onSend(text);
  }
  return <form className="phone-composer" onSubmit={submit}>
    <label htmlFor={inputId} className="sr-only">{t("unifiedSearch.entry")}</label>
    <div className="phone-composer-bar">
      <input ref={input} id={inputId} data-phone-prompt value={message} disabled={disabled} onChange={event => onChange(event.target.value)}
        placeholder={t("unifiedSearch.placeholder")} enterKeyHint="send" autoComplete="off" maxLength={2000} />
      <button type="submit" aria-label={t("send")} disabled={disabled || !message.trim()}><ArrowUp aria-hidden="true" /></button>
    </div>
  </form>;
}
