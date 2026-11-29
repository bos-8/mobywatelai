"use client";

import { useId, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { ArrowUp } from "react-bootstrap-icons";
import { SearchAssistantIcon } from "./search-assistant-icon";

export function PhoneComposer({ message, onChange, onSend }: { message: string; onChange: (message: string) => void; onSend: (message: string) => void }) {
  const t = useTranslations("home.phone");
  const inputId = useId();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = message.trim();
    if (text) onSend(text);
  }
  return <form className="phone-composer" onSubmit={submit}>
    <label htmlFor={inputId} className="sr-only">{t("unifiedSearch.entry")}</label>
    <div className="phone-composer-bar">
      <SearchAssistantIcon />
      <input id={inputId} data-phone-prompt value={message} onChange={event => onChange(event.target.value)}
        placeholder={t("unifiedSearch.placeholder")} enterKeyHint="send" autoComplete="off" maxLength={2000} />
      <button type="submit" aria-label={t("send")} disabled={!message.trim()}><ArrowUp aria-hidden="true" /></button>
    </div>
  </form>;
}
