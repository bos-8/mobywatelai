"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Check2, ChevronDown, Grid, List, ListUl, Stack, ViewList, ViewStacked } from "react-bootstrap-icons";
import { DOCUMENT_LAYOUTS, type DocumentLayout } from "@/schema/document-layout";
import type { DemoPersona, DemoPersonaId } from "@/schema/demo-personas";
import { AvatarPicker } from "../avatar-picker";

const icons = { stack: Stack, carousel: ViewList, vertical: ViewStacked, list: ListUl, grid: Grid };

export function DocumentLayoutSelector({ layout, onLayout, persona, onPersona, onOpenMenu }: {
  layout: DocumentLayout; onLayout: (layout: DocumentLayout) => void; persona: DemoPersona; onPersona: (id: DemoPersonaId) => void; onOpenMenu: () => void;
}) {
  const t = useTranslations("home.phone"), id = useId();
  const workspace = useTranslations("home.workspace");
  const trigger = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const position = () => {
    const anchor = trigger.current, menu = panel.current, screen = anchor?.closest(".phone-screen");
    if (!anchor || !menu || !screen) return;
    const bounds = screen.getBoundingClientRect(), top = anchor.getBoundingClientRect().bottom + 8;
    menu.style.left = `${bounds.left + 12}px`; menu.style.top = `${top}px`;
    menu.style.width = `${bounds.width - 24}px`; menu.style.maxHeight = `${Math.max(120, Math.min(bounds.bottom, window.innerHeight) - top - 16)}px`;
  };
  useEffect(() => {
    if (!open) return;
    window.addEventListener("resize", position); window.addEventListener("scroll", position, true);
    return () => { window.removeEventListener("resize", position); window.removeEventListener("scroll", position, true); };
  }, [open]);
  const choose = (next: DocumentLayout) => { onLayout(next); panel.current?.hidePopover(); trigger.current?.focus(); };
  return <>
    <h1 className="phone-app-page-title"><button ref={trigger} type="button" className="phone-title-selector" data-document-layout-trigger
      aria-expanded={open} aria-haspopup="dialog" aria-controls={id} popoverTarget={id} popoverTargetAction="toggle" onClick={position}>
      <span>{t("documents")}</span><ChevronDown aria-hidden="true" className={open ? "is-open" : undefined} />
    </button></h1>
    <div ref={panel} id={id} popover="auto" className="phone-layout-menu" role="dialog" aria-label={t("layouts.title")} onToggle={event => {
      if (event.target !== event.currentTarget) return;
      const expanded = event.newState === "open"; setOpen(expanded);
      if (expanded) requestAnimationFrame(() => panel.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus());
    }} onKeyDown={event => { if (event.key === "Escape" && !event.defaultPrevented) { event.preventDefault(); event.stopPropagation(); panel.current?.hidePopover(); trigger.current?.focus(); } }}>
      <h2>{t("layouts.title")}</h2>
      <div role="radiogroup" aria-label={t("layouts.title")}>
        {DOCUMENT_LAYOUTS.map((item, index) => { const Icon = icons[item]; return <button key={item} type="button" role="radio" aria-checked={item === layout}
          tabIndex={item === layout ? 0 : -1} data-document-layout-option={item} onClick={() => choose(item)} onKeyDown={event => {
            if (["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(event.key)) {
              event.preventDefault(); const next = DOCUMENT_LAYOUTS[(index + (event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : 4)) % 5];
              onLayout(next); panel.current?.querySelector<HTMLButtonElement>(`[data-document-layout-option="${next}"]`)?.focus();
            }
          }}><Icon aria-hidden="true" /><span>{t(`layouts.${item}.title`)}</span>{item === layout && <Check2 aria-hidden="true" />}</button>; })}
      </div>
      <h2>{t("layouts.person")}</h2><AvatarPicker compact persona={persona} onSelect={id => { panel.current?.hidePopover(); onPersona(id); }} />
      <button type="button" className="phone-project-menu" data-phone-menu onClick={() => { panel.current?.hidePopover(); trigger.current?.focus(); onOpenMenu(); }}><List aria-hidden="true" />{workspace("title")}</button>
    </div>
  </>;
}
