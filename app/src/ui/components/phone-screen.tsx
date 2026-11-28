"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ChatDots } from "react-bootstrap-icons";
import type { DemoPersona } from "@/schema/demo-personas";
import type { QrMode } from "@/schema/qr";
import { PhoneHeader, type PhoneMenuProps } from "./phone/header";
import { PhoneDocuments } from "./phone/documents";
import { PhoneIdentityDetails } from "./phone/identity-details";
import { PhoneReminders } from "./phone/reminders";
import { PhoneComposer } from "./phone/composer";
import { PhoneNotice, type PhoneNoticeData } from "./phone/notice";
import { PhoneLockScreen, PhoneQrPanel } from "./phone/qr-panel";
import "./phone/phone-screen.css";

export function PhoneScreen({ persona, locked, onUnlock, ...menu }: PhoneMenuProps & { persona: DemoPersona; locked: boolean; onUnlock: () => void }) {
  const t = useTranslations("home.phone");
  const [notice, setNotice] = useState<PhoneNoticeData | null>(null);
  const [qrMode, setQrMode] = useState<QrMode | null>(null);
  const [identityOpen, setIdentityOpen] = useState(false);
  const app = useRef<HTMLDivElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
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
  const closeIdentity = () => {
    setIdentityOpen(false);
    requestAnimationFrame(() => app.current?.querySelector<HTMLButtonElement>('[data-phone-document="identity"]')?.focus());
  };

  const closeQr = () => {
    setQrMode(null);
    requestAnimationFrame(() => app.current?.querySelector<HTMLButtonElement>(locked ? "[data-lock-emergency]" : "[data-phone-scan]")?.focus());
  };

  return <div ref={app} className="phone-app" data-phone-app>
    {qrMode ? <PhoneQrPanel persona={persona} initialMode={qrMode} locked={locked} onClose={closeQr} />
      : locked ? <PhoneLockScreen {...menu} name={persona.name} onUnlock={onUnlock} onEmergency={() => setQrMode("emergency")} />
      : <div className="phone-app-content" inert={notice !== null}>
      <PhoneHeader {...menu} onAction={show} onScan={() => setQrMode("scan")} />
      <div ref={scroll} className="phone-app-scroll">
        {identityOpen ? <PhoneIdentityDetails persona={persona} onBack={closeIdentity} /> : <>
          <PhoneDocuments persona={persona} onSelect={(title, kind) => {
            if (kind === "identity") {
              scroll.current?.scrollTo({ top: 0 });
              setIdentityOpen(true);
            } else if (kind === "medical") setQrMode("emergency");
            else show(title);
          }} />
          <PhoneReminders persona={persona} onSelect={show} />
          <p className="phone-hint"><ChatDots aria-hidden="true" />{t("hint")}</p>
        </>}
      </div>
      <PhoneComposer onSend={() => show(t("assistant"), t("assistantUnavailable"))} />
    </div>}
    {notice && <PhoneNotice notice={notice} onClose={close} />}
  </div>;
}
