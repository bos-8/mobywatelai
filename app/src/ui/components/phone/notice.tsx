"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { ShieldCheck, X } from "react-bootstrap-icons";
import { PhoneIconButton } from "./icon-button";

export type PhoneNoticeData = { title: string; description: string };

export function PhoneNotice({ notice, onClose }: { notice: PhoneNoticeData; onClose: () => void }) {
  const t = useTranslations("home.phone");
  const titleId = useId(), descriptionId = useId();
  const closeButton = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => { closeButton.current?.focus(); }, []);
  return <div className="phone-notice-backdrop" onClick={onClose}>
    <section role="dialog" aria-labelledby={titleId} aria-describedby={descriptionId} className="phone-notice"
      onClick={event => event.stopPropagation()}
      onKeyDown={event => { if (event.key === "Escape") { event.preventDefault(); onClose(); } }}>
      <PhoneIconButton ref={closeButton} label={t("close")} onClick={onClose}><X aria-hidden="true" /></PhoneIconButton>
      <span className="phone-notice-icon"><ShieldCheck aria-hidden="true" /></span>
      <h2 id={titleId}>{notice.title}</h2><p id={descriptionId} data-phone-notice-description>{notice.description}</p>
    </section>
  </div>;
}
