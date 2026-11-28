"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Check, ChevronDown, InfoCircle, Search } from "react-bootstrap-icons";
import { DEMO_PERSONAS, type DemoPersona, type DemoPersonaId } from "@/schema/demo-personas";
import { PersonaPreview, type PersonaPreviewState } from "./persona-preview";
import { PersonaDescription } from "./persona-description";
import "./avatar-picker.css";

const normalize = (text: string) => text.toLocaleLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replaceAll("ł", "l").replaceAll("ß", "ss");
const personasByAge = [...DEMO_PERSONAS].sort((a, b) => a.age - b.age || a.birthDate.localeCompare(b.birthDate) || a.id.localeCompare(b.id));

export function AvatarPicker({ persona, onSelect, compact = false }: { persona: DemoPersona; onSelect: (id: DemoPersonaId) => void; compact?: boolean }) {
  const t = useTranslations("home.personas");
  const id = useId(), panelId = `${id}-panel`, previewId = `${id}-preview`;
  const root = useRef<HTMLDivElement>(null), trigger = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null), search = useRef<HTMLInputElement>(null);
  const showTimer = useRef<ReturnType<typeof setTimeout> | null>(null), hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [open, setOpen] = useState(false), [query, setQuery] = useState(""), [activeIndex, setActiveIndex] = useState(0);
  const [preview, setPreview] = useState<PersonaPreviewState | null>(null);
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  const results = personasByAge.filter(item => {
    const text = normalize(`${item.name} ${item.age} ${item.city} ${t(`roles.${item.role}`)} ${t(`summaries.${item.id}`)} ${t(`keywords.${item.role}`)} ${compact ? t(`briefs.${item.id}`) : ""}`);
    return terms.every(term => text.includes(term));
  });
  const active = Math.min(activeIndex, Math.max(0, results.length - 1));

  const cancelTimers = () => { if (showTimer.current !== null) clearTimeout(showTimer.current); if (hideTimer.current !== null) clearTimeout(hideTimer.current); };
  useEffect(() => () => {
    if (showTimer.current !== null) clearTimeout(showTimer.current);
    if (hideTimer.current !== null) clearTimeout(hideTimer.current);
  }, []);

  const closePreview = (restoreFocus = false) => {
    cancelTimers(); setPreview(null);
    if (restoreFocus && preview?.pinned) preview.anchor.focus({ preventScroll: true });
  };
  const enterPreview = () => { if (hideTimer.current !== null) clearTimeout(hideTimer.current); };
  const leavePreview = () => {
    if (showTimer.current !== null) clearTimeout(showTimer.current);
    if (hideTimer.current !== null) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setPreview(current => current?.pinned ? current : null), 160);
  };
  const showPreview = (person: DemoPersona, anchor: HTMLElement, pinned = false, immediate = false) => {
    if (compact) return;
    cancelTimers();
    const host = panel.current?.contains(anchor) ? panel.current : null;
    const show = () => setPreview(current => pinned && current?.pinned && current.persona.id === person.id && current.anchor === anchor ? null : { persona: person, anchor, pinned, host });
    if (pinned || immediate) show(); else showTimer.current = setTimeout(show, 250);
  };
  const closePicker = (restoreFocus = false) => {
    closePreview();
    if (panel.current?.matches(":popover-open")) panel.current.hidePopover();
    if (restoreFocus) trigger.current?.focus({ preventScroll: true });
  };
  const choose = (person: DemoPersona) => { onSelect(person.id); closePicker(true); };
  const focusOption = (index: number) => {
    const next = Math.max(0, Math.min(results.length - 1, index));
    if (!results[next]) return;
    setActiveIndex(next);
    panel.current?.querySelector<HTMLButtonElement>(`[data-persona-pick="${results[next].id}"]`)?.focus({ preventScroll: true });
    panel.current?.querySelector<HTMLElement>(`[data-persona-row="${results[next].id}"]`)?.scrollIntoView({ block: "nearest" });
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closePicker(true); return; }
    if (event.target === search.current) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); focusOption(event.key === "ArrowDown" ? 0 : results.length - 1); }
      else if (event.key === "Enter" && results[active]) { event.preventDefault(); choose(results[active]); }
      return;
    }
    const next = event.key === "ArrowDown" ? active + 1 : event.key === "ArrowUp" ? active - 1 : event.key === "Home" ? 0 : event.key === "End" ? results.length - 1 : null;
    if (next !== null) { event.preventDefault(); focusOption(next); }
  };

  useLayoutEffect(() => {
    if (!open) return;
    const position = () => {
      if (!trigger.current || !panel.current) return;
      const anchor = trigger.current.getBoundingClientRect(), box = panel.current.getBoundingClientRect();
      const width = Math.min(Math.max(anchor.width, 280), window.innerWidth - 16);
      const below = window.innerHeight - anchor.bottom - 8, above = anchor.top - 8;
      const top = below >= box.height || below >= above ? anchor.bottom + 8 : anchor.top - box.height - 8;
      Object.assign(panel.current.style, { width: `${width}px`, left: `${Math.max(8, Math.min(anchor.left, window.innerWidth - width - 8))}px`, top: `${Math.max(8, Math.min(top, window.innerHeight - box.height - 8))}px`, visibility: "visible" });
    };
    position();
    const observer = new ResizeObserver(position);
    if (trigger.current) observer.observe(trigger.current);
    if (panel.current) observer.observe(panel.current);
    window.addEventListener("resize", position); window.addEventListener("scroll", position, true);
    return () => { observer.disconnect(); window.removeEventListener("resize", position); window.removeEventListener("scroll", position, true); };
  }, [open]);

  const details = <PersonaPreview id={previewId} preview={preview} fallback={persona} onClose={closePreview} onEnter={enterPreview} onLeave={leavePreview} />;

  return <div ref={root} className="person-picker" data-avatar-picker data-picker-compact={compact || undefined} onBlur={event => {
    if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) closePicker();
  }}>
    <span id={`${id}-label`} className={compact ? "sr-only" : "person-picker-label"}>{t("title")}</span>
    <div className="person-picker-current">
      <button ref={trigger} type="button" className="person-picker-trigger" data-persona-trigger aria-haspopup="dialog" aria-expanded={open}
        aria-controls={panelId} aria-labelledby={`${id}-label ${id}-value`} aria-describedby={!open && preview?.persona.id === persona.id && !preview.pinned ? previewId : undefined}
        onPointerEnter={event => { if (!open && event.pointerType !== "touch") showPreview(persona, event.currentTarget); }} onPointerLeave={leavePreview}
        onFocus={event => { if (!open && event.currentTarget.matches(":focus-visible")) showPreview(persona, event.currentTarget, false, true); }}
        onClick={() => {
          if (open) { closePicker(); return; }
          closePreview(); setQuery(""); setActiveIndex(personasByAge.findIndex(item => item.id === persona.id)); panel.current?.showPopover();
        }}>
        <Image src={persona.portrait} width={256} height={336} sizes="40px" alt="" />
        <span className="person-picker-name"><strong id={`${id}-value`}>{persona.name}</strong><small data-persona-summary>{t("age", { age: persona.age })} · {compact ? t(`briefs.${persona.id}`) : t(`roles.${persona.role}`)}</small></span>
        <ChevronDown aria-hidden="true" className="person-picker-chevron" />
      </button>
      {!compact && <button type="button" className="person-picker-icon" data-persona-current-info aria-label={t("personDetails", { name: persona.name })}
        aria-expanded={Boolean(preview?.pinned && preview.persona.id === persona.id)} aria-controls={previewId}
        onClick={event => showPreview(persona, event.currentTarget, true)}><InfoCircle aria-hidden="true" /></button>}
    </div>
    {!compact && <PersonaDescription persona={persona} />}
    <div ref={panel} id={panelId} popover="auto" role="dialog" aria-labelledby={`${id}-label`} className="person-picker-panel" data-persona-panel
      style={{ visibility: "hidden" }} onKeyDown={onKeyDown} onToggle={event => {
        const nextOpen = event.currentTarget.matches(":popover-open"); setOpen(nextOpen);
        if (nextOpen) requestAnimationFrame(() => search.current?.focus({ preventScroll: true }));
        else { cancelTimers(); setPreview(current => current && panel.current?.contains(current.anchor) ? null : current); }
      }}>
      <div className="person-picker-search"><Search aria-hidden="true" /><input ref={search} type="search" value={query} autoComplete="off" data-persona-search
        aria-label={t("searchLabel")} placeholder={t("searchPlaceholder")} onChange={event => { setQuery(event.target.value); setActiveIndex(0); closePreview(); }} /></div>
      <span className="person-picker-count" role="status">{t("results", { count: results.length })}</span>
      <ul className="person-picker-results" aria-label={t("title")} onScroll={event => {
        const bounds = event.currentTarget.getBoundingClientRect();
        cancelTimers();
        setPreview(current => {
          if (!current || current.anchor !== document.activeElement || !current.anchor.matches(":focus-visible")) return null;
          const anchor = current.anchor.getBoundingClientRect();
          return anchor.top >= bounds.top && anchor.bottom <= bounds.bottom ? current : null;
        });
      }}>
        {results.map((item, index) => <li key={item.id} data-persona-row={item.id}
          onPointerEnter={event => { if (event.pointerType !== "touch") showPreview(item, event.currentTarget); }} onPointerLeave={leavePreview}>
          <button type="button" className="person-picker-option" data-persona-pick={item.id} tabIndex={index === active ? 0 : -1}
            aria-current={item.id === persona.id ? "true" : undefined} aria-describedby={preview?.persona.id === item.id && !preview.pinned ? previewId : undefined}
            onFocus={event => { setActiveIndex(index); if (event.currentTarget.matches(":focus-visible")) showPreview(item, event.currentTarget, false, true); }}
            onClick={() => choose(item)}>
            <Image src={item.portrait} width={256} height={336} sizes="32px" alt="" />
            <span className="person-picker-name"><strong>{item.name}</strong><small data-persona-summary>{t("age", { age: item.age })} · {compact ? t(`briefs.${item.id}`) : t(`roles.${item.role}`)}</small></span>
            {item.id === persona.id && <Check aria-hidden="true" className="person-picker-check" />}
          </button>
          {!compact && <button type="button" className="person-picker-icon" tabIndex={index === active ? 0 : -1} data-persona-info={item.id}
            aria-label={t("personDetails", { name: item.name })} aria-expanded={Boolean(preview?.pinned && preview.persona.id === item.id)} aria-controls={previewId}
            onFocus={() => setActiveIndex(index)} onClick={event => showPreview(item, event.currentTarget, true)}><InfoCircle aria-hidden="true" /></button>}
        </li>)}
      </ul>
      {results.length === 0 && <p className="person-picker-empty">{t("noResults")}</p>}
    </div>
    {!compact && (preview?.host ? createPortal(details, preview.host) : details)}
  </div>;
}
