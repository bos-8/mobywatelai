"use client";

import { useId, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check2, Clipboard, Envelope, PersonHeart } from "react-bootstrap-icons";
import { getEmergencySupport } from "@/schema/emergency-support";
import "./emergency-support.css";

export function EmergencySupportDetails({ personaId, publicOnly = false }: { personaId: string; publicOnly?: boolean }) {
  const t = useTranslations("home.health.support"), qr = useTranslations("home.qr"), locale = useLocale(), id = useId();
  const { note, message } = getEmergencySupport(personaId, locale, publicOnly);
  const [copyState, setCopyState] = useState<{ text: string; result: "copied" | "error" } | null>(null);
  if (!note && !message) return null;
  const result = copyState?.text === message?.text ? copyState?.result : null;
  return <div className="phone-emergency-support" data-emergency-support>
    {note && <aside className="phone-caregiver-note" data-caregiver-note data-note-public={note.public} aria-labelledby={`${id}-note`}>
      <h3 id={`${id}-note`}><PersonHeart aria-hidden="true" />{t("noteTitle")}</h3>
      <p className="phone-caregiver-author">{note.author} · {qr(`relationships.${note.relationship}`)}</p>
      <p className="phone-caregiver-text" data-caregiver-note-text>{note.text}</p>
      <small>{t(note.public ? "publicNote" : "privateNote")}</small>
    </aside>}
    {message && <section className="phone-emergency-message" data-emergency-message aria-labelledby={`${id}-message`}>
      <h3 id={`${id}-message`}><Envelope aria-hidden="true" />{t("messageTitle")}</h3>
      <p className="phone-emergency-recipient">{t("recipient", { name: message.recipientName })}<br />{message.recipientPhone}</p>
      <p className="phone-emergency-message-text" data-emergency-message-text>{message.text}</p>
      <button type="button" data-copy-emergency-message onClick={async () => {
        try { await navigator.clipboard.writeText(message.text); setCopyState({ text: message.text, result: "copied" }); }
        catch { setCopyState({ text: message.text, result: "error" }); }
      }}>{result === "copied" ? <Check2 aria-hidden="true" /> : <Clipboard aria-hidden="true" />}{t(result === "copied" ? "copied" : "copy")}</button>
      <p className="phone-emergency-draft-hint" role="status">{t(result === "error" ? "copyError" : "draftHint")}</p>
    </section>}
  </div>;
}
