"use client";

import { useCallback, useId, useLayoutEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { getAssistantScenario } from "@/schema/demo-scenarios";
import { HOME_PHONE_ROUTE, parsePhonePath, phonePath, routeForPersona, type PhoneRoute } from "@/schema/phone-navigation";
import type { AssistantAppContext } from "@/schema/assistant-context";
import { getCommunications, type CommunicationView } from "@/schema/phone-communications";
import type { DemoDocumentKind, DemoPersonaId } from "@/schema/demo-personas";
import type { DocumentLayout } from "@/schema/document-layout";
import type { CalendarTaskCategory } from "@/schema/calendar-tasks";
import { PhoneHeader, type PhoneMenuProps } from "./phone/header";
import { PhoneDocuments } from "./phone/documents";
import { PhoneDocumentDetails } from "./phone/document-details";
import { PhoneReminders, PhoneTaskSummary } from "./phone/reminders";
import { PhoneComposer } from "./phone/composer";
import { useAssistant } from "./phone/use-assistant";
import { PhoneNotice, type PhoneNoticeData } from "./phone/notice";
import { PhoneQrPanel } from "./phone/qr-panel";
import { PhoneLockScreen } from "./phone/lock-screen";
import { PhoneBottomNav, type PhoneTab } from "./phone/bottom-nav";
import { PhoneAssistant, PhoneServices } from "./phone/sections";
import { PhoneCalendarDialog } from "./phone/calendar-dialog";
import { PhoneMore } from "./phone/more";
import { PhoneMoreDetail } from "./phone/more-detail";
import { PhoneServiceDetails } from "./phone/service-details";
import type { PhoneMoreItem } from "@/schema/phone-more";
import type { ServiceId } from "@/schema/services";
import { usePhoneNavigation } from "./phone/use-phone-navigation";
import { PhoneCommunications } from "./phone/communications";
import { PhoneAffairsCalendar, type CalendarView } from "./phone/affairs-calendar";
import { useEReminders } from "./phone/use-ereminders";
import { useAssistantStyle } from "./phone/use-assistant-style";
import "./phone/phone-screen.css";

export function PhoneScreen({ locked, onUnlock, onSelectPersona, layout, onLayout, ...menu }: PhoneMenuProps & { locked: boolean; onUnlock: () => void; onSelectPersona: (id: DemoPersonaId) => void; layout: DocumentLayout; onLayout: (layout: DocumentLayout) => void }) {
  const t = useTranslations("home.phone");
  const { persona, route, navigate: onNavigate, back: onBack } = usePhoneNavigation();
  const reminders = useEReminders(persona.id);
  const communication = useAssistantStyle(persona.id);
  const contextScreens = useRef<Record<string, Pick<AssistantAppContext, "path" | "calendarDate">>>({});
  const scannedReferences = useRef<Record<string, string | null>>({});
  const [readIds, setReadIds] = useState<string[]>(() => route.communicationView && route.communicationItem ? [`${route.communicationView}:${route.communicationItem}`] : []);
  const communicationOrigin = useRef<PhoneRoute>(HOME_PHONE_ROUTE);
  const [notice, setNotice] = useState<PhoneNoticeData | null>(null);
  const [calendarCategory, setCalendarCategory] = useState<CalendarTaskCategory | null>(null);
  const searchParams = useSearchParams();
  const scenario = getAssistantScenario(searchParams.get("scenario"));
  const exampleQuestion = scenario?.personaId === persona.id ? t(`scenarios.${scenario.id}.prompt`) : "";
  const [searchQuery, setSearchQuery] = useState(() => route.section === "ai" ? exampleQuestion : "");
  const assistant = useAssistant(persona.id, { getContext: () => ({ ...contextScreens.current[persona.id],
    ...(Object.hasOwn(scannedReferences.current, persona.id) ? { scannedQr: scannedReferences.current[persona.id] } : {}), reminders: reminders.settings, communicationStyle: communication.style,
    device: { online: navigator.onLine, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone } }), onReminder: reminders.applyAssistant });
  const { tasksOpen, calendarOpen, qrMode, qrCardKind, documentKind, section, communicationView, communicationItem, moreItem, serviceId } = route;
  const calendarOrigin = useRef<PhoneRoute>(HOME_PHONE_ROUTE);
  const [calendarViews, setCalendarViews] = useState<Record<string, CalendarView>>({});
  useLayoutEffect(() => {
    if (locked || phonePath(route) === "/ai") return;
    const calendarDate = calendarViews[persona.id]?.selected;
    contextScreens.current[persona.id] = { path: phonePath(route), ...(route.calendarOpen && calendarDate ? { calendarDate } : {}) };
  }, [persona.id, route, calendarViews, locked]);
  const rememberScan = useCallback((value: string | null) => { scannedReferences.current[persona.id] = value; }, [persona.id]);
  const updateCalendarView = useCallback((view: CalendarView) => setCalendarViews(current => current[persona.id]?.month === view.month && current[persona.id]?.selected === view.selected ? current : { ...current, [persona.id]: view }), [persona.id]);
  const moreOrigin = useRef<PhoneRoute>({ ...HOME_PHONE_ROUTE, section: "more" });
  const serviceOrigin = useRef<PhoneRoute>({ ...HOME_PHONE_ROUTE, section: "services" });
  const documentReturnRoute = useRef<PhoneRoute>(HOME_PHONE_ROUTE);
  const tasksOrigin = useRef<PhoneRoute>(HOME_PHONE_ROUTE);
  const documentTitleId = useId();
  const documentTitle = documentKind === "protection" ? t("documentDetails.values.temporaryProtection")
    : documentKind === "driving" && persona.id === "A02" ? t("temporaryDriving") : documentKind ? t(`cards.${documentKind}`) : "";
  const qrOrigin = useRef<"navigation" | "details" | "card" | "service">("navigation");
  const qrReturnRoute = useRef<PhoneRoute>(HOME_PHONE_ROUTE);
  const app = useRef<HTMLDivElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const navigationFocus = useRef<string | null>(null);
  const navigationScroll = useRef(false);
  useLayoutEffect(() => {
    if (!navigationFocus.current) return;
    const target = app.current?.querySelector<HTMLElement>(navigationFocus.current);
    if (target && target.getClientRects().length && !target.closest("[hidden], [inert]")) { target.focus({ preventScroll: true }); if (navigationScroll.current) target.scrollIntoView({ block: "center" }); navigationFocus.current = null; navigationScroll.current = false; }
  });
  const documentOrigin = useRef<"card" | "healthReminder" | "service" | "search" | "calendar">("card");
  const openCommunication = (view: CommunicationView) => {
    if (!communicationView) communicationOrigin.current = route;
    scroll.current?.scrollTo({ top: 0 });
    onNavigate({ ...HOME_PHONE_ROUTE, communicationView: view });
  };
  const closeCommunication = () => {
    onNavigate(communicationItem ? { ...HOME_PHONE_ROUTE, communicationView } : communicationOrigin.current);
    scroll.current?.scrollTo({ top: 0 });
    navigationFocus.current = communicationItem ? `[data-communication-item="${communicationItem}"]` : communicationView === "inbox" ? "[data-phone-inbox]" : "[data-phone-notifications]";
  };
  const headerActions = {
    onResetConversation: section === "ai" && !documentKind && !qrMode && !tasksOpen && !calendarOpen && !communicationView ? () => { setSearchQuery(""); void assistant.reset(); requestAnimationFrame(() => app.current?.querySelector<HTMLInputElement>("[data-phone-prompt]")?.focus({preventScroll:true})); } : undefined,
    onOpenCommunication: openCommunication,
    unreadInbox: getCommunications("inbox", persona).some(item => !readIds.includes(`inbox:${item.id}`)),
    unreadNotifications: reminders.due.length > 0 || getCommunications("notifications", persona).some(item => !readIds.includes(`notifications:${item.id}`)),
  };
  const openDocument = (kind: DemoDocumentKind, origin: "card" | "healthReminder" | "service" | "search" | "calendar" = "card") => {
    documentOrigin.current = origin;
    documentReturnRoute.current = route;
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
    onBack(documentOrigin.current === "search" ? { ...HOME_PHONE_ROUTE, section: "ai" } : documentOrigin.current === "service" || documentOrigin.current === "calendar" ? documentReturnRoute.current : documentOrigin.current === "healthReminder" ? { ...HOME_PHONE_ROUTE, tasksOpen: true } : HOME_PHONE_ROUTE);
    const selector = documentOrigin.current === "search" ? `[data-search-document="${kind}"]` : documentOrigin.current === "service" ? documentReturnRoute.current.serviceId ? `[data-service-document="${kind}"]` : "[data-phone-service=medical]" : documentOrigin.current === "healthReminder" ? "[data-phone-reminder=health]" : `[data-phone-document="${kind}"]`;
    navigationFocus.current = documentOrigin.current === "calendar" ? `[data-calendar-document="${kind}"]` : selector;
  };
  const openCalendar = (date?: string) => { if (typeof date === "string") updateCalendarView({ month: date.slice(0, 7), selected: date }); calendarOrigin.current = route; scroll.current?.scrollTo({ top: 0 }); onNavigate({ ...HOME_PHONE_ROUTE, calendarOpen: true }); };
  const closeCalendar = () => { onBack(calendarOrigin.current); navigationFocus.current = calendarOrigin.current.communicationView ? "[data-ereminder-open]" : "[data-open-calendar]"; };
  const closeTasks = () => {
    onBack(tasksOrigin.current);
    navigationFocus.current = tasksOrigin.current.serviceId ? "[data-service-tasks]" : "[data-phone-todo]";
  };
  const openTasks = () => {
    tasksOrigin.current = route;
    scroll.current?.scrollTo({ top: 0 });
    onNavigate({ ...HOME_PHONE_ROUTE, tasksOpen: true });
  };
  const openService = (service: ServiceId) => {
    serviceOrigin.current = route;
    scroll.current?.scrollTo({ top: 0 });
    onNavigate({ ...HOME_PHONE_ROUTE, section: "services", serviceId: service });
  };
  const closeService = () => {
    onBack(serviceOrigin.current);
    navigationFocus.current = serviceOrigin.current.section === "ai" ? `[data-search-service="${serviceId}"]` : `[data-phone-service="${serviceId}"]`;
    navigationScroll.current = true;
  };
  const openMoreItem = (item: PhoneMoreItem) => {
    moreOrigin.current = route;
    scroll.current?.scrollTo({ top: 0 });
    onNavigate({ ...HOME_PHONE_ROUTE, section: "more", moreItem: item });
  };
  const closeMoreItem = () => {
    onBack(moreOrigin.current);
    navigationFocus.current = moreOrigin.current.section === "ai" ? `[data-chat-setting="${moreItem}"]` : `[data-more-item="${moreItem}"]`;
    navigationScroll.current = true;
  };

  const closeQr = () => {
    onBack(qrOrigin.current === "service" ? qrReturnRoute.current : { ...route, qrMode: null, qrCardKind: null });
    const selector = locked ? "[data-lock-emergency]" : qrOrigin.current === "service" ? "[data-service-scanner]" : qrOrigin.current === "card" ? `[data-card-qr="${qrCardKind}"]` : qrOrigin.current === "details" ? "[data-phone-document-title]" : "[data-phone-tab=qr]";
    navigationFocus.current = selector;
  };
  const selectTab = (tab: PhoneTab) => {
    if (tab === "ai") {
      navigationFocus.current = "[data-phone-prompt]";
      if (section === "ai" && !documentKind && !qrMode && !tasksOpen && !communicationView) {
        app.current?.querySelector<HTMLInputElement>("[data-phone-prompt]")?.focus({ preventScroll: true });
        navigationFocus.current = null;
      }
    }
    if (tab === "qr") { qrOrigin.current = "navigation"; onNavigate({ ...HOME_PHONE_ROUTE, qrMode: "scan" }); }
    else onNavigate({ ...HOME_PHONE_ROUTE, section: tab });
    scroll.current?.scrollTo({ top: 0 });
  };
  const changeQuery = (value: string) => { setSearchQuery(value); };
  const askAssistant = (value: string) => {
    if (assistant.busy || assistant.state.pending || assistant.state.failed) return;
    void assistant.ask(value.trim()); setSearchQuery("");
    requestAnimationFrame(() => app.current?.querySelector<HTMLElement>("[data-assistant-answer]")?.scrollIntoView({ block: "nearest" }));
  };
  const openContext = (path: string, focus?: "healthCompletion") => {
    const target = parsePhonePath(path.split("/").filter(Boolean));
    if (!target || phonePath(routeForPersona(target, persona)) !== path) return;
    if (target.documentKind) {
      openDocument(target.documentKind, "search");
      if (focus === "healthCompletion") { navigationFocus.current = "[data-health-incomplete]"; navigationScroll.current = true; }
    } else if (target.calendarOpen) openCalendar();
    else {
      if (target.communicationView) communicationOrigin.current = route;
      if (target.moreItem) moreOrigin.current = route;
      if (target.serviceId) serviceOrigin.current = route;
      onNavigate(target); scroll.current?.scrollTo({ top: 0 });
    }
  };

  return <div ref={app} className="phone-app" data-phone-app data-phone-persona={persona.id} onKeyDown={event => {
    if (event.key === "Escape" && !event.defaultPrevented && !qrMode && !notice && !calendarCategory && !locked) {
      if (communicationView) { event.preventDefault(); closeCommunication(); }
      else if (moreItem) { event.preventDefault(); closeMoreItem(); }
      else if (serviceId) { event.preventDefault(); closeService(); }
      else if (documentKind) { event.preventDefault(); closeDocument(); }
      else if (tasksOpen) { event.preventDefault(); closeTasks(); }
      else if (calendarOpen) { event.preventDefault(); closeCalendar(); }
    }
  }}>
    {locked ? <PhoneLockScreen {...menu} persona={persona} onUnlock={onUnlock} />
      : <div className="phone-app-content" inert={notice !== null || calendarCategory !== null}>
      {qrMode ? <PhoneQrPanel onScan={rememberScan} headerActions={headerActions} onHome={() => selectTab("documents")} key={`${qrMode}:${route.qrView}:${route.qrOwnKind}:${qrCardKind}`} persona={persona} initialMode={qrMode} documentKind={qrCardKind || undefined} view={route.qrView} selectedOwnKind={route.qrOwnKind} onView={view => onNavigate({ ...route, qrView: view })} onSelectOwn={kind => onNavigate({ ...route, qrOwnKind: kind })} onClose={closeQr} /> : <>
      <PhoneHeader {...menu} headerActions={headerActions}
        persona={persona} onPersona={onSelectPersona} layout={layout} onLayout={onLayout} onHome={() => selectTab("documents")}
        pageTitle={communicationView ? t(communicationView) : serviceId ? t(`serviceCatalog.items.${serviceId}`) : moreItem ? t(`more.items.${moreItem}`) : calendarOpen ? t("agenda.title") : tasksOpen ? t("todoTitle") : section === "documents" ? t("documents") : section === "services" ? t("bottomNav.services") : section === "more" ? t("bottomNav.more") : t("unifiedSearch.title")}
        onBack={communicationView ? closeCommunication : serviceId ? closeService : moreItem ? closeMoreItem : !documentKind ? calendarOpen ? closeCalendar : tasksOpen ? closeTasks : section !== "documents" ? () => onBack(HOME_PHONE_ROUTE) : undefined : undefined}
        documentView={documentKind ? { kind: documentKind, title: documentTitle, titleId: documentTitleId, onBack: closeDocument } : undefined} />
      <div ref={scroll} className={`phone-app-scroll${documentKind ? " phone-app-scroll-details" : ""}`}>
        {communicationView ? <PhoneCommunications view={communicationView} itemId={communicationItem} persona={persona} readIds={readIds} reminders={reminders} onCalendar={openCalendar}
          onOpen={id => {
            setReadIds(current => [...new Set([...current, `${communicationView}:${id}`])]);
            navigationFocus.current = "[data-communication-detail] h2";
            scroll.current?.scrollTo({ top: 0 });
            onNavigate({ ...HOME_PHONE_ROUTE, communicationView, communicationItem: id });
          }}
          onReadAll={() => { setReadIds(current => [...new Set([...current, ...getCommunications(communicationView, persona).map(item => `${communicationView}:${item.id}`)])]); if (communicationView === "notifications") reminders.dismiss(reminders.due.map(item => item.key)); }}
          onRelated={target => {
            if (target.kind === "document") openDocument(target.document);
            else if (target.kind === "tasks") openTasks();
            else {
              navigationFocus.current = `[data-phone-service="${target.service}"]`; navigationScroll.current = true;
              onNavigate({ ...HOME_PHONE_ROUTE, section: "services" });
            }
          }} />
          : documentKind ? <PhoneDocumentDetails persona={persona} kind={documentKind} labelledBy={documentTitleId} onAction={show} onAsk={() => selectTab("ai")} onShowQr={kind => { qrOrigin.current = "details"; onNavigate({ ...route, qrCardKind: kind, qrMode: kind === "identity" ? "identity" : kind === "medical" ? "emergency" : "document" }); }} />
          : calendarOpen ? <PhoneAffairsCalendar key={persona.id} persona={persona} reminders={reminders} initialView={calendarViews[persona.id]} onViewChange={updateCalendarView} onDocument={kind => openDocument(kind, "calendar")} />
          : tasksOpen ? <PhoneReminders persona={persona} onCalendar={openCalendar} onSelect={show} onOpenDocument={openDocument} onOpenHealth={() => openDocument("medical", "healthReminder")} onAddToCalendar={kind => {
            previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            setCalendarCategory(kind);
          }} />
          : section === "services" ? serviceId ? <PhoneServiceDetails service={serviceId} persona={persona} onDocument={kind => openDocument(kind, "service")} onTasks={openTasks} onQr={() => { qrOrigin.current = "service"; qrReturnRoute.current = route; onNavigate({ ...HOME_PHONE_ROUTE, qrMode: "scan", qrView: "scanner" }); }} onAssistant={prompt => { selectTab("ai"); setSearchQuery(prompt); }} /> : <PhoneServices hasMedical={persona.documents.some(kind => kind === "medical")} onMedical={() => openDocument("medical", "service")} onSelect={openService} />
          : section === "more" ? moreItem ? <PhoneMoreDetail item={moreItem} persona={persona} onCommunication={openCommunication} onAssistant={() => { selectTab("ai"); setSearchQuery(t("more.panels.helpPrompt", { setting: t(`more.items.${moreItem}`) })); }} /> : <PhoneMore onSelect={openMoreItem} onAction={show} />
          : section === "ai" ? <PhoneAssistant onContext={openContext} persona={persona} query={searchQuery} exampleTitle={scenario && exampleQuestion && searchQuery === exampleQuestion ? t(`scenarios.${scenario.id}.title`) : undefined} assistant={assistant} onQuery={changeQuery} onAsk={askAssistant} onDocument={(kind, focusContact) => { openDocument(kind, "search"); if (focusContact) { navigationFocus.current = "[data-health-contact]"; navigationScroll.current = true; } }} onSetting={openMoreItem} onService={openService} /> : <>
          <PhoneDocuments persona={persona} layout={layout} onSelect={(_title, kind) => openDocument(kind)} onShowQr={kind => {
            qrOrigin.current = "card"; onNavigate({ ...route, qrCardKind: kind, qrMode: kind === "identity" ? "identity" : kind === "medical" ? "emergency" : "document" });
          }} />
          <PhoneTaskSummary persona={persona} onOpen={openTasks} onCalendar={openCalendar} extraCount={reminders.due.length} />
        </>}
      </div>
      </>}
      <div hidden={section !== "ai" || documentKind !== null || qrMode !== null || communicationView !== null} className="phone-composer-slot"><PhoneComposer active={section === "ai" && !documentKind && !qrMode && !communicationView && !locked} message={searchQuery} onChange={changeQuery} onSend={askAssistant} disabled={assistant.busy || !!assistant.state.pending || assistant.state.failed} /></div>
      <PhoneBottomNav active={communicationView ? null : qrMode === "scan" ? "qr" : section} onSelect={selectTab} />
    </div>}
    {notice && <PhoneNotice notice={notice} onClose={close} />}
    {calendarCategory && <PhoneCalendarDialog persona={persona} category={calendarCategory} onClose={() => {
      const target = previousFocus.current;
      setCalendarCategory(null);
      requestAnimationFrame(() => target?.focus());
    }} />}
  </div>;
}
