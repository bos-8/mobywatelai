"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { HOME_PHONE_ROUTE, type PhoneRoute } from "@/schema/phone-navigation";
import type { DemoDocumentKind, DemoPersona, DemoPersonaId } from "@/schema/demo-personas";
import type { DocumentLayout } from "@/schema/document-layout";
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

export function PhoneScreen({ persona, route, onNavigate, onBack, locked, onUnlock, onSelectPersona, layout, onLayout, ...menu }: PhoneMenuProps & { persona: DemoPersona; route: PhoneRoute; onNavigate: (route: PhoneRoute) => void; onBack: (fallback: PhoneRoute) => void; locked: boolean; onUnlock: () => void; onSelectPersona: (id: DemoPersonaId) => void; layout: DocumentLayout; onLayout: (layout: DocumentLayout) => void }) {
  const t = useTranslations("home.phone");
  const [notice, setNotice] = useState<PhoneNoticeData | null>(null);
  const [calendarCategory, setCalendarCategory] = useState<CalendarTaskCategory | null>(null);
  const { tasksOpen, qrMode, qrCardKind, documentKind, section } = route;
  const documentTitleId = useId();
  const documentTitle = documentKind === "protection" ? t("documentDetails.values.temporaryProtection")
    : documentKind === "driving" && persona.id === "A02" ? t("temporaryDriving") : documentKind ? t(`cards.${documentKind}`) : "";
  const qrOrigin = useRef<"navigation" | "details" | "identityHeader" | "card">("navigation");
  const app = useRef<HTMLDivElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const navigationFocus = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (!navigationFocus.current) return;
    const target = app.current?.querySelector<HTMLElement>(navigationFocus.current);
    if (target) { target.focus({ preventScroll: true }); navigationFocus.current = null; }
  });
  const documentOrigin = useRef<"card" | "healthReminder" | "service">("card");
  const openDocument = (kind: DemoDocumentKind, origin: "card" | "healthReminder" | "service" = "card") => {
    documentOrigin.current = origin;
    scroll.current?.scrollTo({ top: 0 });
    onNavigate({ ...HOME_PHONE_ROUTE, documentKind: kind });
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
    onBack(documentOrigin.current === "service" ? { ...HOME_PHONE_ROUTE, section: "services" } : documentOrigin.current === "healthReminder" ? { ...HOME_PHONE_ROUTE, tasksOpen: true } : HOME_PHONE_ROUTE);
    const selector = documentOrigin.current === "service" ? "[data-phone-service=medical]" : documentOrigin.current === "healthReminder" ? "[data-phone-reminder=health]" : `[data-phone-document="${kind}"]`;
    navigationFocus.current = selector;
  };
  const closeTasks = () => {
    onBack(HOME_PHONE_ROUTE);
    navigationFocus.current = "[data-phone-todo]";
  };

  const closeQr = () => {
    onBack({ ...route, qrMode: null, qrCardKind: null });
    const selector = locked ? "[data-lock-emergency]" : qrOrigin.current === "card" ? `[data-card-qr="${qrCardKind}"]` : qrOrigin.current === "identityHeader" ? "[data-document-identity-qr]" : qrOrigin.current === "details" ? "[data-phone-document-title]" : "[data-phone-tab=qr]";
    navigationFocus.current = selector;
  };
  const selectTab = (tab: PhoneTab) => {
    if (tab === "more") { menu.onOpenMenu(); return; }
    if (tab === "qr") { qrOrigin.current = "navigation"; onNavigate({ ...HOME_PHONE_ROUTE, qrMode: "scan" }); }
    else onNavigate({ ...HOME_PHONE_ROUTE, section: tab });
    scroll.current?.scrollTo({ top: 0 });
  };

  return <div ref={app} className="phone-app" data-phone-app data-phone-persona={persona.id} onKeyDown={event => {
    if (event.key === "Escape" && !event.defaultPrevented && !qrMode && !notice && !calendarCategory && !locked) {
      if (documentKind) { event.preventDefault(); closeDocument(); }
      else if (tasksOpen) { event.preventDefault(); closeTasks(); }
    }
  }}>
    {locked ? <PhoneLockScreen {...menu} persona={persona} onUnlock={onUnlock} />
      : <div className="phone-app-content" inert={notice !== null || calendarCategory !== null}>
      {qrMode ? <PhoneQrPanel key={`${qrMode}:${route.qrView}:${route.qrOwnKind}:${qrCardKind}`} persona={persona} initialMode={qrMode} documentKind={qrCardKind || undefined} view={route.qrView} selectedOwnKind={route.qrOwnKind} onView={view => onNavigate({ ...route, qrView: view })} onSelectOwn={kind => onNavigate({ ...route, qrOwnKind: kind })} onClose={closeQr} /> : <>
      <PhoneHeader {...menu} onAction={show}
        persona={persona} onPersona={onSelectPersona} layout={layout} onLayout={onLayout} onHome={() => selectTab("documents")}
        pageTitle={tasksOpen ? t("todoTitle") : section === "documents" ? t("documents") : section === "services" ? t("bottomNav.services") : t("assistant")}
        onBack={!documentKind && tasksOpen ? closeTasks : undefined}
        onIdentityQr={() => { qrOrigin.current = "identityHeader"; onNavigate({ ...route, qrMode: "identity", qrCardKind: "identity" }); }}
        documentView={documentKind ? { kind: documentKind, title: documentTitle, titleId: documentTitleId, onBack: closeDocument } : undefined} />
      <div ref={scroll} className={`phone-app-scroll${documentKind ? " phone-app-scroll-details" : ""}`}>
        {documentKind ? <PhoneDocumentDetails persona={persona} kind={documentKind} labelledBy={documentTitleId} onAction={show} onAsk={() => selectTab("ai")} onShowQr={kind => { qrOrigin.current = "details"; onNavigate({ ...route, qrCardKind: kind, qrMode: kind === "identity" ? "identity" : kind === "medical" ? "emergency" : "document" }); }} />
          : tasksOpen ? <PhoneReminders persona={persona} onSelect={show} onOpenHealth={() => openDocument("medical", "healthReminder")} onAddToCalendar={kind => {
            previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            setCalendarCategory(kind);
          }} />
          : section === "services" ? <PhoneServices hasMedical={persona.documents.some(kind => kind === "medical")} onMedical={() => openDocument("medical", "service")} onUnavailable={show} />
          : section === "ai" ? <PhoneAssistant /> : <>
          <PhoneDocuments persona={persona} layout={layout} onSelect={(_title, kind) => openDocument(kind)} onShowQr={kind => {
            qrOrigin.current = "card"; onNavigate({ ...route, qrCardKind: kind, qrMode: kind === "identity" ? "identity" : kind === "medical" ? "emergency" : "document" });
          }} />
          <PhoneTaskSummary persona={persona} onOpen={() => { scroll.current?.scrollTo({ top: 0 }); onNavigate({ ...HOME_PHONE_ROUTE, tasksOpen: true }); }} />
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
