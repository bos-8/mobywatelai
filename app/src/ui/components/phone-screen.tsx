"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ChatDots } from "react-bootstrap-icons";
import type { DemoPersona } from "@/schema/demo-personas";
import { PhoneHeader, type PhoneMenuProps } from "./phone/header";
import { PhoneDocuments } from "./phone/documents";
import { PhoneReminders } from "./phone/reminders";
import { PhoneComposer } from "./phone/composer";
import { PhoneNotice, type PhoneNoticeData } from "./phone/notice";
import "./phone/phone-screen.css";

export function PhoneScreen({ persona, ...menu }: PhoneMenuProps & { persona: DemoPersona }) {
  const t = useTranslations("home.phone");
  const [notice, setNotice] = useState<PhoneNoticeData | null>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const show = (title: string, description = t("featureUnavailable")) => {
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setNotice({ title, description });
  };
  const close = () => {
    const target = previousFocus.current;
    setNotice(null);
    requestAnimationFrame(() => target?.focus());
  };

  return <div className="phone-app" data-phone-app>
    <div className="phone-app-content" inert={notice !== null}>
      <PhoneHeader {...menu} onAction={show} />
      <div className="phone-app-scroll">
        <PhoneDocuments persona={persona} onSelect={show} />
        <PhoneReminders persona={persona} onSelect={show} />
        <p className="phone-hint"><ChatDots aria-hidden="true" />{t("hint")}</p>
      </div>
      <PhoneComposer onSend={() => show(t("assistant"), t("assistantUnavailable"))} />
    </div>
    {notice && <PhoneNotice notice={notice} onClose={close} />}
  </div>;
}
