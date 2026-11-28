"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { ChevronBarRight, LayoutSidebarReverse, Phone, ThreeDotsVertical, X } from "react-bootstrap-icons";
import { usePathname } from "@/i18n/navigation";
import { primaryNavigation } from "@/config/navigation";
import { Button } from "@/ui/basic/button";
import { LangSelector } from "@/ui/components/lang-selector";
import { ThemeSelector } from "@/ui/components/theme-selector";
import { ContrastSelector } from "@/ui/components/contrast-selector";
import { PhonePreview } from "@/ui/components/phone-preview";
import { PhoneScreen } from "@/ui/components/phone-screen";
import { NavigationGroup } from "./navigation-group";

const subscribeDesktop = (callback: () => void) => {
  const query = window.matchMedia("(min-width: 1024px)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
};
const desktopSnapshot = () => window.matchMedia("(min-width: 1024px)").matches;
const serverDesktop = () => true;

export function HomeWorkspace({ languageCookieName }: { languageCookieName: string }) {
  const t = useTranslations("home.workspace");
  const navigation = useTranslations("common.navigation");
  const common = useTranslations("common");
  const pathname = usePathname();
  const id = useId();
  const workspace = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDialogElement>(null);
  const rail = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(true);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [widthPercent, setWidthPercent] = useState(50);
  const [resizing, setResizing] = useState(false);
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
  const openOverlay = () => { overlay.current?.showModal(); setOverlayOpen(true); };
  const panelContent = (mobile: boolean) => <div className="workspace-panel-body">
    {mobile && <>
      <NavigationGroup items={primaryNavigation} pathname={pathname} label={navigation("primary")} variant="mobile" onNavigate={closeOverlay} />
      <div className="workspace-preferences" aria-label={t("preferences")}>
        <LangSelector placement="bottom" cookieName={languageCookieName} tooltipTopLayer />
        <ThemeSelector tooltipTopLayer /><ContrastSelector tooltipTopLayer />
      </div>
    </>}
    <section className="workspace-info">
      <span className="workspace-kicker">{t("preview")}</span>
      <h2>{t("device")}</h2>
      <p>{t("screenSize")}</p>
      <dl className="workspace-facts">
        <div><dt>{t("viewLabel")}</dt><dd>{t("viewValue")}</dd></div>
        <div><dt>{t("dataLabel")}</dt><dd>{t("dataValue")}</dd></div>
      </dl>
    </section>
    <section className="workspace-info">
      <h2>{t("aboutTitle")}</h2>
      <p>{t("description")}</p>
      <p className="workspace-disclaimer">{common("footer.disclaimer")}</p>
    </section>
    <a href="/licenses/mobywatel-ai.txt" target="_blank" rel="noopener noreferrer" className="workspace-source-link">{t("sourceLicense")}</a>
  </div>;

  return <div ref={workspace} className="home-workspace" data-home-workspace data-expanded={expanded} data-resizing={resizing}>
    <div className="phone-stage">
      <PhonePreview><PhoneScreen onOpenMenu={openOverlay} menuOpen={overlayOpen} menuId={`${id}-overlay`} /></PhonePreview>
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
          onPointerMove={event => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) setWidthPercent(Math.max(20, Math.min(80, (1 - event.clientX / window.innerWidth) * 100)));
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
        {panelContent(false)}
      </aside>
    </div>
    <dialog ref={overlay} id={`${id}-overlay`} className="workspace-overlay" aria-labelledby={`${id}-overlay-title`}
      onClose={() => setOverlayOpen(false)}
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
      {panelContent(true)}
    </dialog>
  </div>;
}
