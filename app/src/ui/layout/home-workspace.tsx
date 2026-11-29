"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { ChevronBarRight, LayoutSidebarReverse, Phone, ThreeDotsVertical, X } from "react-bootstrap-icons";
import { Button } from "@/ui/basic/button";
import { type DemoPersonaId } from "@/schema/demo-personas";
import { HOME_PHONE_ROUTE } from "@/schema/phone-navigation";
import { usePhoneNavigation } from "@/ui/components/phone/use-phone-navigation";
import type { DocumentLayout } from "@/schema/document-layout";
import { PhonePreview } from "@/ui/components/phone-preview";
import { PhoneScreen } from "@/ui/components/phone-screen";
import { WorkspacePanelContent } from "./workspace-panel-content";

const subscribeDesktop = (callback: () => void) => {
  const query = window.matchMedia("(min-width: 1024px)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
};
const desktopSnapshot = () => window.matchMedia("(min-width: 1024px)").matches;
const serverDesktop = () => true;

export function HomeWorkspace({ languageCookieName }: { languageCookieName: string }) {
  const t = useTranslations("home.workspace");
  const id = useId();
  const workspace = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDialogElement>(null);
  const overlayOpener = useRef<HTMLElement | null>(null);
  const rail = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(true);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [widthPercent, setWidthPercent] = useState(50);
  const [resizing, setResizing] = useState(false);
  const { persona, route, navigate, back } = usePhoneNavigation();
  const [phoneLocked, setPhoneLocked] = useState(false);
  const [homeRevision, setHomeRevision] = useState(0);
  const [documentLayout, setDocumentLayout] = useState<DocumentLayout>("stack");

  const desktop = useSyncExternalStore(subscribeDesktop, desktopSnapshot, serverDesktop);

  useEffect(() => {
    if (!resizing) return;
    const move = (event: PointerEvent) => setWidthPercent(Math.max(20, Math.min(80, (1 - event.clientX / window.innerWidth) * 100)));
    const finish = () => setResizing(false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
    };
  }, [resizing]);

  useLayoutEffect(() => {
    document.documentElement.style.setProperty("--home-aside-width", `${widthPercent}vw`);
    return () => { document.documentElement.style.removeProperty("--home-aside-width"); };
  }, [widthPercent]);

  useLayoutEffect(() => {
    const element = workspace.current;
    if (!element) return;
    const position = () => {
      const bounds = element.getBoundingClientRect();
      element.style.setProperty("--workspace-top", `${bounds.top}px`);
      element.style.setProperty("--workspace-height", `${bounds.height}px`);
      if (window.innerWidth >= 1024 && overlay.current?.open) overlay.current.close();
    };
    position();
    const observer = new ResizeObserver(position);
    observer.observe(element);
    window.addEventListener("resize", position);
    return () => { observer.disconnect(); window.removeEventListener("resize", position); };
  }, []);

  const closeOverlay = () => { overlay.current?.close(); setOverlayOpen(false); };
  const openOverlay = () => {
    overlayOpener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    overlay.current?.showModal(); setOverlayOpen(true);
  };
  const selectPersona = (next: DemoPersonaId) => {
    if (next === persona.id) return;
    setPhoneLocked(false); navigate(route, next);
  };
  const togglePhoneLock = () => setPhoneLocked(value => !value);
  const unlockPhone = () => {
    setPhoneLocked(false);
    requestAnimationFrame(() => {
      const target = desktop ? workspace.current?.querySelector<HTMLButtonElement>(".workspace-panel [data-phone-lock-toggle]")
        : workspace.current?.querySelector<HTMLButtonElement>("[data-phone-menu]");
      if (target && !target.closest("[inert]")) target.focus();
      else rail.current?.focus();
    });
  };

  return <div ref={workspace} className="home-workspace" data-home-workspace data-expanded={expanded} data-resizing={resizing}>
    <div className="phone-stage">
      <PhonePreview locked={phoneLocked} onToggleLock={togglePhoneLock} onHome={() => {
        navigate(HOME_PHONE_ROUTE); setHomeRevision(value => value + 1);
        requestAnimationFrame(() => workspace.current?.querySelector<HTMLElement>("[data-phone-document=identity], [data-lock-emergency]")?.focus({ preventScroll: true }));
      }}><PhoneScreen key={`${persona.id}:${phoneLocked}:${homeRevision}`} persona={persona} route={route} onNavigate={navigate} onBack={back} locked={phoneLocked} onUnlock={unlockPhone} onSelectPersona={selectPersona} layout={documentLayout} onLayout={setDocumentLayout} onOpenMenu={openOverlay} menuOpen={overlayOpen} menuId={`${id}-overlay`} /></PhonePreview>
    </div>
    <div className="workspace-sidebar">
      <div className="workspace-rail">
        <Button ref={rail} size="icon" data-aside-toggle aria-label={t("expand")} title={t("expand")}
          aria-expanded={desktop ? expanded : overlayOpen} aria-controls={`${id}-${desktop ? "panel" : "overlay"}`} onClick={() => {
            if (desktop) setExpanded(true);
            else openOverlay();
          }}><LayoutSidebarReverse aria-hidden="true" /></Button>
      </div>
      <aside id={`${id}-panel`} className="workspace-panel" aria-labelledby={`${id}-title`} inert={!expanded || !desktop}>
        <div role="separator" tabIndex={expanded && desktop ? 0 : -1} className="workspace-resize" data-aside-resize
          aria-label={t("resize")} aria-orientation="vertical" aria-controls={`${id}-panel`}
          aria-valuemin={20} aria-valuemax={80} aria-valuenow={Math.round(widthPercent)}
          onPointerDown={event => {
            if (event.button !== 0) return;
            event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); setResizing(true);
          }}
          onPointerUp={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); }}
          onPointerCancel={() => setResizing(false)} onLostPointerCapture={() => setResizing(false)}
          onDoubleClick={() => setWidthPercent(50)}
          onKeyDown={event => {
            const next = event.key === "ArrowLeft" ? widthPercent + (event.shiftKey ? 5 : 1) : event.key === "ArrowRight" ? widthPercent - (event.shiftKey ? 5 : 1) : event.key === "Home" ? 20 : event.key === "End" ? 80 : null;
            if (next !== null) { event.preventDefault(); setWidthPercent(Math.max(20, Math.min(80, next))); }
          }}><span aria-hidden="true"><ThreeDotsVertical /></span></div>
        <header className="workspace-panel-header">
          <Phone aria-hidden="true" className="size-4" /><h2 id={`${id}-title`}>{t("title")}</h2>
          <Button size="sm" className="size-8 p-0" aria-label={t("collapse")} title={t("collapse")} onClick={() => {
            setExpanded(false); requestAnimationFrame(() => rail.current?.focus());
          }}><ChevronBarRight aria-hidden="true" /></Button>
        </header>
        <WorkspacePanelContent persona={persona} onSelectPersona={selectPersona} phoneLocked={phoneLocked} onTogglePhoneLock={togglePhoneLock} active={desktop && expanded} showControls={false} languageCookieName={languageCookieName} onNavigate={closeOverlay} />
      </aside>
    </div>
    <dialog ref={overlay} id={`${id}-overlay`} className="workspace-overlay" aria-labelledby={`${id}-overlay-title`}
      onClose={() => {
        setOverlayOpen(false);
        requestAnimationFrame(() => {
          const opener = overlayOpener.current;
          if (opener?.isConnected && opener.getClientRects().length && !opener.closest("[inert]")) { opener.focus(); return; }
          const more = workspace.current?.querySelector<HTMLButtonElement>("[data-phone-tab=more]");
          if (more?.getClientRects().length) { more.focus(); return; }
          const controls = workspace.current?.querySelectorAll<HTMLButtonElement>("[data-phone-menu], [data-aside-toggle], [data-phone-lock-toggle]");
          Array.from(controls || []).find(control => control.getClientRects().length > 0 && !control.closest("[inert]"))?.focus();
        });
      }}
      onKeyDown={event => {
        if (event.key !== "Tab" || event.defaultPrevented) return;
        const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), summary, [tabindex="0"]'))
          .filter(element => element.getClientRects().length > 0 && !element.closest("[inert]"));
        const first = controls[0], last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeOverlay();
      }}>
      <header className="workspace-panel-header">
        <Phone aria-hidden="true" className="size-4" /><h2 id={`${id}-overlay-title`}>{t("title")}</h2>
        <Button size="sm" className="size-8 p-0" aria-label={t("close")} title={t("close")} onClick={closeOverlay}><X aria-hidden="true" /></Button>
      </header>
      <WorkspacePanelContent persona={persona} onSelectPersona={selectPersona} phoneLocked={phoneLocked} onTogglePhoneLock={togglePhoneLock} active={overlayOpen} showControls languageCookieName={languageCookieName} onNavigate={closeOverlay} />
    </dialog>
  </div>;
}
