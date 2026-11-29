"use client";

import { useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { DemoDocumentKind, DemoPersona, DemoPersonaId } from "@/schema/demo-personas";
import type { DocumentLayout } from "@/schema/document-layout";
import type { QrMode } from "@/schema/qr";
import type { CalendarTaskCategory } from "@/schema/calendar-tasks";
import { PhoneHeader, type PhoneMenuProps } from "./phone/header";
import { PhoneDocuments } from "./phone/documents";
import { PhoneDocumentDetails } from "./phone/document-details";
import { PhoneReminders, PhoneTaskSummary } from "./phone/reminders";
import { PhoneComposer } from "./phone/composer";
import { PhoneNotice, type PhoneNoticeData } from "./phone/notice";
import { PhoneQrPanel } from "./phone/qr-panel";
import { PhoneLockScreen } from "./phone/lock-screen";
import { PhoneBottomNav, type PhoneTab } from "./phone/bottom-nav";
import { PhoneAssistant, PhoneServices } from "./phone/sections";
import { PhoneCalendarDialog } from "./phone/calendar-dialog";
import "./phone/phone-screen.css";

export function PhoneScreen({ persona, locked, onUnlock, onSelectPersona, layout, onLayout, ...menu }: PhoneMenuProps & { persona: DemoPersona; locked: boolean; onUnlock: () => void; onSelectPersona: (id: DemoPersonaId) => void; layout: DocumentLayout; onLayout: (layout: DocumentLayout) => void }) {
  const t = useTranslations("home.phone");
  const [notice, setNotice] = useState<PhoneNoticeData | null>(null);
  const [calendarCategory, setCalendarCategory] = useState<CalendarTaskCategory | null>(null);
  const [tasksOpen, setTasksOpen] = useState(false);
  const [qrMode, setQrMode] = useState<QrMode | null>(null);
  const [qrCardKind, setQrCardKind] = useState<DemoDocumentKind | null>(null);
  const [documentKind, setDocumentKind] = useState<DemoDocumentKind | null>(null);
  const [section, setSection] = useState<"documents" | "services" | "ai">("documents");
  const documentTitleId = useId();
  const documentTitle = documentKind === "protection" ? t("documentDetails.values.temporaryProtection")
    : documentKind === "driving" && persona.id === "A02" ? t("temporaryDriving") : documentKind ? t(`cards.${documentKind}`) : "";
  const qrOrigin = useRef<"navigation" | "details" | "identityHeader" | "card">("navigation");
  const app = useRef<HTMLDivElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const documentOrigin = useRef<"card" | "healthReminder" | "service">("card");
  const openDocument = (kind: DemoDocumentKind, origin: "card" | "healthReminder" | "service" = "card") => {
    documentOrigin.current = origin;
    scroll.current?.scrollTo({ top: 0 });
    setDocumentKind(kind);
  };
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
    const selector = documentOrigin.current === "service" ? "[data-phone-service=medical]" : documentOrigin.current === "healthReminder" ? "[data-phone-reminder=health]" : `[data-phone-document="${kind}"]`;
    requestAnimationFrame(() => app.current?.querySelector<HTMLButtonElement>(selector)?.focus());
  };
  const closeTasks = () => {
    setTasksOpen(false);
    requestAnimationFrame(() => app.current?.querySelector<HTMLButtonElement>("[data-phone-todo]")?.focus());
  };

  const closeQr = () => {
    setQrMode(null);
    const selector = locked ? "[data-lock-emergency]" : qrOrigin.current === "card" ? `[data-card-qr="${qrCardKind}"]` : qrOrigin.current === "identityHeader" ? "[data-document-identity-qr]" : qrOrigin.current === "details" ? "[data-phone-document-title]" : "[data-phone-tab=qr]";
    requestAnimationFrame(() => app.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true }));
  };
  const selectTab = (tab: PhoneTab) => {
    if (tab === "more") { menu.onOpenMenu(); return; }
    setDocumentKind(null);
    setTasksOpen(false);
    if (tab === "qr") { qrOrigin.current = "navigation"; setQrMode("scan"); }
    else { setQrMode(null); setSection(tab); }
    scroll.current?.scrollTo({ top: 0 });
  };

  return <div ref={app} className="phone-app" data-phone-app onKeyDown={event => {
    if (event.key === "Escape" && !event.defaultPrevented && !qrMode && !notice && !calendarCategory && !locked) {
      if (documentKind) { event.preventDefault(); closeDocument(); }
      else if (tasksOpen) { event.preventDefault(); closeTasks(); }
    }
  }}>
    {locked ? <PhoneLockScreen {...menu} persona={persona} onUnlock={onUnlock} />
      : <div className="phone-app-content" inert={notice !== null || calendarCategory !== null}>
      {qrMode ? <PhoneQrPanel persona={persona} initialMode={qrMode} documentKind={qrCardKind || undefined} onClose={closeQr} /> : <>
      <PhoneHeader {...menu} onAction={show}
        persona={persona} onPersona={onSelectPersona} layout={layout} onLayout={onLayout} onHome={() => selectTab("documents")}
        pageTitle={tasksOpen ? t("todoTitle") : section === "documents" ? t("documents") : section === "services" ? t("bottomNav.services") : t("assistant")}
        onBack={!documentKind && tasksOpen ? closeTasks : undefined}
        onIdentityQr={() => { qrOrigin.current = "identityHeader"; setQrMode("identity"); }}
        documentView={documentKind ? { kind: documentKind, title: documentTitle, titleId: documentTitleId, onBack: closeDocument } : undefined} />
      <div ref={scroll} className={`phone-app-scroll${documentKind ? " phone-app-scroll-details" : ""}`}>
        {documentKind ? <PhoneDocumentDetails persona={persona} kind={documentKind} labelledBy={documentTitleId} onShowQr={kind => { qrOrigin.current = "details"; setQrCardKind(kind); setQrMode(kind === "identity" ? "identity" : kind === "medical" ? "emergency" : "document"); }} />
          : tasksOpen ? <PhoneReminders persona={persona} onSelect={show} onOpenHealth={() => openDocument("medical", "healthReminder")} onAddToCalendar={kind => {
            previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            setCalendarCategory(kind);
          }} />
          : section === "services" ? <PhoneServices hasMedical={persona.documents.some(kind => kind === "medical")} onMedical={() => openDocument("medical", "service")} onUnavailable={show} />
          : section === "ai" ? <PhoneAssistant /> : <>
          <PhoneDocuments persona={persona} layout={layout} onSelect={(_title, kind) => openDocument(kind)} onShowQr={kind => {
            qrOrigin.current = "card"; setQrCardKind(kind);
            setQrMode(kind === "identity" ? "identity" : kind === "medical" ? "emergency" : "document");
          }} />
          <PhoneTaskSummary persona={persona} onOpen={() => { scroll.current?.scrollTo({ top: 0 }); setTasksOpen(true); }} />
        </>}
      </div>
      </>}
      <div hidden={section !== "ai" || documentKind !== null || qrMode !== null} className="phone-composer-slot"><PhoneComposer onSend={() => show(t("assistant"), t("assistantUnavailable"))} /></div>
      <PhoneBottomNav active={menu.menuOpen ? "more" : qrMode === "scan" ? "qr" : section} onSelect={selectTab} />
    </div>}
    {notice && <PhoneNotice notice={notice} onClose={close} />}
    {calendarCategory && <PhoneCalendarDialog persona={persona} category={calendarCategory} onClose={() => {
      const target = previousFocus.current;
      setCalendarCategory(null);
      requestAnimationFrame(() => target?.focus());
    }} />}
  </div>;
}
