"use client";

import { useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ChatDots } from "react-bootstrap-icons";
import type { DemoDocumentKind, DemoPersona } from "@/schema/demo-personas";
import type { QrMode } from "@/schema/qr";
import type { CalendarTaskCategory } from "@/schema/calendar-tasks";
import { PhoneHeader, type PhoneMenuProps } from "./phone/header";
import { PhoneDocuments } from "./phone/documents";
import { PhoneDocumentDetails } from "./phone/document-details";
import { PhoneReminders } from "./phone/reminders";
import { PhoneComposer } from "./phone/composer";
import { PhoneNotice, type PhoneNoticeData } from "./phone/notice";
import { PhoneLockScreen, PhoneQrPanel } from "./phone/qr-panel";
import { PhoneCalendarDialog } from "./phone/calendar-dialog";
import "./phone/phone-screen.css";

export function PhoneScreen({ persona, locked, onUnlock, ...menu }: PhoneMenuProps & { persona: DemoPersona; locked: boolean; onUnlock: () => void }) {
  const t = useTranslations("home.phone");
  const [notice, setNotice] = useState<PhoneNoticeData | null>(null);
  const [calendarCategory, setCalendarCategory] = useState<CalendarTaskCategory | null>(null);
  const [qrMode, setQrMode] = useState<QrMode | null>(null);
  const [documentKind, setDocumentKind] = useState<DemoDocumentKind | null>(null);
  const documentTitleId = useId();
  const documentTitle = documentKind === "protection" ? t("documentDetails.values.temporaryProtection")
    : documentKind === "driving" && persona.id === "A02" ? t("temporaryDriving") : documentKind ? t(`cards.${documentKind}`) : "";
  const qrOrigin = useRef<"header" | "details">("header");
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
  const closeDocument = () => {
    const kind = documentKind;
    setDocumentKind(null);
    requestAnimationFrame(() => app.current?.querySelector<HTMLButtonElement>(`[data-phone-document="${kind}"]`)?.focus());
  };

  const closeQr = () => {
    setQrMode(null);
    const selector = locked ? "[data-lock-emergency]" : qrOrigin.current === "details" ? "[data-phone-document-title]" : "[data-phone-scan]";
    requestAnimationFrame(() => app.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true }));
  };

  return <div ref={app} className="phone-app" data-phone-app onKeyDown={event => {
    if (event.key === "Escape" && !event.defaultPrevented && documentKind && !qrMode && !notice && !locked) { event.preventDefault(); closeDocument(); }
  }}>
    {qrMode ? <PhoneQrPanel persona={persona} initialMode={qrMode} locked={locked} onClose={closeQr} />
      : locked ? <PhoneLockScreen {...menu} name={persona.name} onUnlock={onUnlock} onEmergency={() => setQrMode("emergency")} />
      : <div className="phone-app-content" inert={notice !== null || calendarCategory !== null}>
      <PhoneHeader {...menu} onAction={show} onScan={() => { qrOrigin.current = "header"; setQrMode("scan"); }}
        documentView={documentKind ? { kind: documentKind, title: documentTitle, titleId: documentTitleId, onBack: closeDocument } : undefined} />
      <div ref={scroll} className={`phone-app-scroll${documentKind ? " phone-app-scroll-details" : ""}`}>
        {documentKind ? <PhoneDocumentDetails persona={persona} kind={documentKind} labelledBy={documentTitleId} onShowQr={kind => { qrOrigin.current = "details"; setQrMode(kind); }} /> : <>
          <PhoneDocuments persona={persona} onSelect={(_title, kind) => {
            scroll.current?.scrollTo({ top: 0 });
            setDocumentKind(kind);
          }} />
          <PhoneReminders persona={persona} onSelect={show} onAddToCalendar={kind => {
            previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            setCalendarCategory(kind);
          }} />
          <p className="phone-hint"><ChatDots aria-hidden="true" />{t("hint")}</p>
        </>}
      </div>
      <PhoneComposer onSend={() => show(t("assistant"), t("assistantUnavailable"))} />
    </div>}
    {notice && <PhoneNotice notice={notice} onClose={close} />}
    {calendarCategory && <PhoneCalendarDialog persona={persona} category={calendarCategory} onClose={() => {
      const target = previousFocus.current;
      setCalendarCategory(null);
      requestAnimationFrame(() => target?.focus());
    }} />}
  </div>;
}
