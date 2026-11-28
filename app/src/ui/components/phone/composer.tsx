"use client";

import { useId, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { ArrowUp, ChatDots } from "react-bootstrap-icons";

export function PhoneComposer({ onSend }: { onSend: (message: string) => void }) {
  const t = useTranslations("home.phone");
  const inputId = useId();
  const [message, setMessage] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = message.trim();
    if (text) onSend(text);
  }
  return <form className="phone-composer" onSubmit={submit}>
    <label htmlFor={inputId} className="sr-only">{t("message")}</label>
    <div className="phone-composer-bar">
      <ChatDots aria-hidden="true" />
      <input id={inputId} data-phone-prompt value={message} onChange={event => setMessage(event.target.value)}
        placeholder={t("placeholder")} enterKeyHint="send" autoComplete="off" maxLength={2000} />
      <button type="submit" aria-label={t("send")} disabled={!message.trim()}><ArrowUp aria-hidden="true" /></button>
    </div>
  </form>;
}
