"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown, ChevronUp, ShieldExclamation, Telephone } from "react-bootstrap-icons";

export function PhoneSafetyNotice({ typing }: { typing: boolean }) {
  const id = useId();
  const t = useTranslations("home.phone.chat");
  const [override, setOverride] = useState<{ typing: boolean; expanded: boolean } | null>(null);
  const expanded = override?.typing === typing ? override.expanded : !typing;
  return <aside className="phone-assistant-safety" data-assistant-safety data-compact={!expanded} aria-label={t("safetyTitle")}>
    <div className="phone-safety-bar">
      <button type="button" className="phone-safety-toggle" aria-expanded={expanded} aria-controls={id} onClick={() => setOverride({ typing, expanded: !expanded })}>
        <ShieldExclamation aria-hidden="true" /><span>{t("safetyTitle")}</span>{expanded ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}
      </button>
      <a href="tel:112" aria-label={t("call112")}><Telephone aria-hidden="true" />112</a>
    </div>
    <div id={id} className="phone-safety-details" inert={!expanded} aria-hidden={!expanded}><div><p>{t("safetyText")}</p></div></div>
  </aside>;
}
